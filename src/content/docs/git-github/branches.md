---
title: Identify your change branch and base branch
description: Read a simple branch diagram so your pull request targets the right base branch.
---

A branch keeps your work separate while a project continues moving forward. Every pull request compares two branches: your **change branch** (where your commits live) and the **base branch** (where the maintainer wants to merge them).

## Why it matters

If you edit the default branch directly or open a pull request against the wrong base branch, your diff may show unrelated commits or conflict with other contributors' work.

## Example

Read this simple branch diagram:

```text
main (base branch)
  ●──●──────────────────● (latest project commits)
      \
       ●  docs/fix-readme-path (your change branch)
```

Create a focused change branch from `main` before editing:

```bash
git branch
git switch -c docs/fix-readme-path
```

- `git branch` shows which branch is currently active.
- `git switch -c docs/fix-readme-path` creates and switches to a new branch named after the task.
- When you open a pull request, **base** is `main` and **compare** (head) is `docs/fix-readme-path`.

## Typical mistake

Mixing two unrelated tasks on one branch, such as fixing a typo in `README.md` and reformatting `examples/hello.py`. Keep one branch per focused issue so reviewers can approve or reject it cleanly.

## Exercise

From the diagram above, answer these two questions without running any command:

1. Which branch is the intended **base branch**?
2. Which branch holds the single README path fix?

## Further reading and next step

See [GitHub Docs on about branches](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches).

Next lesson: [Find the contribution guide and check issue scope](/open-source/contributing/).
