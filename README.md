# DevAtlas

Practice writing a credible first open-source pull request with multilingual guidance in Kannada, Hindi, or English.

> **Status note:** Built locally for the Sarvam Year-End Hackathon 2026 (proposed track: **Learn a New Skill**). Replace public demo links only after deployment and live verification are complete.

## Try it locally in two minutes

1. Open the home page and start **Your first pull request** (`/practice/first-pr/`).
2. Read Issue #17 (a fictional sample where `README.md` points to a missing file).
3. Try a weak draft (`"Fixed docs."`), inspect both the **diff** and **file tree**, and revise your draft and choices.
4. Compare Attempt 1 against your revised attempt. No external GitHub pull request is created.

## What is implemented

| Area | Status | Evidence / Entry point |
|---|---|---|
| 6 starter lessons + Pagefind search | Implemented & built | `src/content/docs/`, `scripts/build-index.mjs` |
| Flagship Issue #17 PR practice & comparison | Implemented & tested offline | `src/components/PracticeForm.tsx`, `src/lib/shared/practice.ts` |
| Device progress (`devatlas.progress.v1`) | Implemented & tested offline | `src/lib/shared/progress.ts`, `src/components/ProgressView.tsx` |
| Sarvam 105B mentor adapter (`POST /api/chat`) | Implemented & mocked (live check pending owner opt-in) | `src/lib/server/sarvam.ts`, `src/lib/server/mentor.ts` |
| Saaras v4 voice input (`POST /api/transcribe`) | Implemented & mocked (live mic test pending) | `src/components/VoiceRecorder.tsx`, `src/pages/api/transcribe.ts` |
| Bulbul v4-flash playback (`POST /api/speech`) | Implemented & mocked (live audio test pending) | `src/components/SpeechPlayer.tsx`, `src/pages/api/speech.ts` |
| In-process read-only MCP server & client | Implemented & verified with SDK v2 | `src/lib/server/mcp.ts`, `tests/unit/mcp-mentor.test.ts` |
| Public GitHub Repo Explorer (`POST /api/repository`) | Implemented & unit tested (sample built in) | `src/lib/server/github.ts`, `src/components/RepositoryView.tsx` |

*No OSSIES integration, accounts, payments, or GitHub write operations are included in V1.*

## Local setup

Prerequisites: **Node.js >= 22.23.4** (tested on `v22.23.4` and `npm 10.9.9`).

```bash
npm ci
cp -n .env.example .env.local
npm run dev
```

Without credentials (`AI_ENABLED=false`), all six starter lessons, search, the Issue #17 PR practice exercise, Attempt 1 vs. Attempt 2 comparison, on-device progress, and the bundled sample repository work fully offline.

To enable live Sarvam calls locally, configure `SARVAM_API_KEY` in the ignored `.env.local` file and set `AI_ENABLED=true`. Never commit API keys or prefix them with `PUBLIC_`.

## Verification commands

```bash
npm run check       # Rebuild index, validate 6 starter lessons, run astro check
npm test            # Run Vitest unit & real in-process MCP SDK v2 tests (offline)
npm run build       # Rebuild index, prerender static pages, bundle Vercel API routes + Pagefind
npx playwright install chromium
npm run test:e2e    # Run browser E2E suite against explicit local fixtures
```

Opt-in bounded live smoke test (spends a small number of Sarvam credits; logs only status/model/latency):

```bash
ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs
```

## Architecture and privacy

- Lesson pages are static pre-rendered Astro Starlight documents with Pagefind search.
- Four dynamic server routes (`/api/chat`, `/api/transcribe`, `/api/speech`, `/api/repository`) use `export const prerender = false` and enforce origin checks, JSON/media validation, body limits, per-process rate limits, and `Cache-Control: no-store`.
- Server modules (`src/lib/server/`) and secrets are excluded from client bundles.
- Mentor tool access runs through an in-process `@modelcontextprotocol/server` + `@modelcontextprotocol/client` v2 exchange with strict allowlisting (`get_lesson`, `search_docs`, `get_repository_info`).
- Browser storage keeps only completed lesson IDs, best structured check score (`0–3`), and timestamp under `devatlas.progress.v1`. No audio, transcripts, PR drafts, or emails are persisted.
- Test fixtures require `DEVATLAS_TEST_FIXTURE=true` and are strictly disabled when `NODE_ENV === "production"`.
- For public Vercel deployments, configure Vercel WAF rate limiting in addition to the app's in-process sliding window limiter.

## Hackathon

Built for the **Sarvam Year-End Hackathon 2026** (proposed track: **Learn a New Skill**).
