---
description: Start the robot build (the "Claude builds a Linear request" GitHub Action) for a Linear issue or a new request
argument-hint: <LJH-12> or <describe the change you want>
---

Start the robot build for this request: $ARGUMENTS

The robot build is the GitHub Actions workflow `.github/workflows/claude-build.yml`. It makes
the change on its own branch, opens a pull request with a preview, and posts back on the Linear
issue. **Do not make the change yourself in this session.** Only start the build and report back.

## 1. Work out what was asked

- If the request is empty, ask what they'd like built (one short question) and stop.
- If it is a Linear issue ID (like `LJH-14`, any letters, a dash, a number), build that issue.
- Otherwise it is a new request. Write a short title (under 70 characters, plain words) and a
  description that is their request as they wrote it, tidied up only if needed. Don't add
  requirements they didn't ask for.

## 2. Start the build. Try these in order and stop at the first that works

**A. GitHub CLI** (check with `gh auth status`):

- Existing issue: `gh workflow run claude-build.yml --ref main -f issue=<ID>`
- New request: `gh workflow run claude-build.yml --ref main -f new_title="<title>" -f new_description="<description>"`

Then run `gh run list -w claude-build.yml -L 1` and keep the run's link.

**B. Linear tools** (if `gh` isn't there or isn't logged in): the always-on watcher starts the
build within about a minute for any issue that has the `claude-build` label and is in **Todo**.

- Existing issue: add the `claude-build` label (keep its other labels) and move it to Todo.
- New request: create an issue in team `LJH` with the title and description, the
  `claude-build` label and status Todo.

**C.** If neither works, say so plainly and tell them the fallback: in the Linear app, add the
`claude-build` label to the issue and move it to Todo.

## 3. Report back in one or two short lines

Say which issue it's building (the new issue's ID too), give the link to the run or to the
Linear issue, and say that the pull request and preview link will appear on the Linear issue
when it's done (usually a few minutes). No jargon.
