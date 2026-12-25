# Acceptance and verification

Run offline by default. Mark each check pass, fail, blocked or unrun in a local copy of the evidence log with date, environment, revision and result. “Implemented” is insufficient evidence. A failing core test requires a fix or an explicit release limitation.

| Test | Requirement | Procedure and pass condition |
|---|---|---|
| T01 | R1 | Build the site, crawl local lesson links, confirm unique IDs, six complete lessons and no placeholder pages. Search “pull request” in the built site. |
| T02 | R2 | With a stubbed provider ask about a branch from the PR page. Verify the lesson ID, approved source href and original command text. Reject unknown lesson IDs. |
| T03 | R3 | Choose a, b, a for the sample checks. Expect 0/3. Open both panels, add a meaningful title and body, select b, a, c. Expect 3/3, comparison and completion. |
| T04 | R3 | Select correct answers without viewing the diff or tree. Verification point stays blocked. Whitespace-only prose never completes the exercise. An AI answer cannot change the score. |
| T05 | R4 | Deny microphone, then allow it in a separate run. Verify keyboard input, stop, cancel, auto-stop and no ongoing recording. An edited transcript alone reaches chat. |
| T06 | R4 | Request playback twice. Confirm one synthesis call for the unchanged response, working stop and cleanup when navigating away. Test malformed audio. |
| T07 | R5 | Use the actual MCP SDK in process. Initialize, list allowed tools, fetch one known lesson, validate its title, test unknown ID and close both sides. |
| T08 | R5 | Stub the model returning a valid tool call. Verify exact matching tool_call_id and a second bounded request. Unknown tools, bad JSON and changed repo targets fail closed. |
| T09 | R6 | Test real-looking fixture data, missing README, omitted guide, 404, 429, foreign host and untrusted instructions in README. No unexpected requests or fabricated guidance. |
| T10 | R7 | Complete twice, reload, retry with a lower count and reset. Verify no duplicates, best score retained, unrelated storage untouched and usable fallback for corrupted storage. |
| T11 | R8 | Test missing key, invalid provider reply, invalid content type, oversized upload, quota and timeout. UI must preserve work, return a safe message and keep local practice usable. |
| T12 | R8 | Using keyboard only at 360, 768 and 1440px, open mentor, close it, check focus and inspect scripts in light and dark themes. No clipped Kannada or Hindi. |
| T13 | R8 | Confirm no private config or provider keys in tracked files, generated client assets, browser requests, public logs or video. Confirm production fixtures disabled. |
| T14 | R8 | Clean checkout with lockfile, then npm ci, npm run check, npm test, npm run build and npm run test:e2e. Verify a signed-out production session reaches the core exercise. |
| T15 | R9 | Run content validation on all published lessons. Count only complete pages and update README with actual coverage. |

## Live tests requiring provider access

1. Type an English question. Check the answer against the actual lesson and test a missing fact. No unsupported assertion should be presented as evidence.
2. Say “Pull request ಕಳುಹಿಸುವ ಮೊದಲು ಏನು ಪರಿಶೀಲಿಸಬೇಕು?” Confirm the transcript preserves the technical term. Correct it if needed. Submit in Kannada and play the answer. Verify meaning with a fluent speaker when possible.
3. Try “Git में branch क्यों बनाते हैं?” in Hindi and repeat in English. Record model IDs, language, latency and pass or failure, without storing the recording by default.
4. Select a known accessible public repository. Compare output links against real files in a signed-out session. Remove live claims when only fixtures worked.
5. Test with production limits enabled and a fresh browser session. Use deliberate low-volume calls. Simulate throttling in tests instead of spending the account balance.

## Decision

Block a public AI launch for exposed secrets, unrestricted billing, unsafe actions, loss of user work or unusable core exercise. Disable the affected feature or revert, then retest. A live deployment, an approved leaderboard update and an accepted final entry are three separate outcomes.
