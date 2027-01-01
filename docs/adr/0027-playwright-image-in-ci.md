---
type: Decision Record
title: 0027. CI runs in Playwright's container image
---

# 0027. CI runs in Playwright's container image

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec sections 8.6 and 8.7, threat model TM6, `docs/design/OPEN-QUESTIONS.md` P2-14

## Context

The `Verify` job needs Chromium, Firefox and WebKit. It ran `playwright install --with-deps`, which also fetches 222 MB of system packages from Ubuntu's mirror. In the last five successful runs that step took 58 to 123s of 149 to 232s. On 23 December the mirror slowed to about 100 KB/s, and the step hit its 6-minute limit twice on one pull request before a single test had run.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Install on every run | No external image | Every run depends on Ubuntu's mirror |
| B. Cache the browsers | Small change | Saves about 12s: most of the time is system packages. Needs a new action and an exception to the "no dependency cache" rule |
| C. Playwright's official image, pinned by digest | Browsers and system packages in one download. Same publisher as the `playwright` package | One more external artifact to trust and to raise by hand |

## Decision

We will run `Verify` in `mcr.microsoft.com/playwright`, pinned to its version and its `sha256` digest, because it takes Ubuntu's mirror out of every run and adds no new publisher.

## Consequences

- **Better:** a slow Ubuntu mirror no longer blocks pull requests.
- **Worse:** Playwright and the image must be raised together, by hand. `pnpm check:pinned` fails until both match, so a Dependabot pull request for Playwright needs the new tag and digest added.
- **Security and privacy:** the digest fixes the image's exact content. The job has no secrets, a read-only token, and runs as an ordinary user. The release workflow does not use the image.
- **Follow-up work:** none.

## Evidence

Step times and logs of the CI runs on #16 and on `main`, 23 December 2026.

## Review

If the image stops being published for our Playwright version, or if pulling it takes longer than installing did.
