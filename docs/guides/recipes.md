---
type: Guide
title: Recipes for changing the library
description: Which files to touch for each kind of change, what to run, and what the pull request has to prove.
---

# Recipes for changing the library

Which files to touch, what to run, and what the pull request has to prove. For every recipe: branch, tests first, `pnpm verify`, as in [Tasks and pull requests](tasks-and-pull-requests.md).

Paths without a folder start at `packages/ui/`.

## Add a variant

Only if the design has it, or the owner decided it. A variant that one app wants is not enough.

1. `src/components/<name>.tsx`: add it to the variant type and to the classes. Semantic tokens only.
2. JSDoc: say when people use it, not how it looks.
3. `docs/components/<name>.md`: when to take it, and when another one.
4. `apps/docs/src/components/<Name>.stories.tsx`: one story for it.
5. Two colours meet that did not meet before? Add the pair to `contrastPairs` in `src/lib/tokens.ts`.

**Run:** `pnpm generate`, `pnpm check:contrast`, `pnpm test --project storybook`.
**Proof:** the story's test, and a picture on both grounds.

## Add a component

First ask whether existing parts can do it ([Adapting components](../../packages/ui/docs/adapting.md)). Made for Minerva only? Then `minerva/` replaces `components/` everywhere below.

1. `src/components/<name>.tsx`. Start from shadcn's Base UI version, and name it with its version in the comment at the top. Set `data-slot` on each part, pass `className` and `ref` on.
2. `package.json`: an entry in `exports`, in alphabetical order.
3. Its words: `src/i18n/ui.en.ts`.
4. `docs/components/<name>.md`: copy the eight headings of `button.md`, with `<!-- props: components/<name> -->` and `<!-- /props -->` around an empty table. `pnpm generate` writes its header.
5. `apps/docs/src/components/<Name>.stories.tsx` and `<Name>.mdx`: every variant and state, keyboard use in a `play` function, and `grounds` if it is for one ground only.
6. New Lucide icons: the table in `THIRD-PARTY-NOTICES.md`.

**Run:** `pnpm generate`, `pnpm check:examples`, `pnpm test`, `pnpm build && pnpm check:package --write && pnpm check:consumer`. Read the diff of `package-files.txt`: only the new component's files.
**Proof:** the tests, keyboard use, pictures at 320px and 1280px on each ground it allows.

It shows text from an email? Read the [security checklist](security-checklist.md) first, and use the parts from `src/security/`.

## Add a hook

First ask whether CSS, React itself or a component can do it. A hook that one app wants is not enough.

1. `src/hooks/use-<name>.ts`: a comment for the hook, each argument (`@param`), what it returns (`@returns`) and each field of its types. Taken from somewhere? Name the source in a comment at the top, and add its licence to `THIRD-PARTY-NOTICES.md`.
2. `package.json`: an entry in `exports`, in alphabetical order.
3. `docs/hooks/<group>.md`: what it is for, what else to use, the smallest example, and `<!-- hook: use-<name> -->` with `<!-- /hook -->`.
4. `apps/docs/src/hooks/<Group>.stories.tsx`: a demo that works with the keyboard. Its export has the name of the hook, `UseName`.
5. `tests/browser/hooks/<group>.test.tsx`. It starts a listener, a timer or an observer? Then also a line in `cleanup.test.tsx`.

**Run:** `pnpm generate`, `pnpm check:examples`, `pnpm test`, `pnpm build && pnpm check:package --write && pnpm check:consumer`.
**Proof:** the tests, and the demo.

## Change a token

1. `src/lib/tokens.ts`. Nowhere else.
2. A new value needs a decision by the owner. Not decided yet: take the closest token and add a row to [OPEN-QUESTIONS.md](../design/OPEN-QUESTIONS.md).
3. A new token needs a role in words, and its pairs in `contrastPairs`.

**Run:** `pnpm generate`, `pnpm check:contrast`, then `pnpm build:docs && pnpm screenshots`, and look at the pictures. CI then fails at the screens that changed: [accept the new look](testing.md#accept-a-new-look).
**Proof:** the output of the contrast check, and a picture before and after.

Take an existing token before you add one: two names for the same value are one too many.

Renaming or removing a token breaks apps. It needs `!` in the title of the pull request.

## Add an icon

1. `src/icons/index.tsx`: import it from `lucide-react`, export it as `<Name>Icon`, in alphabetical order.
2. `docs/components/icons.md`: what it means. One meaning for each icon.
3. The table in `THIRD-PARTY-NOTICES.md`.

**Run:** `pnpm generate`, `pnpm test`.
**Proof:** the icon page in Storybook shows it.

The app icons, such as the one in the browser tab, are something else: `pnpm icons`.

## Add a language

1. `src/i18n/ui.<language>.ts`: copy `ui.en.ts`, type it as `UiStrings`, and translate. A missing key is then a type error. Some languages need more plural forms than English: take `UiStringsWithMany` for one with a form for millions.
2. `src/i18n/index.ts`: add it to `uiStrings`.
3. `docs/guides/i18n.md`: list it. Does the browser take the code for another country's, as `pt` for Brazil? Then `src/lib/locale.ts` names the right one.
4. `apps/docs/.storybook/languages.ts`: add it to the switch in the toolbar.
5. A test that a component shows the new words.

**Run:** `pnpm typecheck`, `pnpm test`.
**Proof:** somebody who speaks the language has read it, and names it in the pull request. Pictures of `Pagination` and `Dialog` at 320px, because words get longer.

## Update a component from shadcn

The comment at the top of a component names the version it came from.

1. Compare that version with the new one in shadcn's repository. Read the changes. **Don't run their command line tool here:** it overwrites files and adds packages.
2. Take over what fixes something or helps people who use a keyboard or a screen reader. Keep our tokens and our deviations.
3. Change the version in the comment. Name each new deviation with its reason.

**Run:** `pnpm test --project storybook`, `pnpm build && pnpm check:consumer`.
**Proof:** what changed for people, or "nothing visible", with pictures.
