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

It has no props of its own. All `<span>` props are passed on.

## How do I adapt it?

1. Place it with the layout around it.

## What must stay as it is, and why?

- Put steps in an `<ol>`, so the order is there without seeing the numbers.
- One or two digits. The font is made for numerals, not for words.

## Keyboard and screen reader

- In an `<ol>` screen readers count by themselves, so add `aria-hidden="true"` and they don't read each number twice.
