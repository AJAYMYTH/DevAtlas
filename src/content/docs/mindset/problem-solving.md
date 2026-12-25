---
title: Turn a vague bug report into clear steps
description: Separate expected behavior, observed behavior, and a short reproduction before writing code.
---

Before you touch code or open a pull request, make sure you can describe the problem in plain words. Maintainers can only review a fix when they agree on what was broken.

## Why it matters

A message like "The getting-started page is broken" forces a maintainer to guess. A focused report states three things: what should happen, what actually happened, and the exact steps that show the difference.

## Example

Read a vague note from a beginner:

> The greeting example does not work.

Now rewrite it using the three parts:

- **Expected behavior:** Following `README.md` opens a working greeting script.
- **Observed behavior:** `README.md` points to `examples/start.py`, which does not exist in the repository.
- **Reproduction:** Check the root file list and compare it with line 1 of `README.md`. The directory only contains `examples/hello.py`.

You did not need to run Python or guess about hidden files to prove this mismatch.

## Typical mistake

Jumping straight to a rewrite ("let me reorganize all examples") when the issue only asks to fix one broken path. Large unrequested changes slow down review and hide the real fix.

## Exercise

Rewrite this vague report into expected behavior, observed behavior, and one reproduction step:

> Search stops working sometimes.

Check that a teammate reading your note could reproduce the issue without asking you a follow-up question.

## Further reading and next step

See [GitHub Docs on writing clear issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue).

Next lesson: [Locate a README in the terminal](/developer-tools/terminal/).
