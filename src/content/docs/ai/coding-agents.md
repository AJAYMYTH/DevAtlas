---
title: Review AI-generated code carefully
description: Verify AI-authored changes with tests, diffs, and edge cases before trusting or merging them.
---

Coding agents speed up scaffolding, refactoring, and debugging—but **you** are the engineer responsible for every line that reaches users.

## Why it matters

AI-generated code often looks clean on the surface while missing subtle edge cases: default URL ports (`:443`), overwritten React state after reset, truncated reasoning tokens, or overly broad permissions.

## Example

When reviewing an agent's diff, check four things:

1. **Scope:** Did it change only what you asked, without sneaking in extra dependencies or unrelated edits?
2. **Failure paths:** What happens when input is empty, storage is blocked, or an external API returns `429` or `503`?
3. **Secrets & safety:** Are API keys strictly server-side? Is `.env.local` ignored by Git?
4. **One real check:** Run the actual test, build, or browser flow yourself—never accept "looks good" without evidence.

In DevAtlas, testing the generated PR practice form in a real browser caught a state bug where clicking **Revise draft** overwrote Attempt 1 and hid **Attempt comparison**.

## Typical mistake

Merging a large AI-generated pull request straight into `main` without reading the diff or testing the failure path.

## Exercise

Try the **AI-Generated Change Review** scenario in the [Engineering Simulator](/practice/simulator/) and identify the missing test before approving the PR.

## Further reading and next step

See [GitHub Docs on reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews).

Next lesson: [Trace a read-only MCP tool call](/ai/mcp/).
