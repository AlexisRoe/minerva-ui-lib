---
type: Decision Record
title: 0033. DESIGN.md is a guideline; values and component details live elsewhere
---

# 0033. DESIGN.md is a guideline; values and component details live elsewhere

- **Status:** Accepted, changed in part by [0045](0045-design-md-in-the-google-format.md): `DESIGN.md` shows the token values again, generated from `tokens.ts`
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** spec sections 0, 5 and 6.4, `docs/design/DESIGN.md`

## Context

`DESIGN.md` had 758 lines. It repeated token values up to four times and described about 50 components, which also have a page in Storybook. Three sources had to be changed for one colour, and they had begun to disagree.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Keep everything in DESIGN.md | One file explains all, also to an AI tool | Every change is made two to four times |
| B. A guideline with token names only | Nothing can drift | The file alone does not show a hex value |
| C. As B, with a small table of core colours | Useful on its own | A copy to keep up to date |

## Decision

We will use **B**. Each fact has one home:

- Which token or component, when and why: `DESIGN.md`
- Values: `packages/ui/src/lib/tokens.ts`, shown in Storybook Foundations
- One component: `packages/ui/docs/components/<name>.md`, shown in Storybook. Its measurements are in its code and tested by its stories.
- Reasons: the ADRs and `OPEN-QUESTIONS.md`

## Consequences

- **Better:** a designer can read the guideline in one go. A token change is one line.
- **Worse:** for exact values one has to open Storybook or `tokens.ts`.
- **Security and privacy:** none. The rules for hostile content stay in the spec, the component pages and the guideline.
- **Follow-up work:** none. Entries in older ADRs and in `OPEN-QUESTIONS.md` that say "DESIGN.md gains …" describe the file as it was. The old text is in the git history.

## Evidence

Before removal, each component entry was compared with its page, and missing rules moved there.

## Review

If people keep asking for values in the guideline.
