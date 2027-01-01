---
type: Decision Record
title: 0062. Documents have a header in the Open Knowledge Format
generated: { by: "claude-code/claude-opus-5-6", at: "2027-01-01T16:21:00Z" }
sources:
  - id: okf
    resource: https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md
    title: Open Knowledge Format, version 0.3
---

# 0062. Documents have a header in the Open Knowledge Format

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** Owner, in [issue #169](https://github.com/AlexisRoe/minerva-ui-lib/issues/169) and its spec
- **Related:** [0033](0033-one-home-for-each-design-fact.md), [0045](0045-design-md-in-the-google-format.md)

## Context

A person or an agent had to open a document to learn what it is about, whether it still counts, who wrote or confirmed it, and what it rests on. The Open Knowledge Format (OKF) is a folder of Markdown files with a YAML header that says this. Only `type` is required.[^okf]

## Options

| Option | For | Against |
| --- | --- | --- |
| A. No header | No work | Nothing can be found or checked without reading it all |
| B. A header of our own | Fits exactly | Nobody else's tools know it |
| **C. OKF 0.3** (chosen) | Small, open, and allows fields of our own. Google's DESIGN.md format accepts its fields too | Young: a version before 1.0 may change |

## Decision

We will use **C**, for every document in `docs/` and `packages/ui/docs/`. How to write one is in [Documentation](../guides/documentation.md#the-header-of-a-document).

1. **An accepted ADR may get a header, and its header may change.** Nothing else in it does. So ADRs name their sources only in the header, without footnotes.
2. **Nobody is invented.** Documents from before this decision have no `generated` and no `verified`, because nobody recorded it. An agent writes its own name and never a `human:` confirmation.
3. **Nothing is written twice by hand.** `pnpm generate` writes the header of each page of a component or of hooks from the words that also make `manifest.json`, and the one of `DESIGN.md`. Where a title is written by hand, the check compares it with the title of the page.
4. **`pnpm check:knowledge` is stricter than the format.** The format lets readers accept unknown types and missing headers. We are the writers, so both fail here. It reads YAML with the package `yaml`, a development dependency: a parser of our own would accept what others refuse.
5. **People never see the header by accident.** Storybook takes it off where it loads a page, and `scripts/release-notes.ts` before a release is published.
6. **The overview of `packages/ui/docs/` is a list now,** because OKF describes an `index.md` as headings with lists, not as tables.[^okf]

## Consequences

- **Better:** a tool can list what is current, and a check notices a document without a type or a footnote without a source.
- **Worse:** five more lines at the top of each page, also for apps that read `node_modules/minerva-ui-lib/docs/`. Agents read them each time.
- **Security and privacy:** names are GitHub names, and the check refuses an email address. The job that publishes a release no longer checks out the repository: it gets the text from a job that installs nothing.
- **Follow-up work:** none.

## Evidence

- Read on 1 January 2027: the specification of OKF, version 0.3.
- `@google/design.md` 0.5.0 on `DESIGN.md` with the new fields, run once from a temporary folder: 0 errors, 0 warnings.

## Review

When OKF publishes a new version, or after a year if no tool and no agent uses the headers.

[^okf]: Open Knowledge Format, version 0.3
