import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { McpServer, createMcpHandler } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { LessonIdSchema } from '@/lib/shared/contracts';
import { normalizeGitHubRepo } from '@/lib/shared/repo';
import { fetchPublicRepositoryInfo } from './github';
import { getLessonById, searchLessons } from './lesson-index';

export const ALLOWED_MCP_TOOLS = ['get_lesson', 'search_docs', 'get_repository_info'] as const;
export type AllowedMcpTool = (typeof ALLOWED_MCP_TOOLS)[number];

export interface McpSessionOptions {
  allowedRepoSlug?: string;
  githubFetchImpl?: typeof fetch;
}

function textJsonResult(data: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data),
      },
    ],
  };
}

function toolErrorResult(code: string, message: string) {
  return {
    isError: true,
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify({ error: { code, message } }),
      },
    ],
  };
}

export function createDevAtlasMcpHandler(options: McpSessionOptions = {}) {
  return createMcpHandler(() => {
    const server = new McpServer({
      name: 'devatlas-readonly',
      version: '0.1.0',
    });

    server.registerTool(
      'get_lesson',
      {
        description: 'Return one approved DevAtlas starter lesson summary and local href.',
        inputSchema: z
          .object({
            id: LessonIdSchema,
          })
          .strict(),
      },
      async ({ id }) => {
        const lesson = getLessonById(id);
        if (!lesson) {
          return toolErrorResult('NOT_FOUND', `Lesson "${id}" is not published.`);
        }
        return textJsonResult({
          id: lesson.id,
          title: lesson.title,
          href: lesson.href,
          headings: lesson.headings,
          commands: lesson.commands,
          text: lesson.summary.slice(0, 1500),
        });
      }
    );

    server.registerTool(
      'search_docs',
      {
        description: 'Search approved DevAtlas lessons and return up to three short excerpts.',
        inputSchema: z
          .object({
            query: z.string().trim().min(1).max(160),
            limit: z.number().int().min(1).max(3).optional(),
          })
          .strict(),
      },
      async ({ query, limit }) => {
        const hits = searchLessons(query, limit ?? 3);
        return textJsonResult({ query, hits });
      }
    );

    server.registerTool(
      'get_repository_info',
      {
        description:
          'Fetch bounded public metadata and guide excerpts for the learner-selected GitHub repository.',
        inputSchema: z
          .object({
            owner: z.string().trim().min(1).max(40),
            repo: z.string().trim().min(1).max(100),
          })
          .strict(),
      },
      async ({ owner, repo }) => {
        if (!options.allowedRepoSlug) {
          return toolErrorResult(
            'REPO_NOT_SELECTED',
            'Repository lookup requires an explicitly selected and consented public repository.'
          );
        }
        const requested = normalizeGitHubRepo(`${owner}/${repo}`);
        const allowed = normalizeGitHubRepo(options.allowedRepoSlug);
        if (!requested || !allowed || requested.slug.toLowerCase() !== allowed.slug.toLowerCase()) {
          return toolErrorResult(
            'REPO_MISMATCH',
            'Requested repository does not match the learner-selected target.'
          );
        }

        try {
          const info = await fetchPublicRepositoryInfo(allowed.slug, {
            fetchImpl: options.githubFetchImpl,
          });
          return textJsonResult(info);
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Could not fetch public repository info.';
          return toolErrorResult('REPO_UNAVAILABLE', msg);
        }
      }
    );

    return server;
  });
}

export interface DiscoveredMcpTool {
  name: AllowedMcpTool;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface McpToolExecutionResult {
  ok: boolean;
  data: unknown;
  rawText: string;
  durationMs: number;
}

export interface InProcessMcpSession {
  tools: DiscoveredMcpTool[];
  callTool(name: string, args: Record<string, unknown>): Promise<McpToolExecutionResult>;
  close(): Promise<void>;
}

/**
 * Connects a real MCP SDK v2 Client to the in-process createMcpHandler using a
 * custom fetch bridge (no network self-call, no subprocess, no public /mcp route).
 */
export async function openInProcessMcpSession(
  options: McpSessionOptions = {}
): Promise<InProcessMcpSession> {
  const handler = createDevAtlasMcpHandler(options);

  const inProcessFetch: typeof fetch = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    return handler.fetch(req);
  };

  const transport = new StreamableHTTPClientTransport(
    new URL('http://devatlas.internal/mcp'),
    {
      fetch: inProcessFetch,
      redirectPolicy: 'same-origin',
    }
  );

  const client = new Client(
    {
      name: 'devatlas-mentor-host',
      version: '0.1.0',
    },
    {
      capabilities: {},
    }
  );

  let closed = false;
  const close = async () => {
    if (closed) return;
    closed = true;
    try {
      await client.close();
    } catch {
      // ignore close error
    }
    try {
      await handler.close();
    } catch {
      // ignore close error
    }
  };

  try {
    await client.connect(transport);
    const listed = await client.listTools();
    const allowSet = new Set<string>(ALLOWED_MCP_TOOLS);

    const tools: DiscoveredMcpTool[] = listed.tools
      .filter((t) => allowSet.has(t.name))
      .map((t) => ({
        name: t.name as AllowedMcpTool,
        description: t.description ?? '',
        inputSchema: (t.inputSchema as unknown as Record<string, unknown>) ?? {
          type: 'object',
          properties: {},
        },
      }));

    return {
      tools,
      async callTool(name: string, args: Record<string, unknown>): Promise<McpToolExecutionResult> {
        const started = Date.now();
        if (!allowSet.has(name)) {
          return {
            ok: false,
            data: { error: { code: 'TOOL_NOT_ALLOWED', message: 'Tool is not allowlisted.' } },
            rawText: JSON.stringify({
              error: { code: 'TOOL_NOT_ALLOWED', message: 'Tool is not allowlisted.' },
            }),
            durationMs: Date.now() - started,
          };
        }

        const result = await client.callTool({ name, arguments: args });
        const contentBlocks = Array.isArray(result.content) ? result.content : [];
        const firstText = contentBlocks.find(
          (block): block is { type: 'text'; text: string } =>
            typeof block === 'object' &&
            block !== null &&
            (block as { type?: unknown }).type === 'text' &&
            typeof (block as { text?: unknown }).text === 'string'
        );

        const rawText = firstText?.text ?? '';
        let parsed: unknown = rawText;
        try {
          parsed = rawText ? (JSON.parse(rawText) as unknown) : null;
        } catch {
          parsed = rawText;
        }

        return {
          ok: !result.isError && Boolean(rawText),
          data: parsed,
          rawText,
          durationMs: Date.now() - started,
        };
      },
      close,
    };
  } catch (err) {
    await close();
    throw err;
  }
}
