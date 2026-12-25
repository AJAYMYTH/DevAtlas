# V1 API and data contracts

These are proposed DevAtlas contracts. Provider-specific adapters transform them to Sarvam and GitHub formats. Use strict server validation, bounded bodies and JSON replies with Cache-Control set to no-store. Reject unsupported methods with 405. Never accept arbitrary conversation roles, executable markup, server URLs or model names from the browser.

## POST /api/chat

```json
{"message":"Why should I explain my checks?","language":"kn-IN","lessonId":"git-github/pull-requests","mode":"hint"}
```

```json
{"answer":"ನೀವು ಏನು ಪರಿಶೀಲಿಸಿದ್ದೀರಿ ಎಂದು ತಿಳಿಸಿದರೆ reviewer ಗೆ ಬದಲಾವಣೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಸಹಾಯವಾಗುತ್ತದೆ.","followUp":"ನೀವು ಯಾವ ಎರಡು paths ಹೋಲಿಸಿದ್ದೀರಿ?","sources":[{"label":"Write your first pull request","href":"/git-github/pull-requests/"}],"toolsUsed":["get_lesson"]}
```

Sample output illustrates shape only. message is trimmed, 1–2,000 characters. language is en-IN, kn-IN or hi-IN. mode is explain, hint or review. Require a published lessonId. Optional repo is a normalized public owner/repo explicitly selected by the learner. Optional review input contains title up to 120 characters and body up to 1,200 characters. Treat both as untrusted text. Explicitly opt in before sending a draft. V1 is single-turn, always resending the current lesson ID. Do not silently assume a chat history. Server constructs sources and toolsUsed. Display only safe text.

## POST /api/transcribe

Send multipart/form-data with exactly one file and optional language. Max 3 MiB and 25 seconds in the application. Prefer WebM/Opus when available and test MP4 on compatible browsers. Enforce byte limits while reading and validate the container and duration using an appropriate parser. Reject unknown containers, empty audio, over-limit clips and ambiguous multi-file requests. Never trust a filename. Success returns a transcript the learner can correct before sending.

```json
{"transcript":"Pull request ಅಂದರೆ ಏನು?"}
```

## POST /api/speech

```json
{"text":"A pull request asks someone to review a change.","language":"en-IN"}
```

Send user-requested mentor prose, 1–500 characters without code fences or URLs. Use a sentence boundary. Return a short MP3 only. Stop if provider data exceeds response budget. Let the browser build a Blob from decoded audio and revoke its object URL when replaced or unmounted.

```json
{"mime":"audio/mpeg","audioBase64":"<illustrative base64 omitted>"}
```

## POST /api/repository

```json
{"repo":"octocat/Hello-World"}
```

Normalize and validate a public owner/repo pair as in [MCP](08-MCP.md). Return owner, name, defaultBranch, description or null, rootNames, sources, warnings and fetchedAt in UTC. Each source contains path, href and bounded plain-text excerpt. A missing contribution guide should produce a warning and partial result. Example below is fictional and separate from live responses.

```json
{"owner":"sample","name":"greeting","defaultBranch":"main","description":null,"rootNames":["README.md"],"sources":[{"path":"README.md","href":"https://github.com/sample/greeting/blob/main/README.md","excerpt":"Open the example."}],"warnings":["No root contribution guide found."],"fetchedAt":"2026-12-25T06:00:00Z"}
```

## Consistent failures

```json
{"error":{"code":"QUOTA","message":"Please retry later.","retryable":true},"requestId":"local-request-id"}
```

| HTTP | Code | Recovery |
|---|---|---|
| 400 / 415 | INVALID_INPUT / UNSUPPORTED_MEDIA | Point at field or recording format |
| 403 | ORIGIN_DENIED | Reject unintended browser origin |
| 404 | NOT_FOUND | Offer lesson list or sample repository |
| 413 | TOO_LARGE | Shorten message or recording |
| 429 | QUOTA | Return safe retry interval where known |
| 502 / 504 | BAD_PROVIDER_REPLY / TIMEOUT | Offer manual retry and preserve text |
| 503 | UNAVAILABLE | Provider disabled, configuration missing or inaccessible. Keep local functions usable. |

## Device state

Key `devatlas.progress.v1` holds a versioned object. Store unique published lesson IDs, best local count and timestamp. Opening a lesson does not mark it done. Mark it by an explicit learner action. The exercise is separate. On update, max the best count for the current exercise revision and preserve unrelated lessons.

```json
{"version":1,"completed":["git-github/branches"],"practice":{"first-pr":{"revision":1,"best":2,"passed":false}},"updatedAt":"2026-12-25T06:00:00Z"}
```

Validate on load, ignore malformed values, handle unavailable storage and remove only this app's key on reset. No audio, transcripts, drafts, email, student identifiers or raw repository text in persistent browser storage.
