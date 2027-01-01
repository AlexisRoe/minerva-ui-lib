---
type: Decision Record
title: "0024. Phase 2 review: a red destructive button, exception C8, higher budgets"
---

# 0024. Phase 2 review: a red destructive button, exception C8, higher budgets

- **Status:** Accepted. What red means is extended by [0029](0029-red-alert-for-failures.md). Decision 2 is replaced by [0032](0032-colours-that-pass-aa.md).
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, at the Phase 2 stop
- **Related:** spec sections 5.2, 5.3 and 12, [0023](0023-error-colour-and-shadcn-interaction.md), `docs/design/OPEN-QUESTIONS.md` Q1, P2-4, P2-6

## Context

At the Phase 2 stop the owner went through the open questions. Three answers change rules that are hard to reverse once apps depend on them.

## Decisions

1. **Destructive actions get a red button** (Q1). Spec 5.3 said: the normal primary button inside an Alert Dialog, no red. Now the confirm button in an Alert Dialog uses `--destructive`, as shadcn's destructive variant does:
   - Paper: `#C62828` with a white label, 5.62:1.
   - Midnight: `#F97066` with a Night Card label, 6.43:1. White on it would be about 2.6:1.
   
   Red now means "a form error or an action that cannot be undone". It is never used for an email verdict. This replaces the "Destructive action" line of ADR 0023. The variant is built with AlertDialog in Phase 4.
2. **Field outlines become provisional exception C8** (P2-4). Hairline on Card is 1.37:1 and Night Border on Night Card is 1.42:1, against the 3:1 that WCAG 2.2 AA (1.4.11) asks. The owner keeps the light edge for now. The candidate fix is a single token change: `--input` to Muted (3.50:1 on Card) and Night Ink Dim (3.81:1 on Night Card). Until C8 is resolved, Minerva does not claim AA, as for C1 to C7.
3. **Budgets raised** (P2-6). Button goes from 15 KB to 17 KB, and Button + Dialog from 35 KB to 40 KB, gzip. tailwind-merge stays (9.9 KB), so an app's `className` reliably overrides a component class, as with shadcn's `cn`. Base UI's Dialog is 25.9 KB on its own.

## Consequences

- `contrast-exceptions.json` has eight IDs. The contrast check now covers field outlines.
- The size script gates Button at 17 KB. Button + Dialog is reported against 40 KB and becomes a gate in Phase 8.
- Spec 5.2, 5.3 and 12, and DESIGN.md (Provisional colours, Destructive Button) are updated.
