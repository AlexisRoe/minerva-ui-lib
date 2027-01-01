---
type: Component
title: Slider
description: A number from a range where the rough position matters more than the exact figure, such as how long to keep emails.
---

# Slider

## What is it for?

A number from a range where the rough position matters more than the exact figure, such as how long to keep emails.

## When should I use something else?

- An exact number: `NumberField`.
- A few named steps: `RadioGroup`.

## How do I import it?

```tsx
import { Slider, SliderControl, SliderLabel, SliderValue } from 'minerva-ui-lib/components/slider'
```

## Smallest working example

```tsx
<Slider defaultValue={30} min={0} max={90} step={5}>
  <SliderLabel>Keep emails for (days)</SliderLabel>
  <SliderValue />
  <SliderControl />
</Slider>
```

## Parts, props and states

<!-- props: components/slider -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Slider` | `<div>` | A number from a range, where the rough position matters more than the exact figure. An array of two values makes a range with two thumbs. |
| `SliderLabel` | `<div>` | The slider's visible name. |
| `SliderValue` | `<output>` | The current number, formatted with the slider's `format`. |
| `SliderControl` | `<div>` | The track and its thumbs, which people drag. With two thumbs, name each one with `getAriaLabel`. |

Props of `Slider`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `Value` | | The number, when your app decides. An array of two makes a range. Needs `onValueChange`. |
| `onValueChange` | `(value: Value extends number ? number : Value, eventDetails: ChangeEventDetails) => void` | | Called with the new number, or the new range, at every step while dragging. |
| `onValueCommitted` | `(value: Value extends number ? number : Value, eventDetails: CommitEventDetails) => void` | | Called once, when dragging ends. Save here. |
| `defaultValue` | `Value` | | The number at first, when the slider keeps track itself. An array of two makes a range. |
| `min` | `number` | `0` | The lowest number. |
| `max` | `number` | `100` | The highest number. |
| `step` | `number` | `1` | The distance between two numbers people can choose. |
| `largeStep` | `number` | `10` | How far Page Up and Page Down go. |
| `format` | `Intl.NumberFormatOptions` | | How the number reads, such as a unit. The options of `Intl.NumberFormat`. |
| `name` | `string` | | Names the number when the form is sent. Inside a `Field`, set it there. |
| `disabled` | `boolean` | `false` | Switches the slider off. Write the reason beside it. |

Props of `SliderControl`:

| Prop | Type | What it does |
| --- | --- | --- |
| `getAriaLabel` | `(index: number) => string` | Names each thumb of a range for screen readers. Gets the position of the thumb: 0 or 1. |
| `getAriaValueText` | `(formattedValue: string, value: number, index: number) => string` | Puts the value of a thumb into words for screen readers, such as "30 days". |

<!-- /props -->

States as data attributes: `data-dragging`, `data-disabled`. Horizontal only.

The filled part is black in the light mode and white in the dark.

## How do I adapt it?

1. Use `format` for units: `format={{ style: 'unit', unit: 'day' }}`.
2. Save in `onValueCommitted`, which runs once when dragging ends, not in `onValueChange`.

## What must stay as it is, and why?

- Show the number with `SliderValue`. The position alone is hard to read.
- A range needs `getAriaLabel`, or screen readers cannot tell the two thumbs apart.

## Keyboard and screen reader

- Each thumb is a tab stop. The arrow keys move one step, Page Up and Page Down a large step, Home and End go to the limits.
- The target is larger than the 16 pixel thumb: 32 pixels, 44 on touch screens.
