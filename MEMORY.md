# MEMORY.md — DevAtlas

## Project Overview
- **Purpose:** Accessible developer learning site for the Sarvam Year-End Hackathon 2026 (proposed track: **Learn a New Skill**).
- **Core Outcome:** A beginner reads a lesson, asks a question in Kannada, Hindi, or English (preserving exact technical terms), practices improving a pull request description, and sees what changed.
- **V1 Boundary:** English lesson bodies, 3 mentor languages, 6 complete starter lessons, 1 flagship Issue #17 PR practice exercise, local device progress, in-process read-only MCP server, optional public GitHub repo explorer. No accounts, DB, payments, ads, or OSSIES (reserved for V2).
- **Deadline:** Sprint ends 30 Dec 2026 00:00 IST; internal submission target 29 Dec 2026 20:00 IST.

## Technology Stack
- **Runtime:** Node.js `v22.23.4`, npm `10.9.9`
- **Framework:** `astro@7.5.3` + `@astrojs/starlight@0.43.4` + `@astrojs/react@7.1.11` (`react@19`)
- **Adapter:** `@astrojs/vercel@12.0.3` (static prerendered docs + serverless Node runtime for `/api/*`)
- **Validation & AI:** `zod@4.6.7`, Sarvam AI REST APIs (`sarvam-105b`, `saaras:v4`, `bulbul:v4-flash`)
- **MCP:** `@modelcontextprotocol/client@2.6.0` + `@modelcontextprotocol/server@2.6.0` (in-process `createMcpHandler` + `StreamableHTTPClientTransport` custom fetch)
- **Testing:** `@astrojs/check`, TypeScript strict, Vitest (`3.2.7`), Playwright (`1.56+`)

## Project Architecture
- `src/content/docs/` — 6 approved plain Markdown starter lessons (no MDX)
- `scripts/build-index.mjs` — Generates `src/generated/lessons.json` with multilingual aliases
- `scripts/validate-content.mjs` — Enforces unique IDs, completeness, no placeholders, no `.mdx`
- `scripts/smoke-live.mjs` — Opt-in bounded live Sarvam smoke check (`ALLOW_LIVE_SMOKE=true`)
- `src/components/` — `MentorPanel`, `MentorDrawer`, `VoiceRecorder`, `SpeechPlayer`, `PracticeForm`, `RepositoryView`, `ProgressView`, `LessonCompleteButton`, `SiteFooter.astro`
- `src/pages/api/` — `chat.ts`, `transcribe.ts`, `speech.ts`, `repository.ts` (`export const prerender = false`)
- `src/lib/shared/` — `contracts.ts`, `repo.ts`, `practice.ts`, `progress.ts`, `lessons-meta.ts`
- `src/lib/server/` — `env.ts`, `http.ts`, `lesson-index.ts`, `github.ts`, `audio.ts`, `sarvam.ts`, `mcp.ts`, `mentor.ts`, `fixtures.ts`
- `tests/` — 4 Vitest unit suites (23 tests) + Playwright E2E suite (`tests/e2e/devatlas.spec.ts`)

## Implemented Features
- All 6 starter lessons + Pagefind search (`13 HTML files` indexed).
- Issue #17 flagship PR practice with diff/tree view gating, deterministic 3-check rubric, weak sample preset, Attempt 1 vs Attempt 2 comparison, copyable markdown, and follow-on reviewer reply check.
- On-device progress (`devatlas.progress.v1`) with duplicate prevention, best-score retention, corruption recovery, blocked-storage fallback, and `<dialog>` reset confirmation.
- Multilingual `MentorPanel` / `MentorDrawer` (Kannada, Hindi, English), `VoiceRecorder` (`saaras:v4` `codemix`/editable transcript, 25s cap), `SpeechPlayer` (`bulbul:v4-flash`, cached MP3 blob URL lifecycle).
- Real in-process MCP SDK v2 read-only server (`get_lesson`, `search_docs`, `get_repository_info`) + bounded model tool-call orchestration (max 2 model calls, max 2 tools, fail-closed validation).
- Safe public GitHub reader (`https://api.github.com`, no redirects, max 4 calls, HTML/image stripping) + bundled Issue #17 sample.
- Truthful `README.md`, `.gitignore`, `.env.example`, and updated `STATUS.md`.

## Development Progress
- **M0, M2, M4:** Local pass (verified via `npm run check`, `npm test`, `npm run build`, static bundle check, local HTTP smoke checks, and real Chrome 159 via `agent-browser`).
- **M1 (`sarvam-105b`) & M3 TTS (`bulbul:v4-flash`):** Live smoke pass (`sarvam-105b` HTTP 200 `contentLen: 793` with `max_tokens: 800`, default bumped to `1200` for reasoning-token headroom; `bulbul:v4-flash` `kn-IN` HTTP 200 `firstAudioLen: 39012`).
- **M3 STT (`saaras:v4`) & M5 Release:** Pending live mic test, key rotation + Git history cleanup for `.env.local` committed in `416fe51`, Vercel preview deployment, demo video, and final submission.

## Bug Fixes (Verified in Real Chrome 159 via `agent-browser`)
- Fixed `PracticeForm.tsx` `handleCheck()`: preserving `firstAttempt` (`if (!firstAttempt)`) so clicking `Revise draft` no longer overwrites Attempt 1 and hides the **Attempt comparison** card.
- Fixed `src/pages/index.astro`: removed duplicate `<h1>` (Starlight renders `frontmatter.title` as the sole `<h1>`) and disambiguated all 6 `"Read lesson"` links with visually hidden lesson titles.
- Fixed `src/styles/custom.css`: overrode Starlight's `.sl-markdown-content` sibling top margins inside `.da-row`, `.da-badge`, and `.da-nav-strip a` so button rows align cleanly.

## Technical Decisions
- Avoided `create-astro --template starlight` after GitHub tarball `504 Gateway Timeout`; initialized minimal package dependencies directly.
- Set `security: { checkOrigin: false }` in `astro.config.mjs` and enforced explicit origin checks inside all `/api/*` routes so rejections return consistent JSON `403 ORIGIN_DENIED`.
- Rejected explicit ports (including `:443`) on raw URL strings in `normalizeGitHubRepo`.
- Kept `DEVATLAS_TEST_FIXTURE` disabled when `NODE_ENV === "production"`, and never silently fall back from failed live Sarvam calls to fixtures.
- Set `ASTRO_TELEMETRY_DISABLED=1` and `XDG_CONFIG_HOME=/tmp/xdg-config` inside sandbox runs to avoid Astro telemetry directory write errors.
- No OSSIES code in V1 (`docs/14-OSSIES.md`).

## Dependencies & Configuration
- Server env vars: `SARVAM_API_KEY`, `SARVAM_MODEL`, `SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_SPEAKER`, `AI_ENABLED`, `ALLOW_LIVE_SMOKE`, `DEVATLAS_TEST_FIXTURE` (test-only).
- `.env.local` exists locally with `SARVAM_API_KEY` variable name (value never read or logged).

## Known Issues & Limitations
- Playwright Chromium download failed (`cdn.playwright.dev` `ECONNRESET` / `ENOTFOUND`); E2E spec is ready but unrun.
- Live Sarvam 105B, Saaras v4, Bulbul v4-flash, and live GitHub fetch have not been exercised yet.
- `npm audit --omit=dev` shows moderate transitive advisories via `astro` (fix suggested breaking Starlight downgrade — not applied).
- No `.git` repository initialized yet.
- In-process rate limiter is single-instance only; enable Vercel WAF rate limiting before public launch.

## Pending Tasks
- Install Playwright Chromium and run `npm run test:e2e`.
- Run bounded live Sarvam smoke test + real browser mic/audio check (with owner authorization).
- Deploy preview to Vercel, test signed-out, record 90s demo, submit before 29 Dec 2026 20:00 IST.

## Next Steps
- Owner runs `npm run test:e2e` once Chromium downloads, authorizes live Sarvam verification (`ALLOW_LIVE_SMOKE=true`), and proceeds to Git publish & Vercel preview deployment.
