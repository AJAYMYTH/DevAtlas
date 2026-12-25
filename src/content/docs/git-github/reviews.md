---
title: Respond to a reviewer requesting evidence
description: Reply honestly when a maintainer asks how you verified a documentation change, then revise your draft.
---

Code review is a conversation, not a grade. When a maintainer asks "How did you verify this?", they want accurate evidence they can trust—not perfection.

## Why it matters

Responding with clear, truthful evidence keeps the review moving and helps both you and the maintainer catch mistakes before merging.

## Example

Suppose you submitted a fix to `README.md` changing `examples/start.py` to `examples/hello.py`. A reviewer replies:

> Thanks for the PR! Did you run the test suite or check this manually?

Compare three possible replies:

- **Weak (dishonest):** "Yes, all tests pass." *(Risky if no tests ran.)*
- **Weak (silent):** Ignore the question and push another commit. *(Leaves the reviewer guessing.)*
- **Strong (honest and specific):** "This is a docs-only change, so I did not run automated tests. I compared the updated path in `README.md` with the repository file tree and confirmed `examples/hello.py` exists."

Update your pull request description with that same verification line so future readers see it without scrolling through comments.

## Typical mistake

Taking a question about tests personally, or claiming CI passed because the button looked green without reading which checks actually ran. For docs-only changes, state the exact manual check you performed.

## Exercise

Draft a two-sentence reply for this reviewer comment:

> Could you confirm whether `examples/start.py` is still linked anywhere else?

Only claim what you actually checked. If you have not searched the rest of the repository yet, say so clearly and explain your next step.

## Further reading and next step

See [GitHub Docs on reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews).

Ready to practice? [Open the First PR exercise](/practice/first-pr/) and compare your attempts.
