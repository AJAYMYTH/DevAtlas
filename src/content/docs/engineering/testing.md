---
title: Write focused regression tests
description: Lock in documented behavior and turn every real bug into a repeatable automated test.
---

Testing is not about hitting 100% coverage numbers. It is about proving the most important rules still hold after you refactor or ship under deadline pressure.

## Why it matters

When a real bug slips through—like an explicit `:443` URL port bypassing validation or a truncated model reply showing raw JSON—a small regression test guarantees it never comes back silently.

## Example

Follow the simple **Arrange → Act → Assert** pattern:

```ts
// Test exact documented rule: reject explicit :443 port in GitHub URLs
expect(normalizeGitHubRepo('https://github.com:443/octocat/Hello-World')).toBeNull();
```

Notice how fast and offline this test is:
- No network call needed.
- Fails loudly the moment someone accidentally loosens the validator.
- Documents *why* the rule exists for future contributors.

## Typical mistake

Only testing the happy path (`"octocat/Hello-World"` returns valid) and never checking invalid input, empty fields, blocked storage, or error status codes (`400`, `403`, `429`, `503`).

## Exercise

Pick one bug you fixed recently (or a check from the First PR exercise). Write down the input, the expected output, and why checking only the happy path would miss it.

## Further reading and next step

See [Vitest getting started documentation](https://vitest.dev/guide/).

Next lesson: [Diagnose a failing CI/CD pipeline](/engineering/ci-cd/).
