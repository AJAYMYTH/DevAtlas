---
title: Decide when to roll back a broken deployment
description: Restore a known-good production revision first, then debug calmly away from live users.
---

Every team ships a bad deployment eventually. The difference between a 2-minute blip and a 2-hour outage is knowing when to roll back instead of patching live in panic.

## Why it matters

When users hit `500` errors on production or an API key leaks or fails, keeping the broken revision live hurts every visitor while you guess at fixes.

## Example

Follow this calm incident sequence:

1. **Check blast radius:** Are core pages down, APIs returning `500`, or billing limits unprotected?
2. **Mitigate first:** Promote the previous known-good deployment (rollback) or disable the failing feature flag (e.g., `AI_ENABLED=false`).
3. **Inspect logs safely:** Check sanitized status codes, deployment revision diff, and missing environment variables—never paste secrets into issues or chats.
4. **Verify after rollback:** Open the live site in a signed-out browser window and confirm the core flow works again.

## Typical mistake

Trying to "hot-fix forward" on a broken live site with rushed edits and skipped tests—stacking a second bug on top of the first.

## Exercise

Imagine you deployed a new version and `/api/chat` suddenly returns `503` for everyone while static lessons still load. State your first read-only check before changing any code.

## Further reading and next step

See [Vercel docs on rolling back deployments](https://vercel.com/docs/deployments/instant-rollback).

Next lesson: [Review AI-generated code carefully](/ai/coding-agents/).
