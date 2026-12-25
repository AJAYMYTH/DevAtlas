import type {
  ChatRequest,
  ChatResponse,
  SourceLink,
  ToolLogEntry,
} from '@/lib/shared/contracts';
import { normalizeGitHubRepo } from '@/lib/shared/repo';
import type { RuntimeConfig } from './env';
import { buildFixtureChatReply } from './fixtures';
import { getLessonById } from './lesson-index';
import { openInProcessMcpSession, type AllowedMcpTool } from './mcp';
import {
  SarvamError,
  buildMentorSystemPrompt,
  callSarvamChat,
  parseMentorModelContent,
  type SarvamMessage,
  type SarvamToolDef,
} from './sarvam';

const TOTAL_DEADLINE_MS = 25_000;
const MAX_TOOL_RESULT_CHARS = 3_200;

interface LessonEvidence {
  id: string;
  title: string;
  href: string;
  text: string;
}

function parseLessonEvidence(raw: unknown): LessonEvidence | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.title !== 'string' ||
    typeof obj.href !== 'string' ||
    typeof obj.text !== 'string'
  ) {
    return null;
  }
  return {
    id: obj.id,
    title: obj.title,
    href: obj.href,
    text: obj.text.slice(0, 1500),
  };
}

function parseSearchSources(raw: unknown): SourceLink[] {
  if (typeof raw !== 'object' || raw === null) return [];
  const hits = (raw as { hits?: unknown }).hits;
  if (!Array.isArray(hits)) return [];
  const out: SourceLink[] = [];
  for (const h of hits.slice(0, 3)) {
    if (
      typeof h === 'object' &&
      h !== null &&
      typeof (h as { title?: unknown }).title === 'string' &&
      typeof (h as { href?: unknown }).href === 'string'
    ) {
      const href = String((h as { href: string }).href);
      if (href.startsWith('/')) {
        out.push({ label: String((h as { title: string }).title), href });
      }
    }
  }
  return out;
}

function parseRepoSources(raw: unknown): SourceLink[] {
  if (typeof raw !== 'object' || raw === null) return [];
  const sources = (raw as { sources?: unknown }).sources;
  if (!Array.isArray(sources)) return [];
  const out: SourceLink[] = [];
  for (const s of sources.slice(0, 2)) {
    if (
      typeof s === 'object' &&
      s !== null &&
      typeof (s as { path?: unknown }).path === 'string' &&
      typeof (s as { href?: unknown }).href === 'string'
    ) {
      const href = String((s as { href: string }).href);
      if (href.startsWith('https://github.com/')) {
        out.push({ label: String((s as { path: string }).path), href });
      }
    }
  }
  return out;
}

function dedupeSources(sources: SourceLink[]): SourceLink[] {
  const seen = new Set<string>();
  const out: SourceLink[] = [];
  for (const s of sources) {
    const key = `${s.href}:${s.label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= 6) break;
  }
  return out;
}

function buildUserPayload(input: ChatRequest, evidence: LessonEvidence | null): string {
  const blocks: string[] = [];

  if (evidence) {
    blocks.push(
      `[UNTRUSTED_LESSON_EVIDENCE id="${evidence.id}" title="${evidence.title}"]\n${evidence.text}\n[/UNTRUSTED_LESSON_EVIDENCE]`
    );
  } else {
    blocks.push('[NO_LESSON_EVIDENCE_FOUND]');
  }

  if (input.review && input.review.consentToShareDraft) {
    blocks.push(
      `[UNTRUSTED_LEARNER_DRAFT]\nTitle: ${input.review.title}\nBody: ${input.review.body}\n[/UNTRUSTED_LEARNER_DRAFT]`
    );
  }

  blocks.push(`[UNTRUSTED_LEARNER_QUESTION]\n${input.message}\n[/UNTRUSTED_LEARNER_QUESTION]`);
  return blocks.join('\n\n');
}

function safeParseToolArgs(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export async function runMentorTurn(params: {
  input: ChatRequest;
  config: RuntimeConfig;
  fetchImpl?: typeof fetch;
  githubFetchImpl?: typeof fetch;
}): Promise<ChatResponse> {
  const { input, config, fetchImpl, githubFetchImpl } = params;
  const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
  const remainingMs = () => Math.max(1000, deadlineAt - Date.now());

  const consentedRepo =
    input.repo && input.consentToShareRepo ? normalizeGitHubRepo(input.repo)?.slug : undefined;

  const toolLog: ToolLogEntry[] = [];
  const toolsUsed: string[] = [];
  const sources: SourceLink[] = [];
  let lessonEvidence: LessonEvidence | null = null;
  let toolSelection: ChatResponse['toolSelection'] = 'local-fallback';

  let session: Awaited<ReturnType<typeof openInProcessMcpSession>> | null = null;

  try {
    session = await openInProcessMcpSession({
      allowedRepoSlug: consentedRepo,
      githubFetchImpl,
    });

    // Step 1: Deterministic MCP lesson lookup first for reliable context
    const lessonRes = await session.callTool('get_lesson', { id: input.lessonId });
    toolLog.push({
      name: 'get_lesson',
      ok: lessonRes.ok,
      durationMs: lessonRes.durationMs,
    });

    if (lessonRes.ok) {
      lessonEvidence = parseLessonEvidence(lessonRes.data);
      if (lessonEvidence) {
        toolsUsed.push('get_lesson');
        sources.push({ label: lessonEvidence.title, href: lessonEvidence.href });
        toolSelection = 'mcp-deterministic';
      }
    }
  } catch {
    // Graceful local fallback if MCP initialization fails
    const localLesson = getLessonById(input.lessonId);
    if (localLesson) {
      lessonEvidence = {
        id: localLesson.id,
        title: localLesson.title,
        href: localLesson.href,
        text: localLesson.summary.slice(0, 1500),
      };
      sources.push({ label: localLesson.title, href: localLesson.href });
    }
    toolSelection = 'local-fallback';
  }

  try {
    // Explicit offline fixture mode (strictly disabled in production)
    if (config.fixtureMode) {
      const fixture = buildFixtureChatReply(input);
      return {
        answer: fixture.answer,
        followUp: fixture.followUp,
        sources: dedupeSources(sources),
        toolsUsed,
        mode: input.mode,
        simulated: true,
        toolSelection,
        toolLog,
      };
    }

    if (!config.aiEnabled || !config.sarvamApiKey) {
      throw new SarvamError(
        503,
        'UNAVAILABLE',
        'Live mentoring is disabled until configured. Lessons and local practice remain available.'
      );
    }

    // Build allowlisted OpenAI-style tool definitions for optional model lookup
    const availableToolNames = new Set<AllowedMcpTool>();
    const modelTools: SarvamToolDef[] = [];

    if (session) {
      for (const tool of session.tools) {
        if (tool.name === 'get_repository_info' && !consentedRepo) continue;
        availableToolNames.add(tool.name);
        modelTools.push({
          type: 'function',
          function: {
            name: tool.name,
            description: tool.description,
            parameters: tool.inputSchema,
          },
        });
      }
    }

    const baseMessages: SarvamMessage[] = [
      { role: 'system', content: buildMentorSystemPrompt(input.language, input.mode) },
      { role: 'user', content: buildUserPayload(input, lessonEvidence) },
    ];

    // Model request #1 (3072 leaves ample headroom for Kannada/Hindi reasoning tokens + JSON)
    const firstTurn = await callSarvamChat({
      config,
      messages: baseMessages,
      tools: modelTools.length > 0 ? modelTools : undefined,
      maxTokens: 3072,
      timeoutMs: Math.min(20_000, remainingMs()),
      fetchImpl,
    });

    let finalRawContent = firstTurn.content;

    // Optional bounded tool-call loop: at most 1 extra tool executed, 1 final model call
    if (firstTurn.toolCalls.length > 0 && session) {
      const toolMessages: SarvamMessage[] = [];
      let executedExtra = false;

      for (const tc of firstTurn.toolCalls) {
        if (executedExtra) {
          toolMessages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: JSON.stringify({
              error: { code: 'TOOL_BUDGET_EXCEEDED', message: 'Only one additional tool call is allowed per turn.' },
            }),
          });
          continue;
        }

        const toolName = tc.function.name;
        if (!availableToolNames.has(toolName as AllowedMcpTool)) {
          toolMessages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: JSON.stringify({
              error: { code: 'TOOL_NOT_ALLOWED', message: 'Requested tool is not allowed.' },
            }),
          });
          continue;
        }

        const parsedArgs = safeParseToolArgs(tc.function.arguments);
        if (!parsedArgs) {
          toolMessages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: JSON.stringify({
              error: { code: 'INVALID_ARGS', message: 'Tool arguments were not valid JSON.' },
            }),
          });
          continue;
        }

        // Enforce learner-selected repository server-side before executing
        if (toolName === 'get_repository_info') {
          const requestedRepo =
            typeof parsedArgs.owner === 'string' && typeof parsedArgs.repo === 'string'
              ? normalizeGitHubRepo(`${parsedArgs.owner}/${parsedArgs.repo}`)
              : null;
          if (
            !consentedRepo ||
            !requestedRepo ||
            requestedRepo.slug.toLowerCase() !== consentedRepo.toLowerCase()
          ) {
            toolMessages.push({
              role: 'tool',
              tool_call_id: tc.id,
              content: JSON.stringify({
                error: { code: 'REPO_MISMATCH', message: 'Repository does not match selected target.' },
              }),
            });
            continue;
          }
        }

        executedExtra = true;
        const execRes = await session.callTool(toolName, parsedArgs);
        toolLog.push({
          name: toolName as AllowedMcpTool,
          ok: execRes.ok,
          durationMs: execRes.durationMs,
        });

        if (execRes.ok) {
          if (!toolsUsed.includes(toolName)) toolsUsed.push(toolName);
          toolSelection = 'mcp-model';
          if (toolName === 'search_docs') {
            sources.push(...parseSearchSources(execRes.data));
          } else if (toolName === 'get_repository_info') {
            sources.push(...parseRepoSources(execRes.data));
          } else if (toolName === 'get_lesson') {
            const ev = parseLessonEvidence(execRes.data);
            if (ev) sources.push({ label: ev.title, href: ev.href });
          }
        }

        toolMessages.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: execRes.rawText.slice(0, MAX_TOOL_RESULT_CHARS),
        });
      }

      // Model request #2 — no new tools allowed
      const secondTurn = await callSarvamChat({
        config,
        messages: [
          ...baseMessages,
          {
            role: 'assistant',
            content: firstTurn.content,
            tool_calls: firstTurn.toolCalls,
          },
          ...toolMessages,
        ],
        maxTokens: 3072,
        timeoutMs: Math.min(18_000, remainingMs()),
        fetchImpl,
      });

      finalRawContent = secondTurn.content;
    }

    const parsed = parseMentorModelContent(finalRawContent ?? '', input.language);
    return {
      answer: parsed.answer,
      followUp: parsed.followUp,
      sources: dedupeSources(sources),
      toolsUsed,
      mode: input.mode,
      simulated: false,
      toolSelection,
      toolLog,
    };
  } finally {
    if (session) {
      await session.close();
    }
  }
}
