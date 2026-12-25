---
title: Find the contribution policy and check issue scope
description: Read README.md and CONTRIBUTING.md before editing so your change matches project rules.
---

Every open-source repository sets its own rules for contributors. Before writing a fix, check the project's `CONTRIBUTING.md` (or the contributing section of `README.md`) and confirm what the issue actually asks for.

## Why it matters

Maintainers spend limited volunteer time reviewing pull requests. Following the repository's documented rules—branch naming, testing expectations, and issue scope—shows respect for that time and makes your contribution easier to accept.

## Example

In our sample greeting repository, the root contains:

- `README.md`
- `CONTRIBUTING.md`
- `examples/hello.py`

`CONTRIBUTING.md` states:

> Explain the user impact and say what you checked. Keep each change focused.

And Issue 17 states:

> The getting-started example points to a missing file.

Together, those two sources define the scope: update the broken example path in `README.md`, explain why the broken path hurt beginners, and state how you checked the new path.

## Typical mistake

Assuming a repository has no rules just because you cannot see `CONTRIBUTING.md` in the root folder. Contribution notes often live inside `README.md`, `.github/CONTRIBUTING.md`, or a `docs/` directory. State clearly if you only checked the root files.

## Exercise

Inspect the sample repository in the [Repo Explorer](/explorer/) or check a public repository you know. Write down:

1. Where the project keeps its contribution guidance (or note that none was found at root).
2. One requirement from that guide that affects how you write your pull request.

## Further reading and next step

See [GitHub Docs on setting guidelines for repository contributors](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors).

Next lesson: [Write your first pull request](/git-github/pull-requests/).
