---
type: Decision Record
title: 0031. Alerts in four colours, alert dialogs as a variant, and four parts removed
---

# 0031. Alerts in four colours, alert dialogs as a variant, and four parts removed

- **Status:** Accepted. "No colour for a verdict" is replaced by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, in the design review after Phase 6
- **Related:** spec sections 5.3, 6.2, 6.3 and 6.4. Replaces parts of [0022](0022-info-blue-only-on-info-wash.md), [0025](0025-amber-hidden-character-marker.md) and [0029](0029-red-alert-for-failures.md)

## Context

The owner reviewed every component in Storybook. Three of the answers change earlier decisions or remove parts of the public API.

## Decisions

### 1. An alert has four variants, each with its own colour and icon

`default`, `info`, `warning` and `error`. Until now blue was only for the info flag (ADR 0022), amber only for hidden characters (ADR 0025), and only a failure had a colour in an alert (ADR 0029). `error` is the former `destructive`.

- The colours are the ones DESIGN.md already has: Info Blue, Marker and Error. New are only their quiet fills: Error at 8% on paper; Info Blue at 30% and Night Error at 12% on midnight.
- The icon and the title take the colour. The description keeps the full ink.
- **A colour is still never a verdict on an email.** That part of ADRs 0022, 0025 and 0029 stands. There is no green.

### 2. AlertDialog is `<Dialog variant="alert">`

One component with one set of parts, not two. The variant keeps what made AlertDialog safe: the role `alertdialog`, a click outside does not close it, focus starts on the harmless way out, and a missing `DialogClose` logs an error in development. The red button inside it stays (ADR 0024). This is a deviation from shadcn, which has two components.

### 3. FindingBubble, SuggestedAction, AlternativeAction and ConnectorChip are removed

With them goes the path `minerva-ui-lib/night/*`. The Inspect view uses `DescriptionList` with `UntrustedText` for findings, and two `Button`s for the actions. The primary button is still the violet one on Midnight.

## Consequences

- **Better:** the kind of an alert is seen at once; fewer parts to learn.
- **Worse:** amber and blue have two meanings each. The words must say which. SuggestedAction made an alternative beside it a type error to forget; now the app has to remember that the administrator decides.
- **Security and privacy:** FindingBubble showed its detail through `/security`. An app that builds findings itself must do that too: the docs of `DescriptionList` and the Inspect view show how.
- **Follow-up work:** none. The package is not published, so no app has to migrate.

## Evidence

`pnpm check:contrast` checks title and text on each fill, on both grounds, at 4.5:1. No new exception.

## Review

If people take an amber or red alert for a verdict in the user tests.
