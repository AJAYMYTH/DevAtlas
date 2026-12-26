---
title: Maintain a small open-source project
description: Draft a clear README, contribution guide, license, and release checklist for your first tool.
---

Contributing teaches you how projects work from the outside. Maintaining even a tiny CLI or learning app teaches you what reviewers and users actually need from the inside.

## Why it matters

Clear project hygiene lowers the barrier for your very first contributor and prevents repetitive setup questions in issues.

## Example

Start any small public project with four lightweight files:

1. **`README.md`:** One-sentence purpose, prerequisites, exact install/run commands, and current limitations.
2. **`CONTRIBUTING.md`:** Branch naming, test command (`npm test`), and PR scope expectation.
3. **`LICENSE`:** Explicit reuse terms (never assume "public on GitHub" grants permission without a license).
4. **Release checklist:** Verify clean install (`npm ci`), run automated checks, confirm zero secrets tracked, tag the tested revision.

## Typical mistake

Waiting until a project is "perfect" before writing setup instructions or copying a giant 20-page policy nobody reads. One honest page beats ten copied templates.

## Exercise

Pick one small script or project you built. Draft a three-line `CONTRIBUTING.md` stating: how to run tests, what counts as a focused PR, and how contributors should report a bug.

## Further reading and next step

See [Open Source Guides: Starting an Open Source Project](https://opensource.guide/starting-a-project/).

Next lesson: [Choose a technology stack with trade-offs](/technology-stacks/architecture/).
