---
type: Component
title: StatCard
description: "One figure and what it means: a total for a team, a week or a product."
---

# StatCard

## What is it for?

One figure and what it means: a total for a team, a week or a product.

## When should I use something else?

- Copy with a product view: `FeatureCard`.
- One figure with a line that shows how it changed: `Insights`. Take `StatCard` for a figure with its facts, or with a drawing of your own.
- Two to four key figures that open a report or a result page: `MetricsRow`. It has no frame and prints on one line.
- Several figures of the same kind, to compare: `Table`.
- Settings or actions: `Card`.

## How do I import it?

```tsx
import { StatCard, StatCardContent, StatCardDescription, StatCardFacts, StatCardHeader, StatCardTitle, StatCardValue } from 'minerva-ui-lib/minerva/stat-card'
```

## Smallest working example

```tsx
<StatCard>
  <StatCardHeader>
    <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
    <StatCardDescription>This month, all teams</StatCardDescription>
  </StatCardHeader>
  <StatCardContent>
    <StatCardValue>1,284</StatCardValue>
    <StatCardFacts>
      <li>312 this week</li>
      <li>41 today</li>
    </StatCardFacts>
  </StatCardContent>
</StatCard>
```

## Parts, props and states

<!-- props: minerva/stat-card -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `StatCard` | `<div>` | One figure and what it means: its name above a line, the number below. |
| `StatCardHeader` | `<div>` | Groups the title and the description. |
| `StatCardTitle` | `<div>` | What is counted. Make it a heading of the right level: `render={(props) => <h2 {...props} />}`. |
| `StatCardDescription` | `<p>` | A few words: the period, or what the figure is compared with. |
| `StatCardContent` | `<div>` | The part below the line: a `StatCardValue` and its facts, or a drawing. |
| `StatCardValue` | `<p>` | The figure, formatted by the app for its language. A line follows when something comes below it. |
| `StatCardFacts` | `<ul>` | What the figure is made of: a few `<li>`. |

Props of `StatCardContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | `horizontal` puts a drawing beside the figure: an `<svg>` after the `StatCardValue`, such as a `Sparkline`. Where a long figure leaves no room, the drawing moves below it. |

<!-- /props -->

## How do I adapt it?

1. Put a drawing in `StatCardContent` in place of the value. Give it `role="img"` and an `aria-label` with the figure.
2. Format the figure with `Intl.NumberFormat` in the language of the page.
3. Set several in a grid. Cards in one row become equally high.

## What must stay as it is, and why?

- Show totals of teams. Never rank, score or name an employee.
- Say what is counted and for which time. A number alone means nothing.

## Keyboard and screen reader

- The card takes no focus. The heading, then the figure, then the facts are read in that order.
