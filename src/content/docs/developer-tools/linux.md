---
title: Handle Linux paths and permissions safely
description: Fix "not found" and "permission denied" errors without blindly running sudo.
---

Linux separates where commands live, who owns files, and which files are allowed to run. Understanding those basics solves most beginner setup errors cleanly and safely.

## Why it matters

Running random commands with `sudo` can lock your own project folder under `root`, install global packages into the wrong place, or break system libraries.

## Example

Before escalating privileges when a command fails, inspect the path and ownership:

```bash
command -v node
ls -la
```

- `command -v node` confirms whether the tool is on your `PATH`.
- `ls -la` shows file permissions (`r`, `w`, `x`) and owner names.
- If a global npm install hits `EACCES` on `/usr/local/lib/node_modules`, use a user-owned prefix instead of `sudo`:

```bash
npm i -g --prefix ~/.local <package>
```

## Typical mistake

Using `sudo npm install` or `chmod 777` to make an error disappear. That creates root-owned files or overly broad write permissions that cause harder failures later.

## Exercise

You run `./script.sh` and see `Permission denied`. Name the read-only command that checks whether the file has execute (`x`) permission and who owns it.

## Further reading and next step

See the [GNU Coreutils manual for file permissions](https://www.gnu.org/software/coreutils/manual/coreutils.html).

Next lesson: [Set breakpoints in your editor](/developer-tools/editors/).
