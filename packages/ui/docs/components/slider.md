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

| Part | Notes |
| --- | --- |
| `Slider` | `value` and `onValueChange`, or `defaultValue`. `min`, `max`, `step`, `largeStep`, `format`, `name`, `disabled`. An array of two values makes a range. |
| `SliderLabel` | The visible name. |
| `SliderValue` | The current number, formatted with `format`. |
| `SliderControl` | The track and the thumbs. `getAriaLabel(index)` names each thumb of a range, `getAriaValueText` words the value. |

States as data attributes: `data-dragging`, `data-disabled`. Horizontal only.

The filled part is Ink on Paper and white on Midnight, never violet.

## How do I adapt it?

1. Use `format` for units: `format={{ style: 'unit', unit: 'day' }}`.
2. Save in `onValueCommitted`, which runs once when dragging ends, not in `onValueChange`.

## What must stay as it is, and why?

- Show the number with `SliderValue`. The position alone is hard to read.
- A range needs `getAriaLabel`, or screen readers cannot tell the two thumbs apart.
- Never violet. On Midnight that marks the step Minerva suggests.

## Keyboard and screen reader

- Each thumb is a tab stop. The arrow keys move one step, Page Up and Page Down a large step, Home and End go to the limits.
- The target is larger than the 16 pixel thumb: 32 pixels, 44 on touch screens.
