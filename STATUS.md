# Build record

Updated 27 December 2026 IST (Day 3). All V1 + R9 building blocks are implemented and verified offline (excluding OSSIES, which remains V2 per `docs/14-OSSIES.md`). **Repository pushed through `0957643` on `origin/main`**, including the 20-lesson curriculum, 4-scenario Engineering Simulator, `DESIGN.md` redesign, voice/mentor hardening, and automated build/link verification. Production keeps `AI_ENABLED=false` safely until owner adds Vercel server env vars and WAF rate limits.

| Milestone | State | Evidence or blocker | Next action |
|---|---|---|---|
| M0 Environment | Local pass | Node `v22.23.4`, `astro@7.5.3`, `@astrojs/starlight@0.43.4`, `@astrojs/react@7.1.11`, `@astrojs/vercel@12.0.3`, `@modelcontextprotocol/*@2.6.0`, `zod@4.6.7`. Clean history on `origin/main` (`a919112`, `0f78a89`, `864c698`, `0b29181`, `0957643`). | Commit & push Day 3 verification fixes. |
| M1 Lesson and mentor | Live pass (`kn-IN`) | `sarvam-105b` + in-process MCP `get_lesson` **live pass** (`kn-IN`, HTTP 200, `5697ms`, `simulated: false`, `toolSelection: 'mcp-deterministic'`, `maxTokens: 3072`, plain-text/partial-JSON guard). Local HTTP contract checks passed (`200` fixture, `403` bad origin, `405` GET). | Owner runs `--all-langs` smoke test for `hi-IN` and `en-IN`, enables `AI_ENABLED=true` + WAF on Vercel. |
| M2 Practice & Ecosystem | Local pass | **All 20 lessons** across 6 modules, Issue #17 PR practice (`0/3` -> `3/3` + Attempt comparison + simulator follow-on link), **4-scenario Engineering Simulator**, and upgraded `/progress/` with named simulator scenarios and module breakdown. Fixed duplicate `<h1>` inside `<dialog>` modals in `MentorDrawer.tsx` and `ProgressView.tsx`. | Install Chromium locally & run `npm run test:e2e`. |
| M3 Voice | Live pass (`kn-IN`) | `POST /api/speech` (`bulbul:v4-flash`, `kn-IN`, HTTP 200, `468ms`) and `POST /api/transcribe` (`saaras:v4`, `codemix`, `kn-IN`, HTTP 200, `374ms`, preserved `Git` & `branch`) logged Day 1. Day 3 HTTP contract checks passed (`200` speech fixture, `415` wrong STT media type). | Test live HTTPS mic capture + playback on Vercel once enabled. |
| M4 MCP and repository | Live pass | In-process MCP SDK v2 (`get_lesson`, `search_docs`, `get_repository_info`) + live `POST /api/repository` (`octocat/Hello-World`, HTTP 200, `1669ms`, `sample: false`) + root-filename **Quick orientation** signals. Day 3 verified `400` rejection on foreign hosts. | Keep sample fallback for GitHub rate limits. |
| M5 Release | Local build verified; owner release actions pending | `npm run check` (`47` files, `0` errors), `npm test` (`29/29`), `npm run build` (`28` HTML files), `npm run verify:build` (`1302` internal links, `0` broken, `0` duplicate `<h1>`, `0` placeholders, `0` leaked env names). Live URL: `https://devatlas-three.vercel.app`. | Push Day 3 fixes, confirm Vercel serves latest commit, choose `LICENSE`, add env vars + WAF limits, redeploy `--prod`, record 90s demo, submit before **29 Dec 2026, 20:00 IST**. |

## Verification log (2026-12-27 IST — Day 3)

- Fixed `src/pages/privacy.astro`: added solved Engineering Simulator scenario IDs to on-device storage disclosure and aligned Bulbul TTS length note to `up to 320 characters` (matching `SpeechPlayer.tsx`).
- Fixed duplicate `<h1>` inside `<dialog>` modals in `src/components/MentorDrawer.tsx` (+ `.da-mentor-dialog-header h2` in `src/styles/custom.css`) and `src/components/ProgressView.tsx`.
- Enhanced `src/components/ProgressView.tsx` with a named **Engineering Simulator scenarios** completion list (4 scenarios with `Completed` / `Not solved` badges).
- Added direct link in `src/components/PracticeForm.tsx` connecting the follow-on practice path to `/practice/simulator/` (failed CI lockfile build).
- Upgraded `scripts/smoke-live.mjs` with `max_tokens: 3072`, `--lang=en-IN|hi-IN|kn-IN`, `--all-langs`, and `--repo` (strictly opt-in behind `ALLOW_LIVE_SMOKE=true`; never auto-run).
- Added `tests/unit/integrity-and-api.test.ts` (curriculum/index/simulator alignment, strict env flag parsing, `NODE_ENV=production` fixture disable, origin/media/size/no-store/rate-limit checks).
- Added `scripts/verify-build.mjs` (`npm run verify:build`) checking all 28 built HTML files, 1,302 internal links, single `<h1>`, placeholder text, env-var leakage, and dynamic Vercel function separation.
- Expanded `tests/e2e/devatlas.spec.ts` to cover all 20 lessons, Engineering Simulator + `/progress/` persistence, corrupted `localStorage` recovery, Escape dismissal on Reset dialog & Mentor drawer, Repo Explorer Quick orientation, and 360/768/1440px checks across all app routes.
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run check` — **exit 0** (`20` lessons, `47` files, **0 errors, 0 warnings, 0 hints**).
- `npm test` — **exit 0** (`5/5` files, **`29/29` tests passed**).
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run build && npm run verify:build` — **exit 0** (`28` HTML files, `1302` internal links checked, `0` broken, `0` duplicate `<h1>`, `0` placeholders, `0` leaked env names, dynamic Vercel output present).
- Local `astro dev` HTTP + API smoke test (`AI_ENABLED=false DEVATLAS_TEST_FIXTURE=true`) — **exit 0**: 11 routes HTTP `200` with single `<h1>`; `/api/chat` `200` (`simulated: true`, `mcp-deterministic`, `["get_lesson"]`); cross-origin `403`; `GET /api/chat` `405`; `/api/speech` `200` (`audio/mpeg` fixture); `/api/repository` foreign host `400`; `/api/transcribe` wrong media type `415`; `/privacy/` sync verified.
- **Not run in sandbox:** Playwright Chromium E2E (`npm run test:e2e`) and `agent-browser` headless Chrome (no browser binary installed in sandbox environment). No live Sarvam credits spent today.

## Previous verification

- **2026-12-26 IST (Day 2):** Expanded 6 → 20 lessons, added 4-scenario Engineering Simulator, added Repo Explorer Quick orientation, applied `DESIGN.md` redesign, Lucide icons, `anime.js` motion, 3 isometric SVG concept visuals, hardened mentor plain-text/JSON parsing & TTS timeout; verified in real Chrome 159 (`0b29181`, `0957643`).
- **2026-12-25 IST (Day 1):** Live end-to-end Sarvam + GitHub route checks passed (`sarvam-105b` `5697ms`, `bulbul:v4-flash` `468ms`, `saaras:v4` `374ms`, `octocat/Hello-World` `1669ms`); clean orphan Git history pushed; first Vercel deployment live at `https://devatlas-three.vercel.app`.

## Decisions and cuts

- Kept **out of V1**: OSSIES (`docs/14-OSSIES.md`, V2 only), Supabase Auth/DB, employability scoring claims, ads, payments.
- Private filled `EVIDENCE.md` and `SUBMISSION.md` are intentionally **not** created in the public repo (keep copies outside Git per `templates/` and `docs/09-SAFETY.md`).
- `LICENSE` left for explicit owner choice per `docs/12-DEPLOY.md`.

## Owner actions (cannot be performed offline/without authorization)

- [ ] Review and push Day 3 updates (`git push origin main`), and confirm Vercel production deploys the latest commit.
- [ ] Choose and add a `LICENSE` file if declaring open-source reuse permissions.
- [ ] Install Chromium (`npx playwright install chromium`) and run `npm run test:e2e` (plus `npm ci` clean-checkout check).
- [ ] Add server-only Vercel env vars (`SARVAM_API_KEY`, model vars), enable **Vercel WAF rate limiting** on `/api/*`, set `AI_ENABLED=true`, and redeploy `--prod`.
- [ ] Run bounded live check (`ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs --all-langs --repo`) and test signed-out HTTPS mic/chat/TTS on Vercel.
- [ ] Check Discord for updated submission instructions; post X progress update(s) and submit social URL(s); submit `sarvam-105b` feedback note if unsent.
- [ ] Record 90-second demo video, verify links signed out, and submit final official form before **29 Dec 2026, 20:00 IST** (cutoff: 30 Dec 00:00 IST).
