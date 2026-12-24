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
- These comments show up in the editor and in Storybook, so they mention nothing that only this repository knows, such as numbers of specs or ADRs.
- A normal `/* … */` comment is for people who change the code. It says **why** something unusual is there.

## Component pages

Each component has one page, `packages/ui/docs/components/<name>.md`. Storybook shows it, and it ships with the package. Keep the eight questions and their order, as in [`button.md`](../../packages/ui/docs/components/button.md). Values belong in `tokens.ts` and general rules in `DESIGN.md` ([ADR 0033](../adr/0033-one-home-for-each-design-fact.md)).

## Stories

A story answers "when do I use this?" for one variant.

- Start with the use people need most. Then one story for each variant that has its own purpose.
- One or two sentences above it: the likely use, not how it looks. "For an action that cannot be undone", not "A red button".
- The code shown should be worth copying.
- Real words from Minerva's world, invented people, `example.com`.
- A story that only tests something stays out of the page, and still runs as a test.

## Markdown

- **The first sentence says what the page is for.** Then the most needed thing.
- Short sentences and plain words. Explain a technical term where it first appears.
- One heading level at a time, with headings that make sense alone. Tables for comparing, lists for steps.
- Name files with their path, and link them relatively. Give each code block its language.
- Every fact has one home. Link to it, don't copy it.
- Describe pictures in their alternative text. An agent and a blind reader see only that.
