---
type: Decision Record
title: 0011. Exact versions everywhere, peer ranges excepted
---

# 0011. Exact versions everywhere, peer ranges excepted

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D11)
- **Related:** spec section 8.7, [0004](0004-shared-instance-libraries-are-peers.md)

## Context

A poisoned minor version can reach everyone who uses a caret range. Exact versions make every update a visible, reviewed change. Peer dependencies are different: they install nothing in an app that declares its own versions.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Exact everywhere, peers as bounded ranges | Everyone installs what was tested. Updates are reviewed. Apps can still patch React without waiting for us. | Apps get a Base UI fix only through a library release |
| B. Caret ranges | Fixes arrive automatically | So do compromised releases |
| C. Exact peers too | Maximum control | Every React patch needs a library release first. Conflicts in apps. |

## Decision

We will pin every dependency, dev dependency, catalog entry, override, action, runner, pnpm and Node to one exact version. Peer dependencies stay ranges with an upper limit.

## Consequences

- **Better:** reproducible installs. Dependabot raises pins weekly, after a cooldown longer than pnpm's `minimumReleaseAge`.
- **Worse:** we must release a patch within 3 working days of a security update to a shipped package, and at once for a critical one.
- **Security and privacy:** combined with `minimumReleaseAge: 4320`, a malicious release has 3 days to be found before it can reach us.
- **Follow-up work:** `scripts/check-pinned.mjs` runs in the security workflow and in CI.

## Evidence

`check-pinned.mjs` found all 12 planted problems in a test and accepted exact, `workspace:` and `catalog:` versions **[verified]**. Phase 0: "Everything is pinned." on this repository.

## Review

If npm or pnpm offer a stronger provenance check that makes the cooldown unnecessary.
