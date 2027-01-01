---
type: Component
title: MetricsBar
description: Places one figure between things people can picture.
---

# MetricsBar

## What is it for?

Places one figure between things people can picture. "You stand out among 84,000 people" means little alone; between a town and a big city it does. There is a scale (`MetricsBar`), a ruled list (`MetricsList`), and both together (`MetricsComparison`).

## When should I use something else?

- A part of a fixed scale, such as a full mailbox: `Meter`.
- Several figures of your own side by side: `MetricsRow`, or a `BarChart`.
- Change over time: `LineChart`.
- A value that people set by hand: `Slider`.

Take `MetricsComparison` if you are not sure. Take the list alone where there is little room, and the scale alone only where the exact numbers do not matter: it leaves names out when they have no room.

## How do I import it?

```tsx
import { MetricsBar, MetricsComparison, MetricsList } from 'minerva-ui-lib/minerva/metrics-bar'
```

## Smallest working example

```tsx
<MetricsComparison
  value={84_000}
  label="You"
  rowLabel="You stand out among"
  scale="log"
  landmarks={[
    { name: 'A village', shortName: 'Village', value: 1_000 },
    { name: 'A town', shortName: 'Town', value: 20_000 },
    { name: 'A big city', shortName: 'City', value: 1_000_000 },
    { name: 'The whole world', shortName: 'World', value: 8_000_000_000 },
  ]}
/>
```

## Parts, props and states

<!-- props: minerva/metrics-bar -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `MetricsBar` | `<div>` with `<svg>`s and a hidden `<ol>` | Places one value on a line between things people can picture. Screen readers hear the same as a list. Names without room are left out, so prefer `MetricsComparison`, which also shows the list. |
| `MetricsList` | `<ol>` | All landmarks from small to large, with the value as the reversed row at its place. |
| `MetricsComparison` | `<div>` with the scale and an `<ol>` | The scale and the list from the same data. Where it is narrow, such as on a phone, only the list shows. Screen readers always hear the list alone. |

Props of `MetricsBar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | The figure to place. What is no number is shown as "no value". |
| `label` | `string` | required | Names the value in one or two words, such as "You". |
| `landmarks` | `readonly Landmark[]` | required | What to compare with, in any order. Five are easy to read, and more than eight are too many for a scale. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit. |
| `scale` | `'linear' \| 'log'` | `'linear'` | `linear` starts at zero, or at the lowest figure below it. `log` is for figures from thousands to billions on one line: each step is ten times the one before. Gaps in the line show the steps, and a sentence says so. It throws an error for zero and less. |

Props of `MetricsList`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | The figure to place. What is no number is shown as "no value". |
| `label` | `string` | required | Names the value in one or two words, such as "You". |
| `landmarks` | `readonly Landmark[]` | required | What to compare with, in any order. Five are easy to read, and more than eight are too many for a scale. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit. |
| `rowLabel` | `string` | | Longer words for the row of the value, such as "You stand out among". Left out, it is `label`. |

Props of `MetricsComparison`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | The figure to place. What is no number is shown as "no value". |
| `label` | `string` | required | Names the value in one or two words, such as "You". |
| `landmarks` | `readonly Landmark[]` | required | What to compare with, in any order. Five are easy to read, and more than eight are too many for a scale. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit. |
| `scale` | `'linear' \| 'log'` | `'linear'` | `linear` starts at zero, or at the lowest figure below it. `log` is for figures from thousands to billions on one line: each step is ten times the one before. Gaps in the line show the steps, and a sentence says so. It throws an error for zero and less. |
| `rowLabel` | `string` | | Longer words for the row of the value, such as "You stand out among". Left out, it is `label`. |

<!-- /props -->

- **Order:** you may pass the landmarks in any order. The value stands after a landmark that is equal to it.
- **Outside the landmarks:** a smaller or larger value extends the scale, and is the first or last row of the list.
- **Where the scale starts:** a `linear` scale contains zero. A `log` scale starts at 1, or lower if a figure is smaller, and ends at a power of ten.
- **What is filled:** the line from zero to the value, so a value below zero fills it to the left. A `log` scale has no zero and is filled from its start.
- **Steps:** gaps in the line of a `log` scale show where each step of ten times ends. With more than 24 steps they are left out.
- **Names on the scale** never cover each other. They move to a second line, and are left out if that is full too. A shorter mark stays, and the list has every name. A name that is wider than half of the scale is cut.
- **No usable number,** such as `NaN`: the row says "no value" and stands at the end, and the scale leaves it out.
- **Width:** `MetricsComparison` shows its scale from 448px on. It follows the width it gets, not the window.

## How do I adapt it?

1. Set `format` for a unit or a percentage: `format={{ style: 'unit', unit: 'kilometer' }}`. Figures are written in the language of the page.
2. Choose `scale="log"` if the largest figure is a thousand times the smallest or more. On a linear scale the small ones would all stand at the start.
3. Can a figure be zero or less? Then use `linear`. A `log` scale throws an error that names the figure.
4. Give long names a `shortName` of one word.
5. Name the list yourself with `aria-label` on `MetricsList`.

## What must stay as it is, and why?

- Never leave out the sentence below a `log` scale. Without it, people read equal distances as equal amounts.
- Landmarks are things everybody knows. Never compare a person with colleagues, and never name one.
- No colour for good or bad. The place says how large something is, not what to think of it.
- Names are your own words. Text from an email never goes there.
- The component stores and sends nothing. If the value describes the visitor, keep it in the browser.

## Keyboard and screen reader

- Screen readers hear one list, from the smallest to the largest, with the value at its place. The scale is hidden from them, and `MetricsBar` alone has the same list as hidden text.
- Nothing takes the focus.
- In a contrast theme the line has an edge, its filled part is solid, and the row of the value has a frame.
- On paper, the scale and the list print black on white.
