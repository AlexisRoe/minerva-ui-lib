---
type: Decision Record
title: 0039. The release workflow tests, packs and stages, and a person publishes
---

# 0039. The release workflow tests, packs and stages, and a person publishes

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** spec section 13, [ADR 0036](0036-release-notes-and-tags.md) (its follow-up work), threat model TM6, [Publishing on npm](../releases/PUBLISHING.md)

## Context

A tag publishes the release notes on GitHub, and nothing else. Phase 8 adds npm. Every Minerva app installs this package, so a poisoned release reaches all of them. The workflow signs in as a trusted publisher, which is set up in the settings of a package that exists.

## Options

| Question | Chosen | Not chosen, and why |
| --- | --- | --- |
| First version | The owner publishes 0.1.0 by hand, with the tarball from CI | An empty placeholder first: stays on npm for ever |
| From build to publish | GitHub's `upload-artifact` and `download-artifact` | Through a draft release: the job that runs code from dependencies would need write access |
| GitHub release | Public when all gates pass | A draft until npm is approved: one more step by hand for each release |
| npm in the staging job | npm's own tarball, checked against a SHA-512 in the workflow. It holds all its dependencies | `npm install --global`: takes the content on trust. `actions/setup-node`: one more action. The npm on the runner: too old to stage |

## Decision

We will build and test in a job that can write nothing, and publish in two small jobs that run no code of the repository or its dependencies. The files released are the ones `pnpm check:consumer` packed and tested. A person approves twice: the job on GitHub, and the staged version on npm with 2FA.

## Consequences

- **Better:** no npm token exists. Nobody can publish with access to GitHub alone. People install the tarball that was tested.
- **Worse:** a version can be announced on GitHub before it can be installed, and stay so if it is rejected. 0.1.0 has no provenance.
- **Security and privacy:** two new actions, both from GitHub and pinned. A malicious dependency could still change the tarball inside the build job. Pinned versions, their minimum age and the look at the staged files stand against that. npm itself is pinned by its checksum.
- **Follow-up work:** the settings on GitHub and npm in [Publishing on npm](../releases/PUBLISHING.md). The environment must exist before the first tag.

## Evidence

- `npm stage publish --dry-run` accepted the tarball, with npm 11.21.3 on 24 December 2026.
- **Staging through OIDC works,** seen with 0.1.1 on 24 December 2026: the job staged the version, the owner approved it, and the file on npm is the tested one (SHA-256 `11c1b9f3…c5209550`). Its provenance names `release.yml`, the tag `v0.1.1` and the commit `e960c94`.
- **Corrected on 24 December 2026:** this record said that npm can stage only a package that exists. npm can stage a new one too, and then publishes an empty `0.0.0-stage`, as it did for this package. The decision stays: without the package there are no settings for a trusted publisher.
- `e-ink-ui-lib` stages with the same npm version and an environment of its own.

## Review

Done with 0.1.1, the first staged version: no change. Next, if npm or GitHub changes how staging works.
