---
title: Locate a README and check your working directory
description: Use pwd, ls, and cd to confirm which folder you are editing before running project commands.
---

Most beginner terminal errors happen because a command runs inside the wrong folder. Before inspecting files or creating a pull request, confirm your current working directory.

## Why it matters

Relative paths like `README.md` or `examples/hello.py` only resolve from the folder your shell is currently inside. Checking where you are takes two seconds and prevents confusing "No such file or directory" errors.

## Example

Run three read-only commands in your terminal:

```bash
pwd
ls
cd examples
ls
```

- `pwd` prints the full path of your current working directory (for example `/home/user/greeting`).
- `ls` lists the files and folders right there (`README.md`, `CONTRIBUTING.md`, `examples`).
- `cd examples` moves into the `examples` folder so the next `ls` shows `hello.py`.

To return to the project root, run:

```bash
cd ..
```

## Typical mistake

Typing `examples/hello.py` when you are already inside the `examples` folder. That makes the shell look for `examples/examples/hello.py`, which does not exist. Always check `pwd` if a path fails.

## Exercise

Suppose `pwd` outputs `/home/student/projects/greeting/examples` and you need to read `README.md` at the project root. Write down:

1. Which command returns you to the project root?
2. Which file path confirms you see both `README.md` and `CONTRIBUTING.md`?

## Further reading and next step

See the [GNU Coreutils manual for pwd and ls](https://www.gnu.org/software/coreutils/manual/coreutils.html).

Next lesson: [Identify your change branch and base branch](/git-github/branches/).
