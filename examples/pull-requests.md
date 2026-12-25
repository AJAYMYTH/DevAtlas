---
title: Write your first pull request
description: Give a reviewer enough information to understand and check a change.
---

A pull request asks maintainers to review a change before merging it. A reviewer needs to know which problem you solved and how to check the result.

## Read the change

A project tells new users to open a file called `examples/start.py`. The file tree shows only `examples/hello.py`. Read the proposed edit.

```diff
- Open examples/start.py to see a greeting.
+ Open examples/hello.py to see a greeting.
```

Only the README changed. A title like “Fix application startup” would give reviewers the wrong impression.

## Explain it in three steps

1. Name the file you edited and the paths you changed.
2. Explain what happened to a beginner following the old instructions.
3. State what you actually checked. Comparing a path with a file tree is a manual check. If you did not run the application, avoid claiming it passed.

## Try it

[Draft your first PR](/practice/first-pr/) and improve one missing detail. Then [respond to a review](/git-github/reviews/).

Further reading from [GitHub Docs on creating a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request).
