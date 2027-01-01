---
type: Decision Record
title: 0061. CI compares ten screens with their pictures
---

# 0061. CI compares ten screens with their pictures

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** The owner, 1 January 2027
- **Related:** replaces [0058](0058-no-picture-comparison-in-1-0.md) and, for the pictures, [0038](0038-no-screenshot-gate-before-1-0.md). [0027](0027-playwright-image-in-ci.md), [#152](https://github.com/AlexisRoe/minerva-ui-lib/issues/152), spec section 12

## Context

Nothing but a person noticed when a change altered the look of a screen by accident. A trial showed that ten screens are enough and cost seconds. It was not built for 1.0.0, because fonts differ on each system: the pictures have to come from CI, and somebody has to get them out of there after each wanted change.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. `actions/upload-artifact` in `ci.yml` | A failed check offers the new pictures. `release.yml` uses the action already | One more action in the main check |
| B. CI's container on one's own computer | No action | Everybody needs Docker, and it is slower |
| C. Change nothing | Nothing to look after | An accident stays unseen |

## Decision

We will use **A**, with these limits:

- **At most ten screens**, in `scripts/lib/shots.ts`. A test holds the number. People stop looking at hundreds of pictures (ADR 0038).
- **Exact, no tolerance.** One pixel that differs by 1 of 255 fails. CI's container is pinned to a digest, and there the same commit gives the same pixels.
- **Only CI judges.** On another computer the check says what differs and passes. A story that is gone or fails is an error everywhere. In CI a missing picture and another size fail too.
- **No new package.** Playwright takes the pictures, and Chromium compares them on a canvas.
- The action is pinned to the commit `release.yml` uses, runs only after the pictures differ, and keeps them for five days. No permission and no secret is added.

## Consequences

- **Better:** an accidental change of look fails, with the name of the screen, the number of pixels and a picture that marks them.
- **Worse:** each wanted change of look needs a second push, and two pull requests that change the same screen get a conflict that Git cannot solve ([how to accept a new look](../guides/testing.md#accept-a-new-look)). A change outside the ten screens stays unseen, so pull requests still need pictures and a person who looks at them.
- **Security and privacy:** the pictures show invented people and reserved example domains only. What a pull request from a fork uploads is untrusted ([threat model](../security/threat-model.md), TM22).
- **Follow-up work:** none.

## Evidence

On a Mac, 1 January 2027: two runs gave the same ten files, byte for byte. A test notices grey text that went from `#555` to `#666`, and one pixel of space. The runs in CI stand in the pull request.

## Review

When pictures are accepted without a look, when the check fails without a change, or when a change breaks the look of an app and no screen showed it.
