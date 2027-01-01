---
type: Component
title: MetricsRow
description: "Two to four key figures at the start of a report or a result page: figures side by side between two rules, without a frame."
---

# MetricsRow

## What is it for?

Two to four key figures at the start of a report or a result page: figures side by side between two rules, without a frame. It also prints well.

## When should I use something else?

- One total with the smaller figures it is made of, or with a drawing: `StatCard`. Take it on an overview that people come back to, where each figure is a thing of its own. Take `MetricsRow` where the figures open a text and are read as one sentence.
- Figures with a line that shows how they changed: `Insights`.
- More than four figures, or the same figure for many teams: `Table`.
- Facts that are not figures, such as a sender or a date: `DescriptionList`.
- How far something is on a scale: `Meter`.
- One figure between things people can picture: `MetricsComparison`.

## How do I import it?

```tsx
import { Metric, MetricDescription, MetricLabel, MetricsRow, MetricValue } from 'minerva-ui-lib/minerva/metrics-row'
```

## Smallest working example

```tsx
<MetricsRow>
  <Metric>
    <MetricLabel>People who report</MetricLabel>
    <MetricValue>36 of 100</MetricValue>
    <MetricDescription>18 a year ago</MetricDescription>
  </Metric>
  <Metric>
    <MetricLabel>Time to an answer</MetricLabel>
    <MetricValue>3.8 hours</MetricValue>
    <MetricDescription>9.5 in January</MetricDescription>
  </Metric>
</MetricsRow>
```

## Parts, props and states

<!-- props: minerva/metrics-row -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `MetricsRow` | `<dl>` | Two to four key figures side by side, between two rules. Where there is little room, such as on a phone, they stand under each other. |
| `Metric` | `<div>` | One figure: a `MetricLabel`, a `MetricValue` and a `MetricDescription`, in this order. |
| `MetricLabel` | `<dt>` | What is counted, in a few words. It is set in capitals, so never put text from an email in it. |
| `MetricValue` | `<dd>` | The figure with its unit in words, such as "3.8 hours", formatted by the app for its language. |
| `MetricDescription` | `<dd>` | What the figure is compared with, or what it is a part of: "18 a year ago", "in 912 reported emails". |

<!-- /props -->

The row follows the width it gets, not the window. Below 576px the figures stand under each other, with a line between them. On paper they always stand side by side.

## How do I adapt it?

1. Leave out `MetricDescription` if there is nothing to compare with.
2. Format numbers with `Intl.NumberFormat` in the language of the page, and translate the whole value: "3,8 Stunden".
3. Long words get a hyphen where the browser knows the language, so set `lang` on the page. To choose the place yourself, put a soft hyphen in the word: `Bearbeitungs&shy;zeit`.
4. While the figures load, put a `Skeleton` in `MetricValue`. The names are known already.

## What must stay as it is, and why?

- Show totals of teams. Never rank, score or name an employee.
- Write the unit in words, in the value. "3.8" alone means nothing, and "36%" is harder to picture than "36 of 100".
- Give a figure no colour. More reports are neither good nor bad; the comparison says what changed.
- No buttons or links inside. The row is there to be read, also on paper.
- `MetricLabel` is in capitals. Text from an email never goes there.

## Keyboard and screen reader

- It is a list of names and values. Each name is read with its figure, then its comparison.
- The row takes no focus.
- In a contrast theme, the rules and lines stay.
