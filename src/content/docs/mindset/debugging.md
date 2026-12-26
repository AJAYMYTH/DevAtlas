---
title: Reproduce a bug with the smallest example
description: Trim away unrelated files and steps until one tiny example reliably triggers the error.
---

When something breaks in a large project, reading every file wastes time. Good debugging starts by shrinking the problem to the smallest example that still fails.

## Why it matters

A 10-line reproduction isolates the real cause, makes tests fast to write, and helps teammates or maintainers confirm your fix in seconds.

## Example

Suppose a beginner's Python script fails while reading a CSV file, calling an API, and formatting a greeting. Instead of pasting 150 lines:

1. Check which step failed first (`FileNotFoundError: examples/start.py`).
2. Remove the API call and formatting temporarily.
3. Keep only the exact line that references the missing path.

Now the failure is obvious: the filename itself does not exist in `examples/`.

## Typical mistake

Changing three unrelated things at once ("upgraded packages, renamed folders, edited config") before confirming the bug still happens. If it disappears, you will not know what actually fixed it.

## Exercise

A web page fails to load user progress only when storage is blocked. List two things you can ignore while reproducing it, and the one browser condition you must keep.

## Further reading and next step

See [GitHub Docs on writing clear issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue).

Next lesson: [Read technical documentation efficiently](/mindset/reading-docs/).
