---
title: Diagnose a failing CI/CD pipeline
description: Read the first failing step and logs carefully instead of blindly re-running workflows.
---

CI/CD pipelines run your checks (`npm ci`, type check, unit tests, build) automatically on every push so broken changes do not reach production.

## Why it matters

When a pipeline turns red, clicking "Re-run failed jobs" without reading the log wastes time and hides real regressions. The first failing step almost always points straight to the cause.

## Example

Read this sample pipeline trace:

```text
✓ Checkout repository
✓ Setup Node 22
✗ Install dependencies (npm ci)
  Error: npm ci can only install packages when your package.json
  and package-lock.json are in sync.
- Run type check (skipped)
- Run tests (skipped)
```

- **First failing step:** `Install dependencies (npm ci)`.
- **What happened:** Someone edited `package.json` without updating and committing `package-lock.json`.
- **Safe fix:** Run `npm install` locally to sync the lockfile, run `npm run check && npm test`, and commit both files together.

## Typical mistake

Ignoring the first error at the top of the log and staring at the final exit summary (`Process completed with exit code 1`), or deleting the lockfile in frustration.

## Exercise

Try the **Failed CI/CD Build** scenario in the [Engineering Simulator](/practice/simulator/) and write down why blindly rerunning a failing job hides diagnostic evidence.

## Further reading and next step

See [GitHub Docs on viewing workflow run logs](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows/monitoring-workflows/using-workflow-run-logs).

Next lesson: [Decide when to roll back a broken deployment](/engineering/deployment/).
