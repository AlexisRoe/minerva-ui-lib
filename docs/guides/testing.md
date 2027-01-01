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
| That nothing else looks different | Ten screens, compared with their pictures in CI ([how to accept a new look](#accept-a-new-look)) | `tests/pictures/`, `scripts/lib/shots.ts` | `pnpm build:docs && pnpm check:pictures` |
| Documentation | The commands were run and the links open | | |

## 3. Rules

- **Name the test after the behaviour:** "refuses a link with a script", not "test 3".
- **Test what people notice.** Find things by role and name, not by class.
- **Check the exact error,** not only that something failed.
- **Never weaken, skip or delete a test** so that it passes. If a test is wrong, say so in the pull request.
- **Invented data only:** `example.com` addresses, no real emails.
- `security/`, `cli/` and the app foundation keep at least 90% line coverage (`pnpm test:coverage`).

## Accept a new look

CI compares ten screens with `tests/pictures/` and fails for a single different pixel. The log names the screen, and how much differs. **Not on purpose? Fix the change.** On purpose:

1. Take the new pictures from the failed run. They are kept for five days.

   ```bash
   rm -rf /tmp/pictures
   gh pr checks <number>   # the address of "Verify" holds the number of the run
   gh run download <run> --name pictures --dir /tmp/pictures
   ```

2. **Look at every picture** in `/tmp/pictures/new/`. `/tmp/pictures/differences/` marks each changed pixel red. A change you did not expect is a bug.
3. Copy them, commit, push. CI is green now.

   ```bash
   cp /tmp/pictures/new/*.png tests/pictures/
   git add tests/pictures && git commit -m "test(pictures): accept the new look of <what>"
   ```

4. Say in the pull request which screens changed, and why.

- **Never take them from your own computer.** Fonts look different there, so CI would fail.
- **`main` changed the same screen?** Git cannot merge pictures, and CI does not start while there is a conflict. Merge `main`, take its pictures, and push. CI then fails for what your change adds: start again at step 1.

  ```bash
  git merge origin/main
  git checkout --theirs tests/pictures && git add tests/pictures
  ```

- **`main` is red after two merges?** Each pull request was green alone, and together they look different. Do the same in a new pull request, with the run on `main`.
- **Another screen, or another size:** change `screens` in `scripts/lib/shots.ts`, at most ten. CI fails for the missing picture and offers it. Delete the picture of a screen you remove.
- **From a fork:** the download holds whatever that pull request wrote. Open nothing but the PNG files, and copy no others.

How *apps* test with this library is in the [package docs](../../packages/ui/docs/guides/testing.md).
