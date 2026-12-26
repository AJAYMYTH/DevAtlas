---
title: Debug code with breakpoints in your editor
description: Pause execution and inspect real variable values instead of guessing with scattered print statements.
---

Adding twenty `console.log` or `print` lines can work for tiny scripts, but real bugs are much easier to spot when you pause the program and inspect the exact state live.

## Why it matters

A breakpoint lets you step through code line by line, check which branch ran, and catch `undefined`, wrong types, or stale state immediately.

## Example

In VS Code or most IDEs:

1. Click in the gutter next to a line number to place a red breakpoint dot.
2. Start the script or test under the debugger (`Run and Debug`).
3. When execution pauses, inspect **Variables** (for example, `firstAttempt` vs `currentAttempt`) and **Call Stack**.
4. Use **Step Over** to watch how the next line updates state.

This catches state bugs—like clearing a variable before checking it—in seconds.

## Typical mistake

Leaving temporary `console.log` lines containing sensitive values or tokens inside committed code. Remove debug statements or inspect variables safely in the debugger.

## Exercise

Pick a small function that transforms user input (for example, trimming whitespace or computing a score). Place a breakpoint on the return line and list the two variable values you would inspect before trusting the output.

## Further reading and next step

See [VS Code debugging documentation](https://code.visualstudio.com/docs/editor/debugging).

Next lesson: [Package managers and lockfiles](/developer-tools/packages/).
