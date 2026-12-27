# DevAtlas

An open-source, multilingual developer learning platform helping beginners move from writing code to shipping credible pull requests and engineering decisions.

**Live site:** [devatlas-three.vercel.app](https://devatlas-three.vercel.app) · **Repo:** [AJAYMYTH/DevAtlas](https://github.com/AJAYMYTH/DevAtlas)

> Built for the **Sarvam Year-End Hackathon 2026** (track: **Learn a New Skill**). Live AI calls are verified against Sarvam APIs locally; production keeps `AI_ENABLED=false` until Vercel WAF rate limits and server env vars are enabled by the owner.

## Try it in two minutes

1. Open [First PR Practice](https://devatlas-three.vercel.app/practice/first-pr/) and read fictional **Issue #17**.
2. Try the weak draft (`"Fixed docs."`), inspect both the **diff** and **file tree**, and revise your draft and checks.
3. Compare **Attempt 1 (`0/3`)** against your revised attempt (`3/3`). No external GitHub PR is created.
4. Explore the [Engineering Simulator](https://devatlas-three.vercel.app/practice/simulator/) for 4 realistic decisions (`500` API errors, failed CI/CD lockfile, `merge` vs `rebase`, AI-generated code review).
5. For AI mentoring in **Kannada, Hindi, or English**, follow the [local setup](#local-setup) below to enable Sarvam calls, then open `/mentor/` or a lesson drawer. The hosted demo currently keeps live AI disabled; lessons, PR practice, and the simulator do not require a Sarvam API key.

## Verified features

| Area | Status | Evidence / Entry point |
|---|---|---|
| **20 complete lessons across 6 modules** + Pagefind search | Built & indexed (`28 HTML files`) | `src/content/docs/`, `scripts/build-index.mjs` |
| **Issue #17 PR practice** + Attempt 1 vs. 2 comparison | Verified in Chrome 159 & unit tests | `src/components/PracticeForm.tsx`, `src/lib/shared/practice.ts` |
| **Engineering Simulator** (4 interactive scenarios) | Verified in Chrome 159 & unit tests | `src/components/SimulatorLab.tsx`, `src/lib/shared/simulator.ts` |
| **Sarvam 105B mentor** (`POST /api/chat` + MCP `get_lesson`) | **Live pass** (`kn-IN`, HTTP `200`, `5697ms`) | `src/lib/server/sarvam.ts`, `src/lib/server/mentor.ts` |
| **Saaras v4 voice input** (`POST /api/transcribe`, `codemix`) | **Live pass** (`kn-IN`, HTTP `200`, `374ms`, preserved `Git` & `branch`) | `src/components/VoiceRecorder.tsx`, `src/pages/api/transcribe.ts` |
| **Bulbul v4-flash playback** (`POST /api/speech`, `mp3`) | **Live pass** (`kn-IN`, HTTP `200`, `468ms`) | `src/components/SpeechPlayer.tsx`, `src/pages/api/speech.ts` |
| **In-process read-only MCP server** (`@modelcontextprotocol/*` v2) | Verified (`get_lesson`, `search_docs`, `get_repository_info`) | `src/lib/server/mcp.ts`, `tests/unit/mcp-mentor.test.ts` |
| **Public GitHub Repo Explorer** + root orientation signals | **Live pass** (`octocat/Hello-World`, HTTP `200`, `1669ms`) | `src/lib/server/github.ts`, `src/components/RepositoryView.tsx` |
| **On-device progress** (`devatlas.progress.v1`) | Verified across 20 lessons, 4 sims, PR exercise | `src/lib/shared/progress.ts`, `src/components/ProgressView.tsx` |

*Intentionally kept out of V1: user accounts, databases, payments, ads, and OSSIES integration (V2 boundary in `docs/14-OSSIES.md`).*

## Curriculum (20 complete lessons)

1. **Developer Mindset:** `problem-solving`, `debugging`, `reading-docs`
2. **Developer Tools:** `terminal`, `linux`, `editors`, `packages`
3. **Git & GitHub:** `basics`, `branches`, `pull-requests`, `reviews`
4. **Open Source:** `discovery`, `contributing`, `maintaining`
5. **Stacks & Engineering:** `architecture`, `testing`, `ci-cd`, `deployment`
6. **AI & MCP Engineering:** `coding-agents`, `mcp`

## Local setup

Prerequisites: **Node.js >= 22.23.4** (tested on `v22.23.4` and `npm 10.9.9`).

```bash
npm ci
cp -n .env.example .env.local
npm run dev
```

Without credentials (`AI_ENABLED=false`), all 20 lessons, search, Issue #17 PR practice, the 4-scenario Engineering Simulator, on-device progress, and the bundled sample repository work completely offline.

To enable live Sarvam calls locally, configure `SARVAM_API_KEY` in the ignored `.env.local` file and set `AI_ENABLED=true`. Never commit API keys or prefix them with `PUBLIC_`.

## Verification commands

```bash
npm run check         # Rebuild index, validate all 20 lessons, run astro check (0 errors)
npm test              # Run Vitest unit, MCP v2, integrity & API safety tests (29/29 passed)
npm run build         # Rebuild index, prerender 28 HTML pages, Pagefind + Vercel bundle
npm run verify:build  # Crawl dist/client: 1,302 links, single <h1>, no placeholders, no leaks
```

Opt-in bounded live smoke test (spends minimal Sarvam credits; logs status/model/language/latency only):

```bash
ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs
ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs --all-langs --repo
```

## Architecture and privacy

- Static pre-rendered Astro Starlight lessons + small React islands + Pagefind search.
- Four dynamic server routes (`/api/chat`, `/api/transcribe`, `/api/speech`, `/api/repository`) use `export const prerender = false`, origin validation, strict Zod validation, body caps, per-process rate limits, and `Cache-Control: no-store`.
- Server modules (`src/lib/server/`) and secrets are excluded from client bundles.
- Mentor tool access runs through an in-process MCP v2 client/server exchange with strict read-only allowlisting (`get_lesson`, `search_docs`, `get_repository_info`).
- Browser storage persists only completed lesson IDs, solved simulator IDs, best PR check score (`0–3`), and timestamp under `devatlas.progress.v1`. No audio, transcripts, drafts, or emails are persisted.
- Test fixtures require `DEVATLAS_TEST_FIXTURE=true` and are strictly disabled when `NODE_ENV === "production"`.
- Progress counts reflect local practice completion only—not employability or external contribution status.

## Hackathon

Built for the **Sarvam Year-End Hackathon 2026** under **Learn a New Skill**.
