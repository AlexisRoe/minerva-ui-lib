---
type: Component
title: StepNumeral
description: "The number of a step: report, inspect, respond, or the steps of a lesson."
---

# StepNumeral

## What is it for?

The number of a step: report, inspect, respond, or the steps of a lesson.

## When should I use something else?

- A count: `Badge`.
- A value from a header: `Code`.

## How do I import it?

```tsx
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
```

## Smallest working example

```tsx
<ol>
  <li>
    <StepNumeral aria-hidden="true">1</StepNumeral> Read the sender address.
  </li>
</ol>
```

## Parts, props and states

<!-- props: minerva/step-numeral -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `StepNumeral` | `<span>` | The number of a step, one or two digits. In an `<ol>`, which counts by itself, add `aria-hidden="true"`. |

<!-- /props -->

It has no props of its own. All `<span>` props are passed on.

## How do I adapt it?

1. Beside a sentence, line both up on their text: `<li className="flex items-baseline gap-4">`.
2. Above a heading, for steps with a title and a sentence each, put the `<li>`s in a grid.

## What must stay as it is, and why?

- Put steps in an `<ol>`, so the order is there without seeing the numbers.
- One or two digits. The font is made for numerals, not for words.

## Keyboard and screen reader

- In an `<ol>` screen readers count by themselves, so add `aria-hidden="true"` and they don't read each number twice.
