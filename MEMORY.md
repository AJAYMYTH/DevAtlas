# MEMORY.md — DevAtlas

## Project Overview
- **Purpose:** Accessible developer learning site for the Sarvam Year-End Hackathon 2026 (proposed track: **Learn a New Skill**).
- **Core Outcome:** A beginner reads a lesson, asks a question in Kannada, Hindi, or English (preserving exact technical terms), practices improving a pull request description, and sees what changed.
- **V1 Boundary:** English lesson bodies, 3 mentor languages, **20 complete lessons across 6 modules**, 1 flagship Issue #17 PR practice exercise, **4-scenario Interactive Engineering Simulator**, local device progress (`devatlas.progress.v1`), in-process read-only MCP server, optional public GitHub repo explorer with root orientation signals. No accounts, DB, payments, ads, or OSSIES (reserved for V2).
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

## Implemented Features (Day 2 — 26 Dec 2026 IST)
- **UI Polish (26 Dec 2026 IST):** Added emerald SVG favicon (`public/favicon.svg`), `lucide-react@1.96.0` icons across interactive islands, `transition.dev`-inspired drawer/sidebar/sliding-underline transitions, `animejs@5.1.0` reduced-motion-safe entrance choreography (`PageMotion.tsx`), CSS 3D perspective hero mockup tilt, and 3 pointer-reactive isometric SVG concept visuals (`ConceptVisual.tsx` — Branches, MCP Gate, 3-Check PR Stack). Zero WebGL bloat.
- **Full `DESIGN.md` visual redesign (26 Dec 2026 IST):** Monochrome `#ffffff` / `#fafafa` / `#1c1c1c` system, emerald `#3ecf8e` CTA with `#171717` ink, Inter weight-500 tight-tracked display headings + Noto Sans Kannada/Devanagari fallbacks, `6px` button radius, `12px` hairline cards, composited two-pane product UI mockup on `/`, dark featured card, multi-column footer, and verified dark-mode secondary button contrast.
- **Voice & mentor hardening (26 Dec 2026 IST):** Fixed `VoiceRecorder.tsx` `503 UNAVAILABLE` disabled state, `SpeechPlayer.tsx` `25s` timeout + `320`-char trim + explicit `Retry audio`, and eliminated raw/unclosed JSON leaks in `sarvam.ts` + `MentorPanel.tsx` (`hasRawJson: false`, `hasBackticks: false` live-verified).
- **20 complete lessons across 6 modules** (`mindset`, `tools`, `git-github`, `open-source`, `technology-stacks`/`engineering`, `ai`) + Pagefind search (`28 HTML files` indexed).
- **Interactive Engineering Simulator** (`/practice/simulator/`, `SimulatorLab.tsx`, `src/lib/shared/simulator.ts`) with 4 realistic deterministic scenarios (`prod-500`, `failed-ci`, `branch-merge-rebase`, `ai-review`) + optional Sarvam mentor panel + local persistence (`simulations` array in `devatlas.progress.v1`, backwards-compatible).
- Issue #17 flagship PR practice with diff/tree view gating, deterministic 3-check rubric, weak sample preset, Attempt 1 vs Attempt 2 comparison, copyable markdown, and follow-on reviewer reply check.
- Upgraded `/progress/` with module-by-module completion (`X/20` lessons, `Y/4` simulator scenarios, `Z/3` PR checks) explicitly labeled as local practice completion only.
- Repo Explorer (`RepositoryView.tsx`) enhanced with strictly evidence-based **Quick orientation** signals derived from visible root filenames only.
- Live-verified Sarvam 105B + MCP `get_lesson`, Saaras v4 `codemix`, Bulbul v4-flash `kn-IN`, and GitHub `octocat/Hello-World`.
- Live on Vercel at `https://devatlas-three.vercel.app` (`AI_ENABLED=false` until owner adds server env vars & WAF limits).

## Development Progress
- **M0–M4:** **Live pass** — all 3 Sarvam products verified end-to-end, 20/20 lessons built, 4-scenario Engineering Simulator verified in real Chrome 159, `24/24` unit tests passing, `0` type errors/warnings/hints, clean `origin/main` history (`a919112`, `0f78a89`, `864c698`).
- **M5 Release:** Deployed to **`https://devatlas-three.vercel.app`** (Day 1 build live; Day 2 ready to commit, push, and redeploy). Pending: owner adds Vercel env vars + WAF rate limits, enables `AI_ENABLED=true`, verifies live HTTPS mic/chat/TTS, records 90s demo, submits before 29 Dec 2026 20:00 IST.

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
