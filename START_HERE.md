# DevAtlas | Antigravity build kit

**First milestone** — a student reads one lesson, asks a question in their own language, improves a pull request description and sees what changed. A working example is more valuable than a navigation menu full of unfinished lessons.

This is a specification and workflow kit. It contains no installed dependencies, credentials or finished app. DevAtlas is a working name. The proposed track is **Learn a New Skill**. Check [event eligibility and timing](docs/01-HACKATHON.md) immediately.

## Start on Fedora

1. Extract the archive into a new directory. Open the inner **DevAtlas** folder in Antigravity, the one with AGENTS.md and .agents at its root. Dolphin shows hidden folders with Ctrl+H. In an existing checkout, review and merge the files first. Preserve any existing agent instructions.
2. Start a fresh conversation. Run the following prompt. If custom slash commands do not appear, use the plain prompt underneath. No global skill installation is needed.
3. When ready for live testing, enter your key locally in the ignored environment file following [the setup guide](docs/05-TECHNICAL.md). Do not paste keys into the chat. You can build and test most of the app before adding a key.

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

## Document map

| Question | Source of truth |
|---|---|
| What controls agent behavior? | [Workspace rules](AGENTS.md) and [build record](STATUS.md) |
| How do scoring, registration and submission work? | [Hackathon guide](docs/01-HACKATHON.md) |
| Which users and features matter? | [PRD](docs/02-PRD.md) |
| Which pages and states should exist? | [Navigation and design](docs/03-UX.md) |
| What will users actually learn? | [Curriculum and practice](docs/04-CURRICULUM.md) |
| How is the software built? | [TRD and architecture](docs/05-TECHNICAL.md) |
| What data crosses each boundary? | [API and data contracts](docs/06-CONTRACTS.md) |
| How does voice tutoring work? | [Sarvam integration](docs/07-SARVAM.md) |
| How does the agent obtain trusted context? | [MCP and GitHub](docs/08-MCP.md) |
| What protects users and credits? | [Privacy and safety](docs/09-SAFETY.md) |
| Which tasks come first? | [Milestones and cuts](docs/10-BUILD.md) |
| What proves it works? | [Acceptance tests](docs/11-TESTS.md) |
| How do we launch and recover? | [Deployment](docs/12-DEPLOY.md) |
| What should judges see? | [Demo, strategy and submission](docs/13-DEMO.md) |
| How will OSSIES fit later? | [V2 boundary](docs/14-OSSIES.md) |
| What should be published? | [README draft](templates/README.md), [evidence log](templates/EVIDENCE.md), [submission draft](templates/SUBMISSION.md) |

The templates are drafts. Keep private identifiers and receipts outside the public repository.
