---
type: Component
title: Badge
description: 'A short label on a thing: a category, a count, or a state in words, such as "In quarantine".'
---

# Badge

## What is it for?

A short label on a thing: a category, a count, or a state in words, such as "In quarantine".

## When should I use something else?

- Something people can press: `Button`, or a `Link`.
- A sentence, or a reason: text.
- A form error: `Field`.

## How do I import it?

```tsx
import { Badge } from 'minerva-ui-lib/components/badge'
```

## Smallest working example

```tsx
<Badge variant="secondary">In quarantine</Badge>
```

## Parts, props and states

<!-- props: components/badge -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'outline' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'suspicious'` | `'default'` | How much it stands out, or which state it names. A state always needs the word too, such as "Suspicious". `success` is for something that worked, never for an email that looks safe. |
| `render` | element or function | | Renders another element, such as `<li>`. |

<!-- /props -->

Other props go to the `<span>`. Data attribute: `data-variant`.

## How do I adapt it?

1. Use `secondary` for most badges, `default` for the one that should be seen first, and `outline` for a category or a plain fact, such as a version.
2. For a state, use `info` (in progress, good to know), `success` (it worked), `warning` (waiting, needs care), `error` (failed) or `suspicious` (may be an attack).
3. An icon inside is 10px. Give it `aria-hidden="true"`; the words carry the meaning.

## What must stay as it is, and why?

- The word names the state, such as "Suspicious", and the reason stands beside the badge. Many people miss a colour, and a colour alone sounds more certain than a finding is (ADR 0044).
- `suspicious` shows a verdict of the backend. Never work it out in the page.
- `success` says that a step worked, such as "Released" or "Connected". Never use it for an email that looks safe: a missed attack would carry a green mark.
- Text from an email keeps its own letters in a badge if it goes through `UntrustedText`. Capitals would hide look-alikes.
- Keep it to one to three words. A badge does not wrap.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text, so its words must make sense on their own: "3 new", not "3".
