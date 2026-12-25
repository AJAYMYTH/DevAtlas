# Technical requirements and architecture

## Bootstrap on Fedora

Use a supported even-numbered Node LTS such as Node 24, checking package engines and the deployment runtime for compatibility. Use the existing lockfile if a project exists. For an empty application with this documentation already in place, run the following from the workspace root. Inspect generated scripts and use a different fresh folder if scaffold-app already exists.

```bash
node --version
npm --version
git --version
npm view astro engines
npm create astro@latest -- scaffold-app --template starlight --no-git --no-install
```

Review scaffold-app, including hidden files. Merge its application files into the root, preserving these instructions, existing documentation, .gitignore and all user files. Avoid a nested Git repository. Remove the temporary copy only after verifying that all desired files were merged. If a working app already exists, add missing integrations in place instead of scaffolding again.

```bash
npm install
npx astro add react
npx astro add vercel
npm install zod @modelcontextprotocol/client@2 @modelcontextprotocol/server@2
npm install -D @astrojs/check typescript vitest @playwright/test
```

Check the registry for v2 availability before installing, match client/server major versions and verify peer dependencies. If unavailable use the current supported SDK and update imports and integration tests together. Use Starlight CSS overrides first. Add Tailwind through the current Astro integration only if the React islands need it. Pin the resolved package-lock.json and supported Node version. For a constrained laptop use a single browser worker and sequential builds.

## Runtime design

```text
Browser
  ├─ Static Astro pages and Starlight search
  ├─ React practice island ── deterministic rubric + device progress
  └─ Mentor, recorder, player and explorer
       └─ Same-origin Astro server routes
            ├─ Input guards, usage limits, provider timeouts
            ├─ Sarvam HTTPS adapters for chat, speech input and output
            └─ MCP client → local request handler → read-only tools
                    ├─ reviewed lesson index
                    └─ public GitHub API
```

Pre-render lesson pages. Add the Vercel adapter and set `export const prerender = false` in all four dynamic endpoints. Run these routes in Node. Keep MCP inside the server runtime through a web-standard handler with a custom fetch transport, detailed in [MCP](08-MCP.md). No separate persistent process is required. No browser-side API keys.

## Proposed file layout and ownership

| Path | Responsibility |
|---|---|
| src/content/docs and src/content.config.ts | Approved lessons, Starlight schema, unique slugs and metadata |
| scripts/build-index.mjs | Build safe plain-text lesson summaries, headings and links from trusted content |
| src/generated/lessons.json | Generated artifact imported by server code, rebuilt before dev and build |
| src/components/ | MentorPanel, VoiceRecorder, SpeechPlayer, PracticeForm, RepositoryView and progress components |
| src/pages/api/ | chat.ts, transcribe.ts, speech.ts and repository.ts |
| src/lib/shared/ | Zod contracts, rubric, local progress version and UI types, no secrets |
| src/lib/server/ | Sarvam fetch wrappers, MCP host, tools, GitHub fetcher and limits |
| src/pages/ | Custom pages listed in the UX spec, no conflicting catch-all paths |
| tests/ | Fixtures, provider adapters, MCP contract and browser journeys |

Keep the lesson index small. Rank case-insensitive token matches in ID, title, glossary and headings, then body. Resolve ties by ID. Prefer the active lesson for translated questions and add reviewed Kannada and Hindi aliases. Return at most three short excerpts. Avoid an external vector service for the first 20 pages.

## Setup and scripts

Create .gitignore before secrets. Include .env, .env.*, !.env.example, .agents/mcp_config.json, .vercel/, node_modules/, dist/, .astro/, test-results/ and playwright-report/. Copy the [example environment](../examples/.env.example) to .env.example. Keep real values private. Configure SARVAM_API_KEY as a server secret via Astro's environment facilities, validate it only on live calls and never use a PUBLIC_ prefix. Start with optional AI disabled until configured. Separate app and IDE credentials.

| npm command to implement | Behavior |
|---|---|
| npm run dev | Rebuild index and run Astro. Refresh index on lesson edits or document restart. |
| npm run check | Rebuild index, validate lessons, run astro check |
| npm test | Run vitest once with mocked providers |
| npm run build | Regenerate index and run astro build |
| npm run test:e2e | Browser suite with explicit fixtures on a local server and one worker |
| npm run smoke:live | Opt-in integration check with secrets present, bounded requests and redacted output |

References — [Starlight](https://starlight.astro.build/getting-started/), [on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/), [environment variables](https://docs.astro.build/en/guides/environment-variables/), [Vercel adapter](https://docs.astro.build/en/guides/integrations-guide/vercel/).
