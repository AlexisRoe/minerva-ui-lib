---
type: Decision Record
title: "0030. Phase 5 review: the Toaster stays, tests split by ending, limits of the sign-out reset"
---

# 0030. Phase 5 review: the Toaster stays, tests split by ending, limits of the sign-out reset

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, reviewing the Phase 5 pull request
- **Related:** spec sections 7, 9 and 12, [0009](0009-zustand-store-helpers-only.md), [0024](0024-phase-2-review-decisions.md), `docs/design/OPEN-QUESTIONS.md` P5-1, P5-3, `docs/security/threat-model.md` R8

## Context

The owner went through the open points of Phase 5. Three answers are hard to reverse once apps depend on them.

## Decisions

1. **The Toaster stays in `MinervaProviders`, and the budget goes from 45 KB to 62 KB** (P5-1). `MinervaProviders` with i18n and query measured 59.7 KB gzip, and 43.4 KB without the Toaster. Rejected: letting each app add the Toaster, which is easy to forget and makes `toast.add` do nothing, and loading it later, which saves no download in total and can lose an early toast.
2. **A test file's ending decides where it runs** (P5-3). `*.test.ts` runs in Node, `*.test.tsx` in Chromium. Rejected: `*.browser.test.*`, where a component test with the wrong name fails in Node, and separate folders, which keep tests away from their source.
3. **`resetClientState()` clears one tab** (R8). It does not reach other open tabs, or `useState` in components still on the page. Rejected for now: telling other tabs through a `BroadcastChannel`, because the app would still have to move those tabs to its sign-in page.

## Consequences

- **Better:** toasts work in every app without setup. Tests need no configuration.
- **Worse:** an app that never shows a toast still downloads the Toaster, about 16 KB. A browser test without JSX still needs the `.tsx` ending.
- **Security and privacy:** after sign-out, data on screen in another tab stays visible until that tab is reloaded or closed. Apps end the session on the server and leave the signed-in pages (`docs/guides/stores.md`).
- Spec sections 9 and 12 are updated. The size script reports the providers against 62 KB, and it becomes a gate in Phase 8.

## Review

Decision 3, when an app is used on shared computers with several tabs open.
