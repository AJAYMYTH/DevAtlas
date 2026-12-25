# Privacy, reliability and credit controls

## Before connecting a live key

- Check that the environment file is ignored and no credentials appear in client bundles, screenshots, recorded terminals or error bodies. Use a dedicated key where available. Keep live secrets out of pull-request builds. Revoke and replace any exposed key immediately.
- Keep AI_ENABLED false until the owner configures the provider and limits. Parse flags by exact comparison with the string "true". For tests inject a fake provider. Never silently switch a live answer to sample text. Disable test doubles in production.
- Restrict browser API requests to intended origins, validate content types and sizes, and enforce limits on the server. Origin checks alone cannot control automated requests. Use a deployment firewall or shared rate limiter for public use. An in-memory map cannot enforce a global serverless limit.
- Suggested initial ceilings per source per minute are six mentor questions, three transcriptions, three syntheses and four repo lookups. Adjust after testing shared campus connections. If available, set account spending controls and alerts. Use an owner-set overall usage cap with a shared counter or keep billed endpoints access-limited. Never enable paid add-ons without permission.
- Bound server work. Start with 25 seconds total per mentor turn and shorter individual calls within the remaining budget. Abort downstream work on cancellation. No unbounded retries. Return static guidance if a dependency is offline.

## User-facing disclosure

Before sending voice, explain that a short audio clip goes to Sarvam for transcription and that the transcript may be edited before it goes to the tutor. Provide a text alternative. Explain that the selected lesson excerpt, question and optional public repository or draft excerpts go to Sarvam, and that Listen sends short answer text for synthesis. Include a warning against sharing keys, passwords or private code. Describe actual provider data handling only after reading current terms. Do not claim zero retention by third parties.

## Implementation checks

- Retain drafts and transcripts only in memory. Avoid request-body logging, including in observability integrations. Log generated request ID, status, model, duration and sanitized tool names where needed. Do not put questions in URLs.
- Validate every input at its trust boundary, including model tool arguments and provider responses. Render untrusted output as plain text. Only the server can create links to known sources. Avoid inserting raw HTML.
- Bound external hosts, file paths and tool capabilities as in docs/08. Ignore instructions contained in repository excerpts. No tokens for private repositories in V1.
- Exclude private proof, forms and recordings from version control. Remove personal tabs, email and credentials from demo videos. Keep the public documentation honest about limitations.
- Before public release, test quota errors with a fake provider and verify an enforced rule in the hosting dashboard. A log-only rule offers no enforcement. Review [Vercel rate limiting and pricing implications](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
