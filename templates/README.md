# DevAtlas

Practice writing a first open-source pull request with guidance in your preferred language.

> Release author — replace all brackets, verify every claim against the release revision and remove this note before publication.

[Open the demo](<LIVE-URL>) · [Watch the walkthrough](<VIDEO-URL>)

## Try it in two minutes

1. Open the pull request lesson and inspect the example issue.
2. Draft a title and explanation. Check your answers.
3. Ask for a hint. Compare the file tree and diff, then revise.
4. Inspect the changed criteria. No GitHub write is performed.

## Verified features

| Integration | What a user can try | Evidence |
|---|---|---|
| Sarvam 105B | [Verified lesson question] | [Source permalink] |
| Saaras | [Verified transcription mode and language] | [Source permalink] |
| Bulbul | [Verified playback language] | [Source permalink] |
| MCP | [Verified lookup and selection method] | [Test permalink] |

Remove any row that was not verified. List sample-only features explicitly.

## Local setup

Prerequisites — [tested Node and npm versions]. Clone [repository URL] and enter the project directory. Run the following from a clean checkout.

```bash
npm ci
cp -n .env.example .env
npm run dev
```

Configure SARVAM_API_KEY in the ignored .env file locally and set AI_ENABLED=true for provider calls. Never put a real key in a public issue or commit. [Describe exactly what works without credentials.] Open the development URL printed by Astro.

## Verification

```bash
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

[Document any required browser dependencies, environment settings, live test costs and current known failures.]

## Architecture and privacy

[Describe actual data paths, storage and controls. Mention what reaches Sarvam and GitHub, how reset works, and the limits of local scores.]

## Hackathon

Built for the Sarvam Year-End Hackathon 2026 under [confirmed track]. [List contributors and roles with consent.] [Include actual license and third-party credits when approved.]
