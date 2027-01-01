---
type: Design
title: Open questions
description: Questions about the design that nobody has decided yet, each with the default in use.
---

# Open questions

Only questions that nobody has decided yet. Each has a default, which the build uses until the owner decides.

**When a question is decided, delete its row.** The result goes to the component page, spec, token or code it concerns, with the reason beside it. Write an [ADR](../adr/0000-template.md) if it is hard to reverse. Earlier entries, such as "P4-1" in an old ADR, are in the git history of this file.

| Question | Default until decided |
| --- | --- |
| How big are the words of a badge in Chinese? `text-badge` is 10px, where the strokes of a character run together | As big as `text-caption`, 12px, in a line that stays 16px high. Only with `<html lang="zh">`, in `scripts/generate-css.ts` |
