---
type: Decision Record
title: 0023. An error colour, and shadcn's hover and press
---

# 0023. An error colour, and shadcn's hover and press

- **Status:** Accepted. The "Destructive action" line is replaced by [0024](0024-phase-2-review-decisions.md). The hover fill of `ghost` is replaced by [0035](0035-one-hover-fill.md).
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec section 5.3, `docs/design/OPEN-QUESTIONS.md` P2-1, P2-2, P2-4

## Context

The owner reviewed Phase 2 in Storybook:

- Buttons barely changed on hover, and nothing showed that a button was pressed.
- An invalid field was hard to spot: its 2px ring was Ink on Paper and Violet Pale on Midnight.
- The library should not drift so far from shadcn/ui that its features break.

DESIGN.md has no error colour. Spec 5.3 asked for "one surface step up, no movement".

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Add an error colour as shadcn's `destructive` token. Follow shadcn's hover (fill at 80%, a muted ghost) and press (1px down) | Errors are seen at once. Hover and press are visible. Names and behaviour match shadcn | A new colour; spec 5.3's "no movement" changes |
| B. Stronger fill steps, no movement, no new colour | Keeps spec 5.3 | Errors stay hard to spot; further from shadcn |

## Decision

Option A.

- **Error** `#C62828` on Paper and **Night Error** `#F97066` on Midnight, exposed as the semantic `--destructive`. Contrast for text: 5.62:1 on Card, 5.11:1 on Paper, 6.43:1 on Night Card, 6.86:1 on Midnight.
- In an invalid field, the ring, icon and message are red. The label stays Ink.
- Red is for form errors only, never for an email verdict, a button or decoration. A destructive action stays a normal primary button inside an `AlertDialog` (spec 5.3).
- Button hover follows shadcn: primary at 80%, secondary mixed with 5% of the foreground, ghost on `muted`. While pressed, the button moves down 1px; reduced motion keeps it still. The fill sits on its flat colour, so the 120ms fade never passes through transparent.

## Consequences

- Spec 5.3's "no movement" now has one exception: the 1px press.
- P2-1 and P2-2 are closed. P2-4, the outline contrast of a field at rest, is still open.
- Four contrast pairs were added; all pass AA.
