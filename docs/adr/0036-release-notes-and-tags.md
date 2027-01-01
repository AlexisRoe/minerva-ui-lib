---
type: Decision Record
title: 0036. One file of release notes for each version, and agents may push its tag
---

# 0036. One file of release notes for each version, and agents may push its tag

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Continued by:** [ADR 0039](0039-stage-on-npm-from-the-release-workflow.md), for npm and the SBOM
- **Related:** spec sections 0, 13 and 14, [`docs/releases/README.md`](../releases/README.md), threat model TM6

## Context

The specification planned versions and a changelog with Changesets: a small file in each pull request, then a second pull request by a bot. It was never built. The owner's other projects keep one hand-written file for each version and publish it when the tag arrives. The specification also left all tags to a person.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Changesets | Chooses the version, collects changes by itself | Another dependency and a bot that writes to the repository. Notes are fragments |
| B. One file for each version | Written for readers, reviewed with the change, same as in the other projects | The author chooses the version. Two open pull requests can choose the same |
| C. Both | Automation and a summary | Every release is described twice |

## Decision

We will use **B**. The files in `docs/releases/` are the only changelog. The version and the file are part of the pull request of the task. A tag `vX.Y.Z` on `main` publishes the file as the GitHub release. From 1.0.0 on, every change to the package gets a version.

**Agents may create and push release tags** when the owner asks or the task includes a release. Publishing to npm, deploying and creating credentials stay with a person.

## Consequences

- **Better:** one dependency less, one text for each release, and no second pull request.
- **Worse:** nothing notices when a change to the package forgets its version. Reviews have to.
- **Security and privacy:** a pushed tag starts a workflow that can write releases (`contents: write`). It installs nothing and cannot reach npm. Its check that the tag is on `main` stops mistakes, **not attackers**: GitHub takes the workflow from the tagged commit, so somebody with push access can tag a commit that lacks the check. Only a rule on GitHub about who may create `v*` tags stops that. When npm staging joins in Phase 8, a tag will also stage a package. That job needs the protected `npm-release` environment, which such a commit cannot change, and the package goes live only after a person approves it with 2FA.
- **Follow-up work:** npm staging and the SBOM in Phase 8. The owner can add a rule on GitHub for `v*` tags: who may create them, and that nobody moves or deletes them. It must be in place before Phase 8.

## Evidence

`email-analyser` has released this way since its first version, with the same workflow.

## Review

When several people release in parallel and version numbers collide often.
