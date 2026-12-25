# Deployment and recovery runbook

## Local release candidate

Inspect npm scripts and lockfile in a clean checkout. Configure test fixtures without real secrets. Install the Chromium test browser if absent and allowed. Run each command in order, stopping to fix failures.

```bash
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
git status --short
git diff --check
git check-ignore .env
```

If the workspace lacks Git metadata, initialize a local repository only where intended. Review staged filenames and changes manually. Ensure private evidence and actual MCP config remain excluded. Add setup commands to README and choose a license with the owner before declaring reuse permissions.

## Vercel deployment

1. The owner reviews and publishes the public repository. Confirm the default branch and tested commit. GitHub visibility should be verified signed out. Record commit permalinks for the three provider adapters and MCP tests.
2. Import the project in Vercel with the app root containing package.json. Check the Astro framework setting, Node version, lockfile, Vercel adapter, build command and configured output. Use the adapter defaults unless the project requires a verified override.
3. Set server-only variables from the environment example through the hosting dashboard. Configure preview and production separately. Withhold secrets from untrusted forks. Keep live smoke checks off during builds. Enable AI only after usage safeguards are active. Redeploy after environment changes.
4. Verify a preview deployment before release. Visit the root, refresh a deep lesson route, test local progress and inspect all API error states. Check that the API endpoints are dynamic and do not return static HTML.
5. After owner approval promote the tested version. In a logged-out browser, use HTTPS to test microphone permissions, live short chat, voice and practice. Confirm the URL is accessible to judges and the recording opens without a permission request.
6. Keep the last known-good deployment and demo file. Share the exact link and revision in the owner's private submission draft.

## Troubleshooting and rollback

| Symptom | Check | Recovery |
|---|---|---|
| API returns HTML or 404 | File path, dynamic route flag and adapter | Fix and rebuild, then test a JSON POST |
| Provider rejects credential | Runtime secret scope and access | Correct privately, redeploy and run one short request |
| Audio unavailable | HTTPS, microphone permission, supported codec and speaker | Offer text, then retry on a supported browser |
| GitHub throttled | Provider status and remaining quota | Show the labeled example and retry later |
| Spending unexpectedly high | Request counts, enabled limits and repeated retries | Disable billed routes, redeploy, investigate and rotate compromised keys |
| Broken production revision | Compare tested and deployed revisions | Restore the prior known-good deployment, check variables and rerun the signed-out smoke test |

When deployment is blocked, prepare the public repo with reproducible setup and a genuine unlisted demo video. Check the actual final form for its requirements. A video does not guarantee acceptance if the organizer changes the form.
