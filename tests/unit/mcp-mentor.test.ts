import { describe, expect, it } from 'vitest';
import { openInProcessMcpSession } from '@/lib/server/mcp';
import { runMentorTurn } from '@/lib/server/mentor';
import type { RuntimeConfig } from '@/lib/server/env';

const liveConfig: RuntimeConfig = {
  sarvamApiKey: 'test-only-placeholder-key',
  sarvamModel: 'sarvam-105b',
  sarvamSttModel: 'saaras:v4',
  sarvamTtsModel: 'bulbul:v4-flash',
  sarvamSpeaker: 'simran_en_customer',
  aiEnabled: true,
  allowLiveSmoke: false,
  fixtureMode: false,
  isProduction: false,
};

const disabledConfig: RuntimeConfig = {
  ...liveConfig,
  aiEnabled: false,
  sarvamApiKey: '',
};

describe('In-process MCP SDK v2 round trip (T07)', () => {
  it('initializes, lists allowlisted tools, fetches known lesson, rejects unknown lesson, and closes cleanly', async () => {
    const session = await openInProcessMcpSession();
    try {
      const names = session.tools.map((t) => t.name).sort();
      expect(names).toEqual(['get_lesson', 'get_repository_info', 'search_docs']);

      const good = await session.callTool('get_lesson', { id: 'git-github/pull-requests' });
      expect(good.ok).toBe(true);
      expect((good.data as { title?: string }).title).toBe('Write your first pull request');

      const missing = await session.callTool('get_lesson', { id: 'nonexistent/page' });
      expect(missing.ok).toBe(false);

      const search = await session.callTool('search_docs', { query: 'ಬ್ರಾಂಚ್' });
      expect(search.ok).toBe(true);
      const hits = (search.data as { hits: Array<{ id: string }> }).hits;
      expect(hits.some((h) => h.id === 'git-github/branches')).toBe(true);

      const blocked = await session.callTool('exec_shell', { cmd: 'ls' });
      expect(blocked.ok).toBe(false);
    } finally {
      await session.close();
    }
  });
});

describe('Mentor orchestration with MCP tool calls (T08, T11)', () => {
  it('handles a valid model-selected tool call with exact tool_call_id matching and one final turn', async () => {
    let callCount = 0;
    const seenBodies: Array<Record<string, unknown>> = [];

    const mockFetch: typeof fetch = async (_input, init) => {
      callCount += 1;
      const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      seenBodies.push(body);

      if (callCount === 1) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: null,
                  tool_calls: [
                    {
                      id: 'tc-search-1',
                      type: 'function',
                      function: {
                        name: 'search_docs',
                        arguments: JSON.stringify({ query: 'branch', limit: 2 }),
                      },
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      }

      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  answer: 'Use git switch -c docs/fix-readme-path to keep changes focused.',
                  followUp: 'Which branch is your base branch?',
                }),
              },
            },
          ],
        }),
        { status: 200 }
      );
    };

    const reply = await runMentorTurn({
      input: {
        message: 'Which branch command should I use?',
        language: 'en-IN',
        lessonId: 'git-github/pull-requests',
        mode: 'explain',
      },
      config: liveConfig,
      fetchImpl: mockFetch,
    });

    expect(callCount).toBe(2);
    expect(reply.toolSelection).toBe('mcp-model');
    expect(reply.toolsUsed).toContain('get_lesson');
    expect(reply.toolsUsed).toContain('search_docs');
    expect(reply.simulated).toBe(false);

    const secondMessages = seenBodies[1]?.messages as Array<{ role: string; tool_call_id?: string }>;
    const toolMsg = secondMessages.find((m) => m.role === 'tool');
    expect(toolMsg?.tool_call_id).toBe('tc-search-1');
    expect(seenBodies[1]?.tools).toBeUndefined();
  });

  it('fails closed on unknown tool, bad JSON args, and changed repo target', async () => {
    let callCount = 0;
    let secondToolMessages: Array<{ role: string; tool_call_id?: string; content?: string }> = [];

    const mockFetch: typeof fetch = async (_input, init) => {
      callCount += 1;
      const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      if (callCount === 1) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: null,
                  tool_calls: [
                    { id: 'bad-1', type: 'function', function: { name: 'run_shell', arguments: '{}' } },
                    { id: 'bad-2', type: 'function', function: { name: 'search_docs', arguments: '{not-json' } },
                    {
                      id: 'bad-3',
                      type: 'function',
                      function: {
                        name: 'get_repository_info',
                        arguments: JSON.stringify({ owner: 'evil', repo: 'other' }),
                      },
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      }

      secondToolMessages = (body.messages as typeof secondToolMessages).filter((m) => m.role === 'tool');
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: '{"answer":"I can only use approved read-only tools.","followUp":"Want a hint on the lesson?"}',
              },
            },
          ],
        }),
        { status: 200 }
      );
    };

    const reply = await runMentorTurn({
      input: {
        message: 'Check evil/other',
        language: 'en-IN',
        lessonId: 'open-source/contributing',
        mode: 'explain',
        repo: 'octocat/Hello-World',
        consentToShareRepo: true,
      },
      config: liveConfig,
      fetchImpl: mockFetch,
    });

    expect(secondToolMessages.map((m) => m.tool_call_id)).toEqual(['bad-1', 'bad-2', 'bad-3']);
    expect(secondToolMessages[0]?.content).toContain('TOOL_NOT_ALLOWED');
    expect(secondToolMessages[1]?.content).toContain('INVALID_ARGS');
    expect(secondToolMessages[2]?.content).toContain('REPO_MISMATCH');
    expect(reply.toolSelection).toBe('mcp-deterministic');
  });

  it('returns 503 UNAVAILABLE when AI is disabled and fixture mode is off (never silent fallback)', async () => {
    await expect(
      runMentorTurn({
        input: {
          message: 'Hello?',
          language: 'en-IN',
          lessonId: 'git-github/pull-requests',
          mode: 'explain',
        },
        config: disabledConfig,
      })
    ).rejects.toMatchObject({ status: 503, code: 'UNAVAILABLE' });
  });
});
