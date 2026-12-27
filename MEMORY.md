# MEMORY.md — DevAtlas

## Project Overview
- **Purpose:** Accessible developer learning site for the Sarvam Year-End Hackathon 2026 (proposed track: **Learn a New Skill**).
- **Core Outcome:** A beginner reads a lesson, asks a question in Kannada, Hindi, or English (preserving exact technical terms), practices improving a pull request description, and sees what changed.
- **V1 Boundary:** English lesson bodies, 3 mentor languages, **20 complete lessons across 6 modules**, 1 flagship Issue #17 PR practice exercise, **4-scenario Interactive Engineering Simulator**, local device progress (`devatlas.progress.v1`), in-process read-only MCP server, optional public GitHub repo explorer with root orientation signals. No accounts, DB, payments, ads, or OSSIES (reserved for V2 in `docs/14-OSSIES.md`).
- **Deadline:** Sprint ends 30 Dec 2026 00:00 IST; internal submission target 29 Dec 2026 20:00 IST.

## Technology Stack
- **Runtime:** Node.js `v22.23.4`, npm `10.9.9`
- **Framework:** `astro@7.5.3` + `@astrojs/starlight@0.43.4` + `@astrojs/react@7.1.11` (`react@19`)
- **UI & Motion:** `lucide-react@1.96.0`, `animejs@5.1.0`, `DESIGN.md` monochrome + `#3ecf8e` emerald theme, isometric pointer-reactive SVG visuals
- **Adapter:** `@astrojs/vercel@12.0.3` (static prerendered docs + serverless Node runtime for `/api/*`)
- **Validation & AI:** `zod@4.6.7`, Sarvam AI REST APIs (`sarvam-105b`, `saaras:v4`, `bulbul:v4-flash`)
- **MCP:** `@modelcontextprotocol/client@2.6.0` + `@modelcontextprotocol/server@2.6.0` (in-process `createMcpHandler` + `StreamableHTTPClientTransport`)
- **Testing:** `@astrojs/check`, TypeScript strict, Vitest (`3.2.7`), Playwright (`1.56+`), `scripts/verify-build.mjs`

## Project Architecture
- `src/content/docs/` — 20 complete plain Markdown lessons across 6 modules (no MDX)
- `scripts/build-index.mjs` — Generates `src/generated/lessons.json` with multilingual aliases
- `scripts/validate-content.mjs` — Enforces unique IDs, completeness, no placeholders, no `.mdx`
- `scripts/verify-build.mjs` — Crawls `dist/client/` (28 HTML files, 1,302 links, single `<h1>`, no placeholders, no leaked env names, dynamic API separation)
- `scripts/smoke-live.mjs` — Opt-in bounded live Sarvam/GitHub smoke check (`ALLOW_LIVE_SMOKE=true`, supports `--lang`, `--all-langs`, `--repo`)
- `src/components/` — `MentorPanel`, `MentorDrawer`, `VoiceRecorder`, `SpeechPlayer`, `PracticeForm`, `SimulatorLab`, `RepositoryView`, `ProgressView`, `LessonCompleteButton`, `Dropdown`, `ConceptVisual`, `PageMotion`, `SiteFooter.astro`
- `src/pages/api/` — `chat.ts`, `transcribe.ts`, `speech.ts`, `repository.ts` (`export const prerender = false`)
- `src/lib/shared/` — `contracts.ts`, `repo.ts`, `practice.ts`, `simulator.ts`, `progress.ts`, `lessons-meta.ts`
- `src/lib/server/` — `env.ts`, `http.ts`, `lesson-index.ts`, `github.ts`, `audio.ts`, `sarvam.ts`, `mcp.ts`, `mentor.ts`, `fixtures.ts`
- `tests/unit/` — 5 Vitest unit suites (29 tests)
- `tests/e2e/devatlas.spec.ts` — Full Playwright E2E spec (all 20 lessons, PR flow, Simulator, corrupted storage, Mentor drawer, Repo Explorer, 360/768/1440px)

## Implemented Features (through Day 3 — 27 Dec 2026 IST)
- **Curriculum & Search:** 20 complete lessons across 6 modules + Pagefind search (`28 HTML files` indexed).
- **Practice & Simulator:** Issue #17 flagship PR practice (diff/tree gating, 3-check rubric, weak sample, Attempt 1 vs 2 comparison, copyable markdown, reviewer reply follow-on, link to simulator) + 4-scenario Engineering Simulator (`prod-500`, `failed-ci`, `branch-merge-rebase`, `ai-review`).
- **Progress:** `/progress/` shows `X/20` lessons by module, `Y/4` **named** Engineering Simulator scenarios, First PR best score, storage-blocked/corruption recovery, and reset confirmation dialog.
- **UI & Polish:** `DESIGN.md` monochrome `#ffffff` / `#fafafa` / `#1c1c1c` + `#3ecf8e` emerald CTA, Inter + Noto Sans Kannada/Devanagari fallbacks, emerald favicon, Lucide icons, `anime.js` reduced-motion-safe motion, 3 isometric SVG concept visuals, single `<h1>` across all 28 HTML pages (including inside `<dialog>` modals).
- **AI, Voice & MCP:** Live-verified (Day 1) `sarvam-105b` + in-process MCP `get_lesson` (`kn-IN`), `saaras:v4` `codemix`, `bulbul:v4-flash`, and `octocat/Hello-World` read; plain-text/partial-JSON parser guard; `VoiceRecorder` `503` disabled state; `SpeechPlayer` `25s` timeout + `320`-char trim + `Retry audio`.
- **Verification & Safety:** `privacy.astro` synced (`simulations` + `320`-char TTS limit); `integrity-and-api.test.ts` covers curriculum/simulator alignment, strict env parsing, and HTTP safety helpers; `verify-build.mjs` validates all built HTML/links/assets; local `astro dev` HTTP/API smoke suite passed (`200`, `400`, `403`, `405`, `415`).

## Development Progress
- **M0–M4:** Complete locally; live `kn-IN` Sarvam + GitHub passes recorded on Day 1; clean Git history on `origin/main` through `0957643`.
- **Day 3 local completion (uncommitted):** Privacy disclosure sync, duplicate `<h1>` modal fixes, named simulator list on `/progress/`, simulator follow-on link in `PracticeForm.tsx`, upgraded `smoke-live.mjs`, `verify-build.mjs`, `integrity-and-api.test.ts`, expanded `devatlas.spec.ts`, updated `README.md`/`STATUS.md`/`MEMORY.md`.
- **M5 Release (owner actions pending):** Push Day 3 changes, confirm Vercel deployment, add `LICENSE`, run Playwright E2E once Chromium is installed, configure Vercel env vars + WAF rate limits, enable `AI_ENABLED=true`, run `--all-langs --repo` live check + signed-out HTTPS mic check, record 90s demo, submit before 29 Dec 2026 20:00 IST.

## Technical Decisions
- Avoided `create-astro --template starlight` after GitHub tarball `504`; initialized minimal package dependencies directly.
- Set `security: { checkOrigin: false }` in `astro.config.mjs` and enforced explicit origin checks inside all `/api/*` routes for consistent JSON `403 ORIGIN_DENIED`.
- Rejected explicit ports (including `:443`) on raw URL strings in `normalizeGitHubRepo`.
- Kept `DEVATLAS_TEST_FIXTURE` strictly disabled when `NODE_ENV === "production"`, and never silently fall back from failed live Sarvam calls to fixtures.
- Kept filled `EVIDENCE.md` and `SUBMISSION.md` outside the public repo per `templates/` and `docs/09-SAFETY.md`.
- Kept `LICENSE` for explicit owner choice per `docs/12-DEPLOY.md`.
- No OSSIES code in V1 (`docs/14-OSSIES.md`).

## Dependencies & Configuration
- Server env vars: `SARVAM_API_KEY`, `SARVAM_MODEL`, `SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_SPEAKER`, `AI_ENABLED`, `ALLOW_LIVE_SMOKE`, `DEVATLAS_TEST_FIXTURE` (test-only).
- `.env.local` exists locally and is gitignored (values never read or logged).
- Git remote: `origin` (`AJAYMYTH/DevAtlas`), HEAD `0957643`.

## Known Issues & Limitations
- No Chromium binary available inside sandbox, so `npm run test:e2e` and headless browser screenshots could not run in this session.
- Only `kn-IN` live Sarvam checks are currently logged; `hi-IN` and `en-IN` live results still need verification via `smoke-live.mjs --all-langs` or live browser use.
- In-process rate limiter is single-instance only; enable Vercel WAF rate limiting before enabling `AI_ENABLED=true` publicly.
- `npm audit --omit=dev` previously flagged moderate transitive advisories via `astro` (suggested fix was a breaking Starlight downgrade — not applied).
- No `LICENSE` file yet.

## Pending Tasks (owner-gated)
- Review/commit/push Day 3 changes and verify Vercel production deploy.
- Choose a `LICENSE` file.
- Install Playwright Chromium and run `npm run test:e2e`.
- Enable Vercel WAF rate limits + server env vars + `AI_ENABLED=true`, then run `--all-langs --repo` live smoke and signed-out HTTPS mic/TTS test.
- Check Discord, post X update(s), submit `sarvam-105b` product feedback if unsent, record 90s demo, submit final form before 29 Dec 2026 20:00 IST.

## Next Steps
- Owner pushes Day 3 updates, runs `npx playwright install chromium && npm run test:e2e`, completes Vercel AI/WAF launch, records the 90s demo, and submits before the cutoff.
