# Curriculum and practice specification

Write original lessons under `src/content/docs/<id>.md`. Use trusted, reviewed MDX only where interactivity is needed. Each row below gives a stable ID and the task that ends the lesson. Preserve these IDs when renaming page titles. The six starred lessons are the minimum set, in reading order.

| ID | Observable task |
|---|---|
| mindset/problem-solving ★ | Convert a vague bug report into expected behavior, observed behavior and a reproduction |
| developer-tools/terminal ★ | Locate a README and explain the working directory |
| git-github/branches ★ | Identify the change branch and intended base branch from a diagram |
| open-source/contributing ★ | Find the contribution policy and check an issue's scope |
| git-github/pull-requests ★ | Explain what changed, why, and how it was checked |
| git-github/reviews ★ | Respond to a reviewer requesting evidence, then revise the draft |
| mindset/debugging | Select the smallest example that reproduces an error |
| mindset/reading-docs | Find the version and requirements for a tool |
| developer-tools/linux | Identify path and permission problems without escalating privileges |
| developer-tools/editors | Set a breakpoint and inspect a variable |
| developer-tools/packages | Explain a lockfile and choose a reproducible install command |
| git-github/basics | Distinguish working tree, index and commit |
| open-source/discovery | Compare maintenance signals and look for contributor guidance |
| open-source/maintaining | Draft a README, contribution guide and release checklist for a tiny CLI |
| technology-stacks/architecture | Choose a static site or backend for a given requirement and justify the trade-off |
| engineering/testing | Write a regression test for a documented behavior |
| engineering/ci-cd | Locate the first failing step in a sample pipeline |
| engineering/deployment | Decide when to roll back a broken deployment |
| ai/coding-agents | Review a generated change and name one missing test |
| ai/mcp | Trace one request from model to a read-only tool and back |

Use the [example lesson](../examples/pull-requests.md) as the editorial reference. Include an objective, why it matters, example, typical mistake, exercise, source and next link. Check facts against GitHub Docs or the tool's own manual. Write one retrieval summary per lesson in a build-generated index derived from reviewed text. Never send raw executable MDX into a model.

## Flagship exercise • Issue 17 in a fictional sample project

[Practice fixture](../examples/first-pr.json) is the complete scenario. The README names a nonexistent example file. The bundled file tree and example diff establish the evidence. A learner can verify the change by comparing those two views. Do not claim a command ran.

**Two attempts**

1. The learner gives the draft a title and writes an explanation. Ask them to choose the old and new paths from the visible options, identify the impact and select a verification method. Each selection must be deliberate. Offer “I haven't checked yet”.
2. Check the structured answers locally against the fixture. A passing title and explanation require non-whitespace text. The score measures the three choices. It does not assess the accuracy of free prose. Display that distinction. Show the student's own prose to the mentor for optional comments only after consent.
3. Give the first missing hint in order. Retain original choices and draft in the current tab. Enable revision without revealing the exact correct option on the first attempt. A changed answer produces a new result. Pass at 3/3 with both text fields present. Repeat attempts remain possible.
4. Require “I compared the diff with the tree” for the verification point. Only let the learner choose it after opening both panels. This is a self-report. Avoid claiming an automated test ran.
5. End with the learner's copyable text, a comparison of skill checks, and a link to code review practice. Keep all actions local. No external PR is created.

**Example weak draft** — “Fixed docs.” The file and its impact are unclear. First hint: “Which filename changed in the example?”

**Example stronger draft** — “Update the README example to use examples/hello.py. The previous path pointed beginners to a missing file. I compared the updated path with the repository tree.” Show after the learner submits a revision or requests the full walkthrough.

## Two short follow-on scenarios

- **Reviewer asks for a test** — a documentation-only change has no automated test. Choose between inventing a CI pass, explaining the manual path check, or ignoring the request. Reward the manual check and invite a short reply.
- **Failed build** — the first error reports an absent dependency lockfile. Ask the learner to inspect the failing step and repository policy before changing code. Explain why blindly rerunning the workflow loses diagnostic evidence.

For the mentor, seed the glossary with issue, fork, branch, upstream, diff, commit, pull request, maintainer, review and CI. Keep commands and paths unchanged in all languages.
