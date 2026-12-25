# Open questions

Only questions that nobody has decided yet. Each has a default, which the build uses until the owner decides.

**When a question is decided, delete its row.** The result goes to the component page, spec, token or code it concerns, with the reason beside it. Write an [ADR](../adr/0000-template.md) if it is hard to reverse. Earlier entries, such as "P4-1" in an old ADR, are in the git history of this file.

| Question | Default until decided |
| --- | --- |
| The exact colours of the five states, on both grounds | Chosen for contrast by the build: `info`, `success`, `warning`, `error` and `suspicious` in `tokens.ts` |
| The dark values: ground, cards, supporting text and the grey of the hard shadow | Chosen by the build. The owner's pictures show the light mode only |
| Devices without Arial Black, such as Android and Linux | They show the headline in their bold sans. No font is delivered |
