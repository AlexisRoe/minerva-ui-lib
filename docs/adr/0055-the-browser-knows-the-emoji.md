---
type: Decision Record
title: 0055. The browser's list says which emoji may contain hidden characters
---

# 0055. The browser's list says which emoji may contain hidden characters

- **Status:** Accepted, changed in part by [0056](0056-a-place-for-each-selector-and-sixteen-in-one-letter.md)
- **Date:** 2026-12-26
- **Decided by:** Follows from the task and requirements R1 to R5 of [#132](https://github.com/AlexisRoe/minerva-ui-lib/issues/132). The owner accepts it by merging the pull request
- **Related:** [0025](0025-amber-hidden-character-marker.md), [0026](0026-frontend-renders-backend-judges.md)

## Context

`UntrustedText` marks characters nobody can see. Many ordinary emoji are built with them: a joiner (U+200D) in 👩‍💻, tag characters in the flag of England. The old rule kept a joiner between any two pictographs. It marked heart on fire and every joined emoji with a skin tone, and it let any chain of pictographs through. Tag characters can carry a whole hidden message, so an exception must be exact.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. A rule by hand: selectors and skin tones before a joiner, three flags | Small, fast everywhere | Lets combinations through that are no emoji |
| B. Our own list | Exact, the same everywhere | A large table in every app, to be updated each year |
| **C. The browser's list, `\p{RGI_Emoji}`** (chosen) | Exact, no table | Depends on the browser's version of Unicode. Slow in Safari |

## Decision

We will use **C**. The `v` flag it needs is part of ES2024, the version this library is built for.

1. A hidden character passes only inside a match of that list. Everything else keeps its marker, also right beside an emoji.
2. The list is asked only where a joiner, a selector, a skin tone or a tag follows an emoji, and at most 1,000 times for a text. After that everything is marked, so an attacker gains nothing by filling a text.
3. `hiddenCharacters`, which `UntrustedUrl` uses, follows the same rule, and so also reports a variation selector that belongs to no such emoji.

## Consequences

- **Better:** harmless subjects look harmless, whatever the skin tone. Chains of pictographs that are no emoji are marked now.
- **Worse:** an emoji newer than the browser gets a marker until the browser is updated. If a server and a browser know different versions, they render such an emoji differently. Incomplete spellings, such as a heart on fire without U+FE0F, had no marker before and get one now.
- **Security and privacy:** a variation selector alone still has no marker in `UntrustedText`, as before. Nothing is stored or sent.
- **Follow-up work:** none.

## Evidence

`packages/ui/src/security/emoji.test.tsx` checks all 3,953 recommended emoji of Unicode 17.0 and random mixes. The same list was checked by hand in Chromium 161 and WebKit 27.2. Matching the list at every place took WebKit 1.1 seconds for 100,000 hostile characters. With rule 2 it takes at most 0.02, and the old rule took 0.006.

## Review

When Safari is fast at this, rule 2 can go. When people report markers on incomplete spellings from real emails.
