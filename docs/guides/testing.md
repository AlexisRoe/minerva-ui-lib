---
type: Guide
title: Testing
description: How to list the cases of a change, and which test proves each one.
---

# Testing

**Think of the cases before you write the feature.** A task is done when something proves it, not when the code exists.

## 1. List the cases

Write them down before the first line of code, in the spec or the pull request:

| Kind | Ask yourself | Example: a field for an email address |
| --- | --- | --- |
| **Happy path** | What do people do when all goes well? | Type an address, send, see "Saved" |
| **Expected errors** | What can go wrong, and what do people see then? | No `@`: "Check this: …" at the field. The server fails: the text stays |
| **Edge cases** | Empty, one, very many, very long, the limits? | Empty, 254 characters, pasted with spaces |
| **Hostile input** | What would an attacker put here? | A right-to-left override, a look-alike domain, markup |
| **Other ways to use it** | Keyboard, screen reader, 320px, dark mode, reduced motion? | The error is read aloud |

## 2. Write the tests

They fail first. Then build until they pass. A bug starts with a test that shows it.

| What changed | Proof | Where | Run |
| --- | --- | --- | --- |
| A function, a rule, a script | Unit test in Node | `*.test.ts` beside the file, or `tests/` | `pnpm test --project unit` |
| A component | A story with a `play` function. axe runs on every story. | `apps/docs/src/` | `pnpm test --project storybook` |
| Providers, router, stores | Integration test in Chromium | `packages/ui/tests/browser/` | `pnpm test --project browser` |
| Contrast themes and printing | `media.test.tsx`, which sets both in Chromium | `packages/ui/tests/browser/` | `pnpm test --project browser` |
| What an app gets: exports, presets, CSP, size | End-to-end, in a real app | `apps/consumer` | `pnpm build && pnpm check:consumer` |
| `init`, its templates, `doctor` | Unit test, and a new app in an empty folder | `packages/ui/src/cli/` | `pnpm build && pnpm check:init` |
| Colours | Contrast check | `contrastPairs` in `tokens.ts` | `pnpm check:contrast` |
| How something looks | Screenshots on both grounds, at 320px and 1280px, in the pull request | | |
| Documentation | The commands were run and the links open | | |

## 3. Rules

- **Name the test after the behaviour:** "refuses a link with a script", not "test 3".
- **Test what people notice.** Find things by role and name, not by class.
- **Check the exact error,** not only that something failed.
- **Never weaken, skip or delete a test** so that it passes. If a test is wrong, say so in the pull request.
- **Invented data only:** `example.com` addresses, no real emails.
- `security/`, `cli/` and the app foundation keep at least 90% line coverage (`pnpm test:coverage`).

How *apps* test with this library is in the [package docs](../../packages/ui/docs/guides/testing.md).
