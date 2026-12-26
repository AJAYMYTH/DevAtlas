# Build record

Updated 26 December 2026 IST (Day 2). **Live on Vercel at `https://devatlas-three.vercel.app`** (`AI_ENABLED=false` safely until owner adds server env vars & WAF rate limits). Expanded curriculum from 6 → **20 complete lessons across 6 modules**, added the **4-scenario Interactive Engineering Simulator (`/practice/simulator/`)**, added direct-evidence **Quick orientation** signals to Repo Explorer, and upgraded `/progress/` with module-by-module completion. All 3 Sarvam products (`sarvam-105b`, `saaras:v4`, `bulbul:v4-flash`), in-process MCP v2, live GitHub reading, and real Chrome 159 UI are verified.

| Milestone | State | Evidence or blocker | Next action |
|---|---|---|---|
| M0 Environment | Local pass | Node `v22.23.4`, `astro@7.5.3`, `@astrojs/starlight@0.43.4`, `@astrojs/react@7.1.11`, `@astrojs/vercel@12.0.3`, `@modelcontextprotocol/*@2.6.0`, `zod@4.6.7`. Clean history on `origin/main` (`a919112`, `0f78a89`, `864c698`). | Commit & push Day 2 changes. |
| M1 Lesson and mentor | Live pass | `sarvam-105b` + in-process MCP `get_lesson` **live pass** (`kn-IN`, HTTP 200, `5697ms`, `simulated: false`, `toolSelection: 'mcp-deterministic'`, `maxTokens: 3072`, safe partial-JSON extraction). Mentor selector now covers all 20 lessons. | Enable `AI_ENABLED=true` + WAF on Vercel. |
| M2 Practice & Ecosystem | Local pass (Chrome 159) | **All 20 lessons** across 6 modules (`problem-solving` through `ai/mcp`) built & validated. Issue #17 PR practice (`0/3` -> `3/3` + Attempt comparison) + **4-scenario Engineering Simulator** (`prod-500`, `failed-ci`, `branch-merge-rebase`, `ai-review`) verified in Chrome 159 (`scrollW: 360` at mobile). Upgraded `/progress/` shows honest local module breakdown (`X/20`, `Y/4`, `Z/3`). | Push Day 2 & redeploy to Vercel. |
| M3 Voice | Live pass | `POST /api/speech` (`bulbul:v4-flash`, `kn-IN`, HTTP 200, `468ms`, `audioBase64Len: 42352`) and `POST /api/transcribe` (`saaras:v4`, `codemix`, `kn-IN`, HTTP 200, `374ms`, `'Git-ನಲ್ಲಿ branch ಯಾಕೆ ಬೇಕು?'`, `preservedGit: true`, `preservedBranch: true`) **both live pass**. | Test live HTTPS mic capture on Vercel once enabled. |
| M4 MCP and repository | Live pass | In-process MCP SDK v2 (`get_lesson`, `search_docs`, `get_repository_info`) + live `POST /api/repository` (`octocat/Hello-World`, HTTP 200, `1669ms`, `sample: false`). Added direct-evidence **Quick orientation** signals computed strictly from root filenames. | Keep sample fallback for rate limits. |
| M5 Release | Deployed (AI off) | Live at **`https://devatlas-three.vercel.app`** (signed-out HTML/API checks passed). Day 2 build ready to redeploy (`28 HTML files`, `24/24` tests, `0` errors). | Push Day 2, add Vercel env vars + WAF limits, redeploy `--prod`, record 90s demo, submit before 29 Dec 20:00 IST. |

## Verification log (2026-12-26 IST — Day 2)

- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run check` — **exit 0** (`20 published lesson(s)`, `43 files`, **0 errors, 0 warnings, 0 hints**)
- `npm test` — **exit 0** (`4/4` files, **`24/24` tests passed** including backwards-compatible `simulations` persistence in `devatlas.progress.v1`)
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run build` — **exit 0** (`28` static HTML routes prerendered, Pagefind indexed `28` files in `51ms`, Vercel bundle built in `4.20s`)
- **UI redesign from `DESIGN.md` (2026-12-26 IST):**
  - Applied monochrome white / `#fafafa` / `#1c1c1c` canvas ladder + single signature emerald `#3ecf8e` primary (with `#171717` ink on green CTAs) + Inter weight-500 tight-tracked display headings with Noto Sans Kannada/Devanagari fallbacks (`astro.config.mjs`, `src/styles/custom.css`).
  - Redesigned `/` (`src/pages/index.astro`) with editorial hero, composited two-pane DevAtlas UI mockup (dark diff + MCP pane + light Kannada mentor pane), 3-column ecosystem grid with one dark `#1c1c1c` featured card, and clean starter path.
  - Redesigned multi-column footer (`src/components/SiteFooter.astro`), keeping single `<footer>` landmark.
  - Fixed live mentor JSON leak (`sarvam.ts`, `MentorPanel.tsx`, `SpeechPlayer.tsx`): plain-text prompt + unclosed JSON extraction + backtick stripping; verified live `POST /api/chat` (`kn-IN`, `4710ms`, `hasRawJson: false`, `hasBackticks: false`).
  - Fixed `/api/transcribe` `503` UI handling (`VoiceRecorder.tsx`) and `/api/speech` `504` timeout + explicit `Retry audio` UX (`25_000ms` timeout, `<= 320` char sentence summary).
  - Visually inspected real Chrome 159 screenshots (`home-polish-light.png`, `home-polish-dark.png`, `practice-light-design.png`); verified dark-mode secondary buttons (`bg: rgb(36, 36, 36)`, `color: rgb(245, 245, 245)`, `border: rgb(63, 63, 63)`), `/favicon.svg`, Lucide icons, `anime.js` motion, `transition.dev`-style drawer/nav transitions, 3 pointer-reactive isometric 3D SVG concept visuals, `h1Count: 1`, and `overflow: false` at `360px` across `/`, `/practice/first-pr/`, `/practice/simulator/`, `/mentor/`.
  - Re-ran `npm run check` (`45 files`, 0 errors/warnings/hints), `npm test` (`24/24`), and `npm run build` (`28 HTML files`, Vercel bundle ready).
- Real Chrome 159 (`agent-browser` session `devatlas-day2`):
  - Verified `/practice/simulator/` (`1. Production`, `2. CI/CD`, `3. Git`, `4. AI-Assisted`), solved `prod-500` -> `Scenarios solved: 1/4`, `Good engineering call!`
  - Verified `/progress/` persisted `Lessons completed: 0 of 20`, `Simulator scenarios: 1 of 4`, `Curriculum by module`
  - Verified `/explorer/` (`Open Issue 17 sample`)
  - Verified `360px` mobile viewport (`scrollW: 360, clientW: 360, overflow: false`) and zero uncaught errors
  - Visually inspected `simulator-desktop.png`

## Previous verification (2026-12-25 IST — Day 1)

- Live end-to-end Sarvam + GitHub route checks passed (`sarvam-105b` `5697ms`, `bulbul:v4-flash` `468ms`, `saaras:v4` `374ms`, `octocat/Hello-World` `1669ms`).
- Real Chrome 159 fixed `Attempt comparison` overwrite bug, duplicate `<h1>` on `/`, generic link labels, and button-row alignment.
- Clean orphan Git history pushed (`a919112`, `0f78a89`, `864c698`); old exposed key rotated by owner.
- First Vercel deployment live at `https://devatlas-three.vercel.app` (`17s`).
- Live hackathon rule noted on event page: **"Up to 5 posts count for points"**.

## Decisions and cuts

- Added all 14 remaining planned lessons (`6 → 20`) and the 4-scenario Engineering Simulator based on the owner's vision review.
- Kept **out of V1**: Supabase Auth/DB (localStorage keeps V1 fast & account-free), OSSIES (`docs/14-OSSIES.md`, V2 only), employability scoring claims (counts reflect local practice only), heavy onboarding wizard.
- Repo Explorer **Quick orientation** signals are strictly derived from visible root filenames (no inferred scripts or executed code).

## Owner actions

- [ ] Review & push Day 2 updates (`git push origin main`), then redeploy to Vercel (`vercel deploy --prod`) so `https://devatlas-three.vercel.app` serves all 20 lessons + Engineering Simulator.
- [ ] Add server-only Vercel env vars (`SARVAM_API_KEY`, etc.), enable Vercel WAF rate limiting for `/api/*`, set `AI_ENABLED=true`, and test signed-out HTTPS mic/chat/TTS.
- [ ] Post Day 2 progress update on X (`@SarvamAI @SarvamForDevs #SarvamYearEndHackathon`) and submit URL in **Add a social post**.
- [ ] Submit the `sarvam-105b` reasoning-token observation to **Product feedback (+10 pts)** if not already sent.
- [ ] Record 90-second demo and submit via the official final channel before **29 Dec 2026, 20:00 IST**.
