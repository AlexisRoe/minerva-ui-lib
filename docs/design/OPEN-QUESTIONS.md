# Open questions

Only questions that nobody has decided yet. Each has a default, which the build uses until the owner decides.

**When a question is decided, delete its row.** The result goes to the component page, spec, token or code it concerns, with the reason beside it. Write an [ADR](../adr/0000-template.md) if it is hard to reverse. Earlier entries, such as "P4-1" in an old ADR, are in the git history of this file.

| Question | Default until decided |
| --- | --- |
| The exact colours of the four states, on both grounds | Chosen for contrast by the build: `info`, `warning`, `error` and `suspicious` in `tokens.ts` |
| The dark values: ground, cards, supporting text and the grey of the hard shadow | Chosen by the build. The owner's pictures show the light mode only |
| A state for success | None. Say it in words, or with a `Toast` |
| Devices without Arial Black, such as Android and Linux | They show the headline in their bold sans. No font is delivered |
| The files of Inter, which no style uses any more | They stay in the package. Browsers do not load an unused font |
