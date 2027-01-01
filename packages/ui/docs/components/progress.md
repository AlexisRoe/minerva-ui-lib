---
type: Component
title: Progress
description: "Shows how far something has come that takes more than a few seconds: a file being checked, a lesson."
---

# Progress

## What is it for?

Shows how far something has come that takes more than a few seconds: a file being checked, a lesson.

## When should I use something else?

- A short wait without a known end: `Spinner`.
- Content that is about to appear: `Skeleton`.
- A value that was measured and does not move, or a rating: `Meter`.
- A number people set: `Slider`.
- A score for a person: don't. Minerva counts for teams, never for one person.

## How do I import it?

```tsx
import { Progress, ProgressLabel, ProgressValue } from 'minerva-ui-lib/components/progress'
```

## Smallest working example

```tsx
<Progress value={60}>
  <ProgressLabel>Checking the attachment</ProgressLabel>
  <ProgressValue />
</Progress>
```

## Parts, props and states

<!-- props: components/progress -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Progress` | `<div role="progressbar">` and the track | Shows how far something has come that takes more than a few seconds, such as a file being checked. |
| `ProgressLabel` | `<span>` | Names the bar. Without it, set `aria-label` on `Progress`. |
| `ProgressValue` | `<span>` | The number, formatted with the `format` of `Progress`. Empty while nobody knows the value. |

Props of `Progress`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number \| null` | required | How far it has come, from `min` to `max`. `null` while nobody knows. |
| `min` | `number` | `0` | Where the bar is empty. |
| `max` | `number` | `100` | Where the bar is full, such as the number of steps. |
| `format` | `Intl.NumberFormatOptions` | | How the number reads. The options of `Intl.NumberFormat`. Left out, it is a percentage. |
| `locale` | `Intl.LocalesArgument` | the app's language | The language the number is written in. |
| `getAriaValueText` | `(formattedValue: string, value: number \| null) => string` | | Puts the value into words for screen readers, such as "3 of 5 lessons". |

Props of `ProgressValue`:

| Prop | Type | What it does |
| --- | --- | --- |
| `children` | `(formattedValue: string \| null, value: number \| null) => React.ReactNode` | A function that writes the number yourself, such as "3 of 5". Left out, it follows `format`. |

<!-- /props -->

States: `data-indeterminate`, `data-progressing`, `data-complete`.

## How do I adapt it?

1. For steps: `<Progress value={3} max={5} getAriaValueText={() => '3 of 5 lessons'}>`, with the same words on screen: `<ProgressValue>{() => '3 of 5'}</ProgressValue>`.
2. Without room for a label, set `aria-label` on `Progress`.

## What must stay as it is, and why?

- Give it a name, visible or not.
- Show true progress. If you don't know it, use `null` and not a bar that creeps on its own.
- Say in words when it is done or has failed. The bar only stops.
- The track stays darker than a divider, so people see where the bar ends.

## Keyboard and screen reader

- It takes no focus.
- Screen readers read the name and the value. Without a value they say "In progress".
- Reduced motion: the bar does not pulse, and a bar without a value is drawn at half strength.
