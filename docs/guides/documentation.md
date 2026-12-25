# Documentation

People and AI agents read the same text. Write it once, for someone who does not know the code.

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
- One dark example per page is enough, as the last of the variants. If it is the same example, use `First.extend({ name: 'Dark', globals: { ground: 'night' } })`.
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
