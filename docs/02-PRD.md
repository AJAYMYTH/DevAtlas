# Product requirements | DevAtlas V1

## Product promise

A student who knows basic programming can open an unfamiliar repository, find its contribution instructions, and write a useful first pull request (PR) description. They can ask questions in Kannada, Hindi or English and keep exact technical terms visible.

A beginner may know how to commit a change yet struggle to explain why the change belongs in a project or what evidence a reviewer needs. Measure success by the learner's second attempt. Use the same exercise for a consistent public demonstration.

## Users and journeys

- A diploma student chooses Kannada for explanations, reads an English Git lesson and checks the meaning of “base branch” by voice. The transcript is editable before the question is sent.
- An early contributor opens the sample issue, writes a weak summary, gets one specific hint, improves it and compares the attempts.
- A developer pastes a public repository, opens a cited README or contribution guide, and explains the next step. The site never writes to GitHub.
- A reviewer can start without signing in and see the complete core exercise even if microphone permission is denied.

## Release requirements

| ID | Priority | Acceptance condition |
|---|---|---|
| R1 Documentation | Core | Search and navigate six complete starter lessons. Each has an example, exercise, common mistake and next link. |
| R2 Mentor | Core | Ask a lesson-specific question. A concise explanation cites a real lesson, preserves commands verbatim and asks a useful follow-up. |
| R3 Practice | Core | Complete the PR exercise, see exactly which criteria passed and improve the same draft. The deterministic result survives AI failure. |
| R4 Voice | Core | Start and stop a short recording, edit the transcript, submit deliberately and listen to an optional spoken summary. Text remains usable. |
| R5 Context | Core | One end-to-end mentor request retrieves a real lesson over MCP. Show the source and a sanitized tool log in development. |
| R6 Repository | Target | Read public repository metadata and an actual guide excerpt. Clearly indicate missing evidence. Include a reliable built-in sample. |
| R7 Progress | Core | Save completed lesson IDs and best practice results on the device. Allow reset. Handle blocked storage gracefully. |
| R8 Release | Core | A fresh checkout builds with documented commands. Provide a demo URL or video, clear limitations and a README with setup. |
| R9 Breadth | Stretch | Expand to 20 lessons and additional scenarios only after the core flow works. |

The proposed six-lesson minimum is a delivery decision. Keep the original 20-lesson target as the editorial backlog. The learner-facing app must not advertise unfinished content.

## Local success measures

Our target is for a new learner to improve at least one missing criterion in under three minutes. Invite three classmates to try without coaching if available. Record voluntary, anonymous before/after counts and time with permission. Report the sample size, unsuccessful attempts and limitations. A self-run demo is a demonstration only. Never claim a measured impact without evidence.

## Scope boundary

English lesson bodies and three mentor languages in V1. No accounts, remote learner profiles, arbitrary code execution, PR submission, certification, payment, advertising or mandatory redirects. A passing exercise proves completion of that exercise only. [V2](14-OSSIES.md) owns OSSIES referrals.
