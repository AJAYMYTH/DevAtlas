# Build record

Updated 25 December 2026 IST. Local V1 implementation complete across M0–M4, verified offline, in real Chrome 159 via `agent-browser`, **and live-tested on Sarvam `sarvam-105b` + `bulbul:v4-flash`**. Saaras live mic test, public push (after key rotation), Vercel deployment, and final submission remain.

| Milestone | State | Evidence or blocker | Next action |
|---|---|---|---|
| M0 Environment | Local pass | Node `v22.23.4`, npm `10.9.9`, `astro@7.5.3`, `@astrojs/starlight@0.43.4`, `@astrojs/react@7.1.11`, `@astrojs/vercel@12.0.3`, `@modelcontextprotocol/*@2.6.0`, `zod@4.6.7`. `.gitignore` & `.env.example` created. `npm run check` passed (0 errors, 0 warnings, 0 hints). | Optional: initialize Git locally if ready to publish. |
| M1 Lesson and mentor | Live pass (smoke) | `git-github/pull-requests` lesson, `MentorPanel`, `MentorDrawer`, `sarvam-105b` adapter, and `POST /api/chat` verified offline, in real Chrome 159, and live (`sarvam-105b` HTTP 200, `finish_reason: stop`, `contentLen: 793`, `reasoning_tokens: 502` with `max_tokens: 800`; raised default to `1200`). | Exercise full `/api/chat` UI turn with live key enabled. |
| M2 Practice | Local pass | All 6 starred lessons written & validated into `src/generated/lessons.json`. Flagship Issue #17 `PracticeForm`, deterministic rubric, Attempt 1 vs Attempt 2 comparison, `devatlas.progress.v1` persistence & reset dialog implemented. Vitest `practice-progress.test.ts` (7/7 passed). | Run Playwright E2E once Chromium download succeeds. |
| M3 Voice | Partial live pass | `VoiceRecorder` (`saaras:v4`) verified with offline fixtures; `SpeechPlayer` (`bulbul:v4-flash`, `kn-IN`, `simran_en_customer`, `mp3`) **live pass** (`HTTP 200`, `audios[0]` len `39012` base64 chars). Real browser mic capture test for `saaras:v4` still pending. | Record one real Kannada+English question via mic in browser with live key. |
| M4 MCP and repository | Local pass | Real in-process MCP SDK v2 (`createMcpHandler` + `StreamableHTTPClientTransport` custom fetch) exposing `get_lesson`, `search_docs`, `get_repository_info`. `tests/unit/mcp-mentor.test.ts` (4/4 passed) and `tests/unit/repo-github.test.ts` (5/5 passed). `/explorer/` sample verified HTTP 200. Live public GitHub fetch pending manual check. | Test one real public GitHub repo online. |
| M5 Release | In progress | Offline checks passed (`check`, `test` 23/23, `build`, static bundle isolation) and real-browser verification passed in Chrome 159 via `agent-browser` (fixed `Attempt comparison` overwrite bug, duplicate `<h1>`, generic link labels, and button-row alignment). Remaining: live Sarvam checks, deployment, demo video, and submission. | Run bounded live smoke test (`ALLOW_LIVE_SMOKE=true`), deploy preview on Vercel, record demo. |

## Verification log (2026-12-25 IST)

- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run check` — **exit 0** (6/6 starter lessons valid; 40 files, 0 errors, 0 warnings, 0 hints)
- `npm test` — **exit 0** (4 files, 23/23 tests passed: `practice-progress`, `repo-github`, `audio-sarvam`, `mcp-mentor`)
- `ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/xdg-config npm run build` — **exit 0** (13 static routes prerendered, Pagefind index built in 65ms, Vercel `entry.mjs` bundled)
- Static bundle check (`.vercel/output/static`) — **CLEAN** (no `SARVAM_API_KEY`, `api.sarvam.ai`, `api-subscription-key`, or `@modelcontextprotocol` references)
- Local HTTP smoke check (12 HTML pages + 8 API cases) — **exit 0** (all 12 pages `200`, `POST /api/chat` `200` fixture + `mcp-deterministic`, `GET /api/chat` `405`, `POST /api/speech` `200`/`400`, `POST /api/transcribe` `200`/`415`, `POST /api/repository` `400` foreign host, `POST /api/chat` `403` cross-origin)
- `agent-browser` 0.45.1 + Chrome 159.0.8154.112 real-browser verification (isolated session `devatlas-12a9054ac0a2`):
  - Verified `/` (single `<h1>`, 6 distinct `"Read lesson: ..."` links)
  - Verified `/practice/first-pr/` (option C disabled until both diff & tree opened; weak sample `0/3` -> revise -> `3/3` -> **Attempt comparison** displays `Attempt 1 (0/3)` vs `Current attempt (3/3)`)
  - Verified `/progress/` (`localStorage` persisted `3/3` across navigation)
  - Verified `/explorer/` (`Open Issue 17 sample` renders `sample/greeting` + `Bundled sample fixture`)
  - Verified `/git-github/pull-requests/` (`Mark lesson complete`, native `<dialog>` `MentorDrawer` Kannada question -> `Simulated local fixture` + `Listen` + source link, `Escape` returns focus to trigger, zero uncaught page errors)
  - Verified `360px` mobile viewport (`overflow: false` on `/`, `/practice/first-pr/`, `/git-github/pull-requests/`, `/explorer/`, `/progress/`, `/mentor/`)
  - Visually inspected desktop screenshot before and after `.da-row` CSS fix (razor-aligned buttons)
- Live Sarvam smoke checks (2026-12-25 IST, keys & payloads redacted):
  - `sarvam-105b` with `max_tokens: 256` -> HTTP 200, empty `content` (`ok: false`) because reasoning tokens exhausted budget
  - `sarvam-105b` with `max_tokens: 800` -> HTTP 200, `finish_reason: "stop"`, `contentLen: 793`, `reasoning_tokens: 502`, `total_tokens: 694`
  - `bulbul:v4-flash` (`kn-IN`, `simran_en_customer`, `mp3`) -> HTTP 200, `audioCount: 1`, `firstAudioLen: 39012` base64 chars
- Updated live hackathon rule observed on `sarvam.ai/year-end-hackathon#update`: **"Up to 5 posts count for points"** (supersedes earlier planning estimate of 2).
- **Security action:** `.env.local` was previously tracked in commit `416fe51` (pushed to `origin/main`). Untracked locally via `git rm --cached .env.local`; owner must rotate the old key in Indus and scrub/recreate history before leaving the repo public.
- Re-ran `npm run check`, `npm test` (23/23), `npm run build` — **all exit 0** after fixes
- `npx playwright install chromium` — **exit 1** (`cdn.playwright.dev` `ECONNRESET` / `ENOTFOUND`) — superseded for local visual/E2E verification by `agent-browser` + Chrome 159

## Decisions and cuts

- Used direct minimal Starlight + React + Vercel setup instead of `create-astro --template starlight` after GitHub tarball endpoint returned `504 Gateway Timeout`.
- Kept `AI_ENABLED=false` by default and disabled `DEVATLAS_TEST_FIXTURE` whenever `NODE_ENV === "production"`.
- Added explicit raw-URL port check in `normalizeGitHubRepo` so `:443` is rejected even though WHATWG `URL` strips default ports.
- Kept OSSIES completely out of V1 (`docs/14-OSSIES.md`).
- Noted `npm audit --omit=dev` flags moderate transitive advisories via `astro` (suggested fix was a breaking downgrade to Starlight 0.37.7, intentionally not applied).

## Owner actions

- [ ] Confirm registered email appears on the leaderboard and review Discord rules.
- [ ] Retry `npx playwright install chromium && npm run test:e2e` on a stable connection.
- [ ] Authorize and run `ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs`, then test live Kannada/Hindi/English chat, mic (`saaras:v4`), and playback (`bulbul:v4-flash`).
- [ ] Verify Indus credit balance and configure Vercel WAF rate limiting before enabling `AI_ENABLED=true` publicly.
- [ ] Review public files, initialize/push Git repository (keeping `.env.local` ignored), deploy to Vercel, record 90s demo, and submit via the official final channel before 29 Dec 2026 20:00 IST.
