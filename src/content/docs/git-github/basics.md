---
title: Understand package managers and lockfiles
description: Use lockfiles and clean install commands so teammates and CI get the exact same dependencies.
---

A `package.json` or `pyproject.toml` lists the versions your app *allows*. A lockfile (`package-lock.json`, `pnpm-lock.yaml`, `uv.lock`) records the *exact* versions that actually worked.

## Why it matters

Without a lockfile, two developers installing the same project a week apart can silently download different minor versions—causing "it works on my machine" failures in CI or production.

## Example

Compare the two install commands in npm projects:

```bash
npm install   # Updates dependencies and may rewrite package-lock.json
npm ci        # Installs exact versions from package-lock.json (clean, reproducible)
```

- Use `npm install <pkg>` when deliberately adding or upgrading a package.
- Use `npm ci` in CI pipelines, fresh checkouts, and deployment checks.
- Always commit the lockfile together with manifest changes.

## Typical mistake

Deleting `package-lock.json` to silence an error instead of reading which package conflicted. Deleting the lockfile throws away reproducible builds for the whole team.

## Exercise

Your CI workflow failed with `npm ci can only install packages when your package.json and package-lock.json are in sync`. Explain which command fixes it locally and which two files belong in the commit.

## Further reading and next step

See [npm docs on npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci).

Next lesson: [Git working tree, index, and commits](/git-github/basics/).
