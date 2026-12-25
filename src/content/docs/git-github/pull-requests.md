---
title: Write your first pull request
description: Give a reviewer enough information to understand and check a change.
---

A pull request asks maintainers to review a change before merging it. A reviewer needs to know which problem you solved and how to check the result.

## Why it matters

Even a one-line documentation fix can stall if the description only says "Fixed docs." A clear title, user impact, and honest verification note help maintainers review your work quickly and confidently.

## Read the change

A project tells new users to open a file called `examples/start.py`. The file tree shows only `examples/hello.py`. Read the proposed edit.

```diff
- Open examples/start.py to see a greeting.
+ Open examples/hello.py to see a greeting.
```

Only `README.md` changed. A title like "Fix application startup" would give reviewers the wrong impression.

## Explain it in three steps

1. Name the file you edited and the exact paths you changed (`examples/start.py` to `examples/hello.py`).
2. Explain what happened to a beginner following the old instructions.
3. State what you actually checked. Comparing a path with a file tree is a manual check. If you did not run the application, avoid claiming tests passed.

## Typical mistake

Writing "All tests pass" for a documentation-only change when you never ran any tests—or copying an unrelated title. Honest manual verification builds more trust than an invented CI pass.

## Try it

[Draft your first PR](/practice/first-pr/) and improve one missing detail using Issue 17. Notice how your second attempt changes after checking the diff and file tree.

## Further reading and next step

Further reading from [GitHub Docs on creating a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request).

Next lesson: [Respond to a reviewer requesting evidence](/git-github/reviews/).
