---
type: Decision Record
title: 0005. An explicit init command, never postinstall
---

# 0005. An explicit init command, never postinstall

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D5)
- **Related:** spec section 11, [0004](0004-shared-instance-libraries-are-peers.md)

## Context

A new app needs configuration files, peer declarations and pnpm settings. A `postinstall` script could write them automatically. Install scripts, though, are a main route for supply-chain attacks, and pnpm blocks them by default.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. `pnpm exec minerva-ui-lib init`, run by a person | Visible, reviewable, works with pnpm's defaults. The package has no install scripts. | One extra command |
| B. `postinstall` | Automatic | Blocked by pnpm by default. Trains users to approve install scripts. Writes files without asking. |

## Decision

We will ship an explicit `init` command and no install scripts at all.

## Consequences

- **Better:** the published package has no install scripts (spec section 1, success criterion 4). Users never have to approve one.
- **Worse:** an extra step in the getting started guide.
- **Security and privacy:** `SECURITY.md` can say "if it asks to run a build script, stop and report it".
- **Follow-up work:** `init` never overwrites without `--force`, never touches agent instruction files, makes no network request and writes only inside the project (spec sections 10.3 and 11).

## Evidence

pnpm blocks dependency build scripts by default. This repository sets `strictDepBuilds: true`.

## Review

None expected. This is a security baseline.
