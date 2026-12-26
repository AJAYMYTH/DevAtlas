---
title: Trace a read-only MCP tool call
description: Follow one request from a mentor model to a validated read-only MCP tool and back with safe limits.
---

The **Model Context Protocol (MCP)** lets an AI application discover and call structured tools through one consistent contract—instead of hardcoding brittle prompts for every data source.

## Why it matters

Unrestricted agent tools are risky. A clean, read-only MCP boundary lets the model ask for grounded evidence (like an approved lesson or public repository metadata) while the server enforces strict input validation, allowlists, and budgets.

## Example: One DevAtlas mentor request

Trace what happens when you ask a question in `/mentor/`:

```text
1. Browser sends POST /api/chat { message, language, lessonId, mode }
2. Server validates body with Zod and opens an in-process MCP session
3. MCP client calls get_lesson({ id: lessonId }) on the read-only MCP server
4. Server injects bounded plain-text lesson evidence into the prompt
5. Sarvam 105B responds (or requests at most 1 allowlisted extra tool call)
6. Server verifies tool_call_id, closes MCP client + handler in finally,
   and returns { answer, followUp, sources, toolsUsed }
```

Our three allowlisted tools are strictly read-only:
- `get_lesson` — approved plain-text lesson summary and local link
- `search_docs` — ranked search returning up to 3 short excerpts
- `get_repository_info` — public GitHub metadata for the learner-selected target only

## Typical mistake

Granting a model write access, arbitrary shell execution, or unrestricted web fetching when a small read-only allowlist completely solves the task.

## Exercise

Trace what our server should do if a model requests an unknown tool name (`run_shell`) or a different GitHub repo than the learner selected. Check `tests/unit/mcp-mentor.test.ts` to see the exact test!

## Further reading and next step

See the [Model Context Protocol TypeScript SDK documentation](https://ts.sdk.modelcontextprotocol.io/v2/).

Put everything together in the [Engineering Simulator](/practice/simulator/) or [Practice: First PR](/practice/first-pr/).
