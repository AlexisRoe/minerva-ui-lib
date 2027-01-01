---
type: Guide
title: Tasks and pull requests
description: How a task becomes a merged change.
---

# Tasks and pull requests

How a task becomes a merged change. For people and agents.

1. **Understand.** Write down what must be true when the task is done. If two readings lead to different results, ask. If it takes more than a day or touches security, write a [spec](../specs/TEMPLATE.md) first.
2. **Branch** from the current `main`: `type/short-topic` ([commits](commits.md)). Never commit to `main`.
3. **List the cases, then write the tests** ([testing](testing.md)).
4. **Build, and commit often.** Each commit is one step that works and could be undone alone. Don't collect a day of work in one commit.
5. **Prove it.** `pnpm verify` passes. Changes people can see get screenshots.
6. **Prepare the release** if one is due: from 1.0.0 on, for every change to the package ([releases](../releases/README.md)).
7. **Open the pull request** and assign it to the owner. **Always, without exception:**

   ```bash
   gh pr create --assignee @me --title "feat(dialog): add undo" --body-file <file>
   ```

8. **Watch the checks** until they are green: `gh pr checks <number> --watch`. A failure is part of the task. Fix the cause, never the check.
9. **The owner merges.** Don't merge yourself, unless the owner said so for this pull request.
10. **Push the tag** after the merge, if the pull request prepared a release.

An agent that did not write the change can review it first: [Reviewing pull requests](reviewing-pull-requests.md).

## The description

Use every section of the [template](../../.github/pull_request_template.md). CI fails if a section before the checklist is empty; "None" is an answer.

- **Start with a summary** in plain words, and with what the person who merges has to do.
- **Quote the task** word for word, before any interpretation.
- **Name what you did not do,** or did differently.
- **Give proof** someone can check: a test name, real output, a screenshot. Write "Not verified" where you have none.
- **Checklist:** delete the points that don't apply, and tick the others once they are true. An open box means unfinished work.
- **Update it** when a later commit changes what the pull request does.

Check it before you push: `PR_TITLE="…" PR_BODY="$(cat body.md)" pnpm check:pr`

## Size

One pull request does one thing. If the description needs "and also", split it. Say which one builds on which.
