---
type: Guide
title: Documentation
description: How documents, comments, component pages and stories are written.
sources:
  - id: okf
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format, version 0.3
---

# Documentation

People and AI agents read the same text. Write it once, for someone who does not know the code.

## The header of a document

Every document in `docs/` and `packages/ui/docs/` starts with a header in YAML, so that people and tools know what it is before they read it. The format is the Open Knowledge Format, version 0.3.[^okf] `pnpm check:knowledge` checks it ([ADR 0062](../adr/0062-documents-in-the-open-knowledge-format.md)).

A complete example:

```md
---
type: Guide
title: Testing
description: Which tests a change needs, and how to run them.
tags: [testing]
status: stable
generated: { by: "claude-code/claude-opus-5-6", at: "2027-01-01T12:00:00Z" }
verified: { by: "human:octocat", at: "2027-01-02T09:00:00Z" }
sources:
  - id: vitest-browser
    resource: https://vitest.dev/guide/browser/
    title: "Vitest: browser mode"
---

# Testing

Stories run in a real browser.[^vitest-browser]

[^vitest-browser]: Vitest: browser mode
```

| Field | Needed | What it says |
| --- | --- | --- |
| `type` | Always | What kind of document it is, from the list below |
| `title` | Usual | The same as the `#` title of the page |
| `description` | Usual | One sentence: what the document is about. A decision and release notes leave it out, because their title says it |
| `tags` | If useful | Words to find it by, as a list |
| `status` | If not `stable` | `draft`, `stable` or `deprecated`. Without it, the document is `stable` |
| `superseded_by` | If replaced | The document that counts now. The status is then `deprecated` |
| `generated` | In new documents | Who wrote the text, and when its content last changed |
| `verified` | If somebody did | Who confirmed the text, and when. One entry, or a list |
| `stale_after` | If known | The day on which somebody has to check it again. Never a guess |
| `sources` | If it has any | What the text is based on. See [Sources](#sources) |

Put quotation marks around a date, and around text with a colon and a space in it. Keep fields that you don't know.

| `type` | For |
| --- | --- |
| `Guide` | How to do something, or how something works |
| `Decision Record` | A file in `docs/adr/` |
| `Release Notes` | A version in `docs/releases/` |
| `Spec` | What is to be built, in `docs/specs/` |
| `Component` | The page of a component |
| `Hook` | The page of a group of hooks |
| `Design` | The mission, the design guidelines and their open questions |
| `Threat Model` | What can go wrong, and what stops it |
| `Article` | A story or background, to read and not to follow |

A new type goes into this table and into `scripts/lib/knowledge.ts`.

**What is different:**

- **Pages of components and hooks:** `pnpm generate` writes `type`, `title` and `description` from the text of the page, as in `manifest.json`. Other fields you write yourself, and it keeps them.
- **`DESIGN.md`:** the whole header is generated, by `scripts/generate-design.ts`.
- **`index.md`** lists what is in its folder: a heading, and below it `* [Title](page.md) - what it is about`. Only the one at the top of `docs/` and of `packages/ui/docs/` has a header, with `okf_version`.
- **`README.md` and `SKILL.md`** have none. Neither has a file outside the two folders.
- **Templates** bring the header along. Fill in every gap.

### Who is named

- **`generated` is who wrote the text. `verified` is who read it and confirms that it is right.** They are two different things, so nobody confirms by writing.
- **A person** is `human:` and the GitHub name, such as `human:octocat`. Never an email address: this repository is public.
- **An agent** is its tool and its model, such as `claude-code/claude-opus-5-6`.
- **An agent never enters a `human:` confirmation,** not even when a person asked for the text or merged it. That person adds it. An agent that rewrites a confirmed text changes `generated`; the old confirmation stays and counts no longer, because it is older.
- Older documents have neither field. Nobody wrote down who it was, so don't guess. Add `generated` when you change their content.
- A corrected typo or link does not change the date.

### Sources

List what a text takes from outside under `sources`, each with a short `id`. After the statement that rests on it, put a footnote with the same `id`, and at the end of the page a line that explains it, as in the example above. The check fails on a footnote without a source.

Links that only lead somewhere, such as to a settings page, are no sources.

## Comments in TypeScript

| What | Needs a JSDoc comment |
| --- | --- |
| Type, interface | Always: what it stands for |
| Prop, property, argument | Always: what it does for the caller, limits, what happens when it is left out. `@default` where there is one |
| Function, method, hook, component | One or two sentences: the intention or the use case |

**Say what it is for, never how it works inside.** The code shows how, and a comment about it goes stale.

```tsx
// Bad: repeats the types and the code
/** Takes a boolean and sets data-invalid on the root div. */
invalid?: boolean

// Good: tells the caller when and what for
/** Marks the field as wrong, for errors from the server or a form library. Shows `FieldError`. */
invalid?: boolean
```

- Arguments of a function get `@param name - what for`. An argument that is an object is documented on its type.
- A component says which element it renders with `@renders`, for example ``@renders `<nav>` ``.
- These comments show up in the editor and in Storybook, so they mention nothing that only this repository knows, such as numbers of specs or ADRs.
- A normal `/* … */` comment is for people who change the code. It says **why** something unusual is there.

## Component pages

Each component has one page, `packages/ui/docs/components/<name>.md`. Storybook shows it, and it ships with the package. Keep the eight questions and their order, as in [`button.md`](../../packages/ui/docs/components/button.md). Values belong in `tokens.ts` and general rules in the text of `DESIGN.md` ([ADR 0033](../adr/0033-one-home-for-each-design-fact.md)). Its front matter is generated.

### Props tables

`pnpm generate` writes them from the JSDoc, between `<!-- props: components/button -->` and `<!-- /props -->`. **Change the comment, never the table.** `pnpm check:generated` fails if a table is stale or a listed prop has no description.

Only props the library declares itself are listed. If a prop from HTML or Base UI matters to people, declare it again in our type with a comment, as `Button` does with `render`. Rules and data attributes that belong to no single prop stay as text below the table.

### Pages of hooks

`packages/ui/docs/hooks/` has one page for each group of hooks. `pnpm generate` writes the arguments, the result and the types from the comments, between `<!-- hook: use-counter -->` and `<!-- /hook -->`. The same rule holds: change the comment, never the table.

### Examples

`pnpm check:examples` type-checks every `tsx` and `ts` block. An example may leave out imports, and use names in lower case such as `email` for the reader's own data. A name with a capital letter must exist in the library, or be declared or imported in the example.

## Stories

A story answers "when do I use this?" for one variant.

- Start with the use people need most. Then one story for each variant that has its own purpose.
- One or two sentences above it: the likely use, not how it looks. "For an action that cannot be undone", not "A red button".
- "Show code" shows what `render` returns, so write the JSX there and not in a helper such as `<Variants />`.
- Real words from Minerva's world, invented people, `example.com`.
- A story that only tests something gets `tags: ['test-only']`. It stays off the page and still runs.
- One dark example per page is enough, as the last of the variants. If it is the same example, use `First.extend({ name: 'Dark', globals: { ground: 'dark' } })`.
- Name what people see: "Light", "Dark", "Open, dark". The words Paper and Midnight are gone; older exports such as `OnPaper` keep them only because of the next rule.
- Never rename the export of a story. It is part of its address, and tests use it.

## The switches in Storybook

The toolbar changes the ground, the language, the motion and the width.

- **"Longer words (test)"** stretches the library's words by about a third, with accents and brackets. A word without accents is not translated by the library, and a missing bracket means that a text is cut off. A real language gets its own entry in `apps/docs/.storybook/languages.ts`.
- **"Reduced motion"** shows the page to people who switched motion off.
- Try both when you change a component. To test one, give the story `globals: { language: 'en-XA' }` or `globals: { motion: 'reduce' }`.

## Markdown

- **The first sentence says what the page is for.** Then the most needed thing.
- Short sentences and plain words. Explain a technical term where it first appears.
- One heading level at a time, with headings that make sense alone. Tables for comparing, lists for steps.
- Name files with their path, and link them relatively. Give each code block its language.
- Every fact has one home. Link to it, don't copy it.
- Describe pictures in their alternative text. An agent and a blind reader see only that.

[^okf]: Open Knowledge Format, version 0.3
