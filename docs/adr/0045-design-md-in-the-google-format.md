---
type: Decision Record
title: 0045. DESIGN.md follows Google's DESIGN.md format, with generated tokens
sources:
  - resource: https://github.com/google-labs-code/design.md/blob/326ec860e51fce0241ce4d750df0fe880a374759/docs/spec.md
    title: "Google Labs: the DESIGN.md specification"
---

# 0045. DESIGN.md follows Google's DESIGN.md format, with generated tokens

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Owner, 25 December 2026: "look into https://github.com/google-labs-code/design.md and update the DESIGN.md in the project accordingly, document that you used this official ressource"
- **Related:** Changes [0033](0033-one-home-for-each-design-fact.md) in part: `DESIGN.md` carries values again, but generated

## Context

Google Labs publishes a format for a file that describes a design to AI agents: tokens as YAML, then text in named sections with a fixed order. Our `DESIGN.md` had the text but no values, since [0033](0033-one-home-for-each-design-fact.md) removed copies that had drifted apart. An agent that reads only this file could not see a colour.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Keep our own structure | No work | Tools that know the format find no tokens |
| B. The format, with tokens written by hand | Simple | A second home for every value, which 0033 ended |
| **C. The format, with tokens generated from `tokens.ts`** (chosen) | The file is complete by itself and cannot drift | One more generated part |

## Decision

We will use **C**.

1. `scripts/generate-design.ts` writes the front matter from `tokens.ts`. `pnpm generate` runs it, and `pnpm check:generated` fails when it is stale.
2. The first ten sections have the names and the order of the format. Accessibility, Build a screen, Pictures and logo, and Origin follow as sections of our own, which the format allows.
3. The tokens are the semantic ones, under `light` and `dark`, because components use only those. The palette stays in `tokens.ts`.
4. Component tokens are declared as omitted. A component's measurements have their home in its code and its page (0033).
5. `tokens.ts` gets `motion`, because the format has a place for durations and ours stood only in the text and in classes.

The format calls the tokens in the file normative. Here `tokens.ts` is, and the file shows a copy.

## Consequences

- **Better:** one file tells an agent the look, the values and the reasons.
- **Worse:** the front matter is long, and people scroll past it. The format is an `alpha` version and may change.
- **Security and privacy:** none. The official linter is not a dependency: it brings a chain of packages for one file. Our tests check the order of the sections and the durations.
- **Follow-up work:** none.

## Evidence

- Read on 25 December 2026: the [specification](https://github.com/google-labs-code/design.md/blob/326ec860e51fce0241ce4d750df0fe880a374759/docs/spec.md), the README and `PHILOSOPHY.md` at commit `326ec86`. The project is licensed under Apache-2.0. We follow the format and copied none of its text.
- `@google/design.md` 0.5.0, run once from a temporary folder: 0 errors, 0 warnings. To repeat it: `npx @google/design.md@0.5.0 lint docs/design/DESIGN.md`.

## Review

When the format leaves `alpha`, or changes its sections.
