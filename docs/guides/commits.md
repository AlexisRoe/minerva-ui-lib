---
type: Guide
title: Branches, commits and titles
description: How branches, commits and pull requests are named.
sources:
  - id: conventional-commits
    resource: https://www.conventionalcommits.org/en/v1.0.0/
    title: Conventional Commits 1.0.0
---

# Branches, commits and titles

One pattern for all three, after [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).[^conventional-commits] The type tells people, and the release, what kind of change it is.

| Where | Pattern | Example |
| --- | --- | --- |
| Branch | `type/short-topic` | `feat/dialog-undo` |
| Commit | `type(scope): what changes` | `feat(dialog): add undo` |
| Pull request title | the same as a commit | `feat(dialog): add confirm and undo` |

Pull requests are squashed, so **the title becomes the commit on `main`**. CI checks it.

## Types

| Type | For | [Version](../releases/README.md) from 1.0.0 on |
| --- | --- | --- |
| `feat` | Something new for people who use the library | minor |
| `fix` | Something that was wrong | patch |
| `perf` | Faster or smaller, with the same behaviour | patch |
| `refactor` | Other code, same behaviour | patch, if the package changes |
| `build` | Dependencies, bundling | patch, if the package changes |
| `docs`, `test`, `ci`, `style`, `chore` | Everything around the code | usually none |
| `revert` | Takes back an earlier commit | depends on what it takes back |

A **breaking change** gets a `!`, such as `refactor(nav)!: rename AppNav to SiteNav`, and a sentence on how apps migrate. It is a major version, and a minor one before 1.0.0.

## Writing them

- **Scope** is the part that changes, in lower case: a component (`dialog`), an area (`security`, `docs`) or a tool (`storybook`). Leave it out if several parts change.
- **Description:** a verb in the present, no full stop. Aim for 72 characters. Say what changes for others: `fix(field): keep the reason readable when disabled`, not `fix: update classes`.
- **Body:** only if the reason is not obvious. Explain why, not how.
- **A tool named the branch?** Rename it before the first push: `git branch -m feat/dialog-undo`.
- **Never** put names, addresses or content from real emails into a commit.

[^conventional-commits]: Conventional Commits 1.0.0
