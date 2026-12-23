# Progress

## What is it for?

Shows how far something has come that takes more than a few seconds: a file being checked, a lesson.

## When should I use something else?

- A short wait without a known end: `Spinner`.
- Content that is about to appear: `Skeleton`.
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

| Part | Renders | Notes |
| --- | --- | --- |
| `Progress` | `<div role="progressbar">` and the track | `value`: a number, or `null` while nobody knows. `min` (0), `max` (100), `format`, `locale` (the app's language), `getAriaValueText`. |
| `ProgressLabel` | `<span>` | Names the bar. |
| `ProgressValue` | `<span>` | The number. Pass a function as children to write it yourself. |

States: `data-indeterminate`, `data-progressing`, `data-complete`.

## How do I adapt it?

1. For steps: `<Progress value={3} max={5} getAriaValueText={() => '3 of 5 lessons'}>`, with the same words on screen: `<ProgressValue>{() => '3 of 5'}</ProgressValue>`.
2. Without room for a label, set `aria-label` on `Progress`.

## What must stay as it is, and why?

- Give it a name, visible or not.
- Show true progress. If you don't know it, use `null` and not a bar that creeps on its own.
- Say in words when it is done or has failed. The bar only stops.
- The track stays darker than a divider, so people see where the bar ends.
- Never violet. On Midnight that marks the step Minerva suggests.

## Keyboard and screen reader

- It takes no focus.
- Screen readers read the name and the value. Without a value they say "In progress".
- Reduced motion: the bar does not pulse, and a bar without a value is drawn at half strength.
