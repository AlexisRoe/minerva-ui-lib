---
type: Decision Record
title: 0040. Apps may use npm, and pnpm stays the recommendation
---

# 0040. Apps may use npm, and pnpm stays the recommendation

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** spec sections 8.5 and 11, [ADR 0011](0011-exact-versions-except-peers.md), threat model TM5

## Context

The library runs in an app that uses npm, but its setup did not: `init` stopped without pnpm, `doctor` always failed, and the app had no safety rules, because npm does not read `pnpm-workspace.yaml`.

## Options

| Option | For | Against |
| --- | --- | --- |
| **1. Full support** (chosen) | Someone with npm gets a protected app too | Two ways to test and document |
| 2. Accept npm, without its safety rules | Less code | Unprotected apps that `doctor` calls healthy |
| 3. pnpm only | One way | People use npm anyway, without any protection |

## Decision

We will support npm 11.17.0 and newer in apps, with npm's own safety rules in `.npmrc`. pnpm stays the default and the recommendation. This repository uses only pnpm.

- **Which one an app uses:** `packageManager` or `devEngines` in `package.json`, then its lockfile or pnpm settings, then the workspace it is part of, then the program that started the command. Without any sign: pnpm.
- **11.17.0** is the first version that knows every rule. Older ones ignore unknown settings without a word, so `init` and `doctor` refuse them.
- **`fsevents` is denied its install script** in `package.json`. npm sees one and stops on every Mac otherwise. The package comes ready-built.
- **`"type": "commonjs"` becomes `"module"`** only beside the placeholder test of `npm init`, which writes both without being asked.

## Consequences

- **Better:** the same protection against young packages, install scripts, and code from git or other addresses.
- **Worse:** npm does not notice when a publisher becomes less trusted (`trustPolicy`), accepts a lockfile that already holds a very young version, and lets code import packages that `package.json` does not list. The guide says so.
- **Security and privacy:** `.npmrc` can hold a token. No command prints a line of it.
- **Follow-up work:** none. Yarn and Bun are not supported.

## Evidence

npm 11.21.3 on 24 December 2026, in an app from `init`: it refused `tinybench@6.2.6` as too young (`ETARGET`) and a package with a `postinstall` (`ESTRICTALLOWSCRIPTS`). `fsevents` loads without its script. The settings are in the source of npm 11.17.0, and `min-release-age-exclude` is missing in 11.16.0. `pnpm check:init` repeats the setup on every pull request.

## Review

When npm gets a rule like `trustPolicy`, or when supporting npm holds back a change.
