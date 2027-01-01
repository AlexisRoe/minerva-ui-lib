---
type: Decision Record
title: 0059. The modes are called light and dark, and EyebrowPill is Eyebrow
---

# 0059. The modes are called light and dark, and EyebrowPill is Eyebrow

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** The owner, 26 December 2026
- **Related:** [0044](0044-bold-black-and-white.md), [0053](0053-the-ground-before-the-app-starts.md), [0057](0057-what-is-public.md), [#127](https://github.com/AlexisRoe/minerva-ui-lib/issues/127)

## Context

Three names came from the first design and no longer said what they mean. `paper` and `night` are the light and the dark mode. `EyebrowPill` is no pill any more, and its variant `sunken` has an edge. From 1.0.0 on, a new name needs a new major version.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Rename before 1.0.0 | Names people know. `outline` is what `Badge` and `Toggle` say too | Apps have to change them once |
| B. Keep them | No work for apps | Every newcomer has to learn them, for as long as the library lives |
| C. Accept both for a while | Nothing breaks | Two names for one thing in the CSS, the types and the docs |

## Decision

We will use **A**.

| Before | From 1.0.0 on |
| --- | --- |
| `data-ground="paper"`, `useGround('paper')` | `light` |
| `data-ground="night"`, `useGround('night')` | `dark` |
| `EyebrowPill` from `/minerva/eyebrow-pill` | `Eyebrow` from `/minerva/eyebrow` |
| `variant="sunken"` | `variant="outline"` |

These stay: the word "ground", `data-ground="system"`, the palette colours `paper`, `night` and `night-…`, `focus-ring-night`, and the exports of stories such as `OnPaper`. The colours are internal, and an export is part of the address of a story.

## Consequences

- **Better:** the names in code are the names people see in Storybook.
- **Worse:** `data-ground="night"` in the HTML of an app is no longer known, and the page is then light. TypeScript finds the old names in `useGround`, but not in HTML.
- **Security and privacy:** none.
- **Follow-up work:** the release notes of 1.0.0 list the old and the new names.

## Evidence

A search in fingerprint-me on 26 December 2026 found one use: `data-ground="paper"` in its `index.html`. It stays light even with the old name, because light is what the page has without a known ground. It uses neither `EyebrowPill` nor `useGround`.

## Review

None planned.
