---
type: Component
title: Meter
description: "Shows a measured value on a fixed scale: how strongly a browser protects, how much of a mailbox is full, a rating of 3 out of 5."
---

# Meter

## What is it for?

Shows a measured value on a fixed scale: how strongly a browser protects, how much of a mailbox is full, a rating of 3 out of 5.

## When should I use something else?

- A task that is running: `Progress`.
- A number people set: `Slider`.
- One number that matters on its own: `StatCard`.
- One number between things people know, such as a town and a city: `MetricsComparison`.
- Safe or suspicious: never. A verdict is written in words.
- A score for a person: don't. Minerva counts for teams, never for one person.

## How do I import it?

```tsx
import { Meter, MeterLabel, MeterValue } from 'minerva-ui-lib/components/meter'
```

## Smallest working example

```tsx
<Meter value={86}>
  <MeterLabel>Protection</MeterLabel>
  <MeterValue />
</Meter>
```

## Parts, props and states

<!-- props: components/meter -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Meter` | `<div role="meter">` and the track | Shows a measured value on a fixed scale, such as how strongly something protects. |
| `MeterLabel` | `<span>` | Names the meter. Without it, set `aria-label` on `Meter`. |
| `MeterValue` | `<span>` | The number, formatted with the `format` of `Meter`. |

Props of `Meter`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | What was measured, from `min` to `max`. A value outside is drawn and read as the nearest end. |
| `min` | `number` | `0` | The lowest value there is. |
| `max` | `number` | `100` | The highest value there is, such as the best rating. |
| `segments` | `number` | | Draws this many equal steps instead of one bar, for a rating such as 3 of 5. Usually the same number as `max`. |
| `format` | `Intl.NumberFormatOptions` | | How the number reads. The options of `Intl.NumberFormat`. Left out, it is a percentage. |
| `locale` | `Intl.LocalesArgument` | the app's language | The language the number is written in. |
| `getAriaValueText` | `(formattedValue: string, value: number) => string` | | Puts the value into words for screen readers, such as "3 of 5". |
| `render` | element or function | | Renders another element. Use `<span />` inside a button or a paragraph, where a `<div>` is not allowed. |

Props of `MeterValue`:

| Prop | Type | What it does |
| --- | --- | --- |
| `children` | `(formattedValue: string, value: number) => React.ReactNode` | A function that writes the number yourself, such as "3 of 5". Left out, it follows `format`. |

<!-- /props -->

## How do I adapt it?

1. For a rating: `<Meter value={3} max={5} segments={5} getAriaValueText={() => '3 of 5'}>`, with the same words on screen: `<MeterValue>{() => '3 of 5'}</MeterValue>`.
2. Without room for a label, set `aria-label` on `Meter`.
3. Set the width with `className`, such as `className="w-24"`.
4. Inside a button, the button's own text is all that screen readers hear. Say the value there, and hide the drawing: `<Meter value={3} max={5} segments={5} render={<span />} aria-hidden="true" />`.

## What must stay as it is, and why?

- Give it a name, visible or not.
- It has one colour. Red, amber or green would turn a number into a verdict, and not everybody can tell them apart.
- The track stays darker than a divider, so people see where the scale ends.
- Up to about ten steps. With more, nobody counts them: leave out `segments`.

## Keyboard and screen reader

- It takes no focus.
- Screen readers read the name and the value, a percentage unless you say otherwise.
- With forced colours, such as Windows contrast themes, the filled part is solid, and the rest an outline.
