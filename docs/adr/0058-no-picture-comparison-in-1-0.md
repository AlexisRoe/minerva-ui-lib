---
type: Decision Record
title: 0058. Version 1.0.0 comes without a comparison of pictures
status: deprecated
superseded_by: 0061-compare-ten-screens-in-ci.md
---

# 0058. Version 1.0.0 comes without a comparison of pictures

- **Status:** Replaced by [0061](0061-compare-ten-screens-in-ci.md)
- **Date:** 2026-12-26
- **Decided by:** The owner, 26 December 2026
- **Related:** changes the review date of [0038](0038-no-screenshot-gate-before-1-0.md), [#127](https://github.com/AlexisRoe/minerva-ui-lib/issues/127), [#152](https://github.com/AlexisRoe/minerva-ui-lib/issues/152), spec section 12

## Context

ADR 0038 put off a comparison of pictures in CI, "at the latest before 1.0.0". A trial with ten screens worked on a Mac: 1.5 seconds, 700 KB, no new package. One thing was missing. Fonts differ on each system, so the pictures have to come from CI, and somebody has to get them from there after each wanted change.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Add `actions/upload-artifact` to the main check | A failed check offers the new pictures | One more action, and work with each change of the look |
| B. Take the pictures in the container of CI, on one's own computer | No action | Everybody needs Docker |
| C. Later | Nothing to look after now | Nothing but a person notices a visual change |

## Decision

We will use **C**. The comparison does not block 1.0.0.

## Consequences

- **Better:** no more parts in the main check.
- **Worse:** a change can alter the look by accident without a failing check. Pull requests still need pictures and a person who looks at them. Exact pixels are no promise to apps ([0057](0057-what-is-public.md)).
- **Security and privacy:** none.
- **Follow-up work:** [#152](https://github.com/AlexisRoe/minerva-ui-lib/issues/152) holds what the trial found.

## Evidence

The trial of 26 December 2026 noticed a slightly lighter grey, a slightly darker blue and one pixel of space. Two runs without a change found no difference. It never ran in CI.

## Review

When a change has broken the look of an app by accident, or when the owner takes up #152.
