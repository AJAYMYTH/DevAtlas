# DevAtlas | Antigravity quickstart and hackathon guide

This companion covers setup, scoring and the demo. The ZIP contains the full build specifications, skills, samples and templates.

## Start on Fedora

1. Extract the archive into a new directory. Open the inner **DevAtlas** folder in Antigravity, the one with AGENTS.md and .agents at its root. Dolphin shows hidden folders with Ctrl+H. In an existing checkout, review and merge the files first. Preserve any existing agent instructions.
2. Start a fresh conversation. Run the following prompt. If custom slash commands do not appear, use the plain prompt underneath. No global skill installation is needed.
3. When ready for live testing, enter your key locally in the ignored environment file following docs/05-TECHNICAL.md. Do not paste keys into the chat. You can build and test most of the app before adding a key.

### Start or resume

```text
/devatlas-build Build DevAtlas V1 from the workspace specifications. Read AGENTS.md, START_HERE.md, docs/01-HACKATHON.md and STATUS.md first. Inspect existing files. Give a short plan, then implement the earliest unfinished milestone and continue through all achievable V1 milestones. Run the tests and update STATUS.md after each. Keep OSSIES for V2. If credentials are missing, continue with clearly labeled local fixtures and list the remaining live checks. Leave me a working local preview, exact commands, test evidence and a release checklist. Do not publish, submit, buy credits or send messages on my behalf.
```

**Plain prompt fallback**

```text
Read AGENTS.md and .agents/skills/devatlas-build/SKILL.md in this workspace. Follow the build skill now, through all feasible V1 milestones. Preserve existing work, test each change and record evidence. Leave external publishing and submission to me.
```

### Review and release

| When | Command | Expected result |
|---|---|---|
| After a change | /devatlas-check | Reproduce failures, fix local regressions, record test results and skipped live checks |
| Before submission | /devatlas-ship | Prepare truthful README, demo outline and submission draft. List outstanding owner actions |
| After interruption | /devatlas-build | Compare STATUS.md against actual files and resume the earliest incomplete milestone |

If a command is missing, tell the agent to read the corresponding file under `.agents/skills/<command>/SKILL.md` without the slash. Review the [Google skills guide](https://antigravity.google/docs/skills/?tab=ide) and [command guide](https://antigravity.google/docs/slash-commands/) for your installed version.



---

# Sarvam Year-End Hackathon | participation and scoring

Rules snapshot checked 25 December 2026, India Standard Time. Recheck the [event page](https://www.sarvam.ai/year-end-hackathon), [official FAQ](https://www.sarvam.ai/year-end-hackathon/faq) and pinned organizer announcements before release. Follow new organizer instructions where they supersede this snapshot.

## Eligibility and schedule

- The online sprint runs from 25 December at 00:00 until 30 December 2026 at 00:00 IST. The last working day is **29 December**. Our internal target is **20:00 IST on the 29th** to leave time for upload or form issues.
- Registration has closed. Every participant must already be registered through Luma. Confirm privately using the registered email on the leaderboard. Indus access alone does not establish event registration. If missing, contact the organizers in Discord via the FAQ. Continue building while eligibility is clarified.
- Work solo or with up to four people total. Keep a consistent team name across updates. Confirm final roster and role details when the form arrives.
- The FAQ lists nine tracks, including Open Initiative and Beta Testers. Choose one at submission. Each track has one winner. A team can win one track. Our recommendation is **Learn a New Skill** because learners practice and improve a specific engineering skill.
- Use at least one Sarvam AI product. The FAQ lists 1,000 hackathon credits. Actual available balance and usage must be checked in [Indus](https://indus.sarvam.ai/). Do not infer a cash value, point total or guaranteed number of calls from credits.

## How scoring works

**Confirmed current weighting** — leaderboard 10%, judges' review 90%. The public FAQ gives no further breakdown of the judges' review. The full live category cards could not be independently rendered during preparation. The figures below combine the organizer's earlier published points chart with the updated feedback rule on the live event page. Treat the four earlier rows as planning estimates until the owner checks the current cards. Record any change in STATUS.md.

| Category | Published planning value | How the owner can demonstrate it |
|---|---:|---|
| Progress | 25 | Earlier stages were 5 for an initial public API implementation, 15 for a functioning core demo, 25 for a final entry with setup instructions and a usable URL or video. Use the highest applicable stage only. |
| Product use | 30 | Earlier chart gave 10 per distinct product up to three. Show code and actual behavior for 105B, Saaras and Bulbul. A development MCP config alone cannot demonstrate a live integration. |
| Commit days | 15 | Earlier chart gave 3 per distinct build day, up to five. Push genuine changes to the public project daily. Avoid backdating or empty activity. |
| Social sharing | 20 | Earlier chart gave 10 per approved post up to two. Submit each URL separately. |
| Product feedback | 10 | Live form advertises 10 once for useful, detailed feedback. Use an actual observation with steps and expected behavior. The older community-points mechanism is superseded. |

Under these assumptions, the planning ceiling is 100 leaderboard points. A working demo at the middle stage with three products, three days of commits, one approved post and no feedback would total 15 + 30 + 9 + 10 = 64. This example predicts neither an approved score nor a final ranking. Never invent a judge rubric or imply a guaranteed win.

## Actions that secure credit

1. Publish a reviewed public GitHub repository with working API code. Use **Send update** on the event page with the registered email, repo URL, team name if applicable and actual products used. Update again when the core demo works. Do not send a key or raw logs.
2. The organizers estimate about three hours to review updates, with no reviews from midnight to 08:00 IST. Send progress early. Approval can lag behind the build.
3. For public updates include @SarvamAI, @SarvamForDevs and #SarvamYearEndHackathon. Add each public link using the event page's social-post form. Draft posts from measured progress. Keep personal information out of screen recordings.
4. For a genuine product issue use the current feedback form linked from the site. Share the model, input language, sanitized reproduction, expected and actual behavior, and impact. Never fabricate a bug for credit.
5. Monitor Discord for the separate final submission announcement. Check #rules and ask in #community-corner if needed. The FAQ says details will be shared before the end. Prepare templates/SUBMISSION.md now, then adapt it to the actual form.
6. Submit through the official final channel, verify receipt privately and retain a copy. A leaderboard update alone leaves the final submission incomplete. Winners are announced after the event by Discord and email.

## Division of responsibility

The coding agent prepares source, tests, setup instructions, a demonstration plan and sanitized evidence. The owner confirms registration, reviews changes, controls accounts, publishes links, checks the live rules and submits. Organizer approval is the only authority on awarded points.

---

# A competitive submission | show one learner improving

This is a recommended demonstration strategy. Sarvam has not published a detailed judging rubric in the FAQ reviewed for this kit. No outcome is guaranteed. Prioritize a clear learner benefit, reliable behavior, relevant use of Sarvam, and evidence anyone can reproduce.

## What to make memorable

A student may understand a code change yet struggle to explain it to a maintainer. Show a Kannada question with English Git terms, then show how the student's second PR description improves. The reviewer should be able to repeat the same task from the homepage in a fresh browser. Show the proof before discussing architecture.

## Suggested 90-second walkthrough

Adjust to the final form's duration and file requirements. Record only real functionality and remove unverified claims.

| Time | Screen | Narration cue |
|---|---|---|
| 0–10s | Show the fictional issue and “Fixed docs” | “Would you know what this contributor changed or how they verified it?” |
| 10–22s | Show the two-line diff and the first checklist result | “Our student can spot the mistake. The hard part is telling a reviewer why the change matters.” |
| 22–38s | Ask a short question in Kannada. Show the editable Saaras transcript. | “I can ask in Kannada and correct a technical term before I send it.” |
| 38–53s | Show the lesson source, mentor hint and short Bulbul audio | “The tutor uses the lesson to ask what I actually checked.” Let the audio play without narration. |
| 53–70s | Compare the tree and diff, revise the title, body and choices | Show the actual before and after. Explain that the three checks score structured answers. |
| 70–82s | Show the MCP-backed source or a verified public repository | “Here is where I can check the project’s own instructions.” Clearly label any sample. |
| 82–90s | Show the revised text and public entry point | “Try the same review yourself. No account is needed.” |

## Rehearsal and evidence

- Record legible large text, clear audio and captions. Explain any cuts or accelerated waits. Avoid a long introduction and keep the demonstration visible while speaking.
- If live access works, show one real exchange. If a previously recorded demonstration is used, label it. Never present fixtures as live product calls.
- Keep an annotated screenshot or short clip showing each actual integration. Link to the relevant source files in the public README. Include logs only if scrubbed.
- If classmates consent, ask them to complete the exercise without help. Record the number who finished, initial and final checks, time and points of confusion. Report small samples honestly. Use one observation to improve the UI before recording.
- Use a private window on a second device. Ask a reviewer to find Start, locate the cited lesson and explain how the checklist works. If they cannot, fix that path before adding extra features.

## Likely questions to rehearse

**What can learners do at the end?** Show the student's draft, the exact change and a truthful verification step.

**Why Sarvam?** Explain what happened to the learner's spoken question, how the response used the source, and how the answer became playable. State the actual languages tested.

**Why MCP?** Show the read-only tool list and a real lesson result. Explain whether the app selected the tool deterministically or the model chose it.

**How do you know the student learned?** Show a changed criterion and explain that this measures one exercise. Broader industry readiness still requires further experience.

**What failed?** Describe one actual limitation, the fallback and the next experiment. Keep OSSIES as a future opt-in idea if asked.

## Final checklist

- [ ] Read the latest official announcement and check the selected track and team roster.
- [ ] Public repo and README match the tested revision. No placeholders or secrets.
- [ ] Working app or acceptable video link tested outside the owner's account.
- [ ] Supply all actual form fields, including attribution and AI-use disclosures if requested.
- [ ] Record progress updates and add relevant post links separately.
- [ ] Submit the official final form early, save receipt privately and inspect the submitted links.
