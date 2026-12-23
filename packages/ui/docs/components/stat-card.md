# StatCard

## What is it for?

One figure and what it means: a total for a team, a week or a product.

## When should I use something else?

- Copy with a product view: `FeatureCard`.
- Several figures of the same kind, to compare: `Table`.
- Settings or actions: `Card`.

## How do I import it?

```tsx
import {
  StatCard,
  StatCardContent,
  StatCardDescription,
  StatCardFacts,
  StatCardHeader,
  StatCardTitle,
  StatCardValue,
} from 'minerva-ui-lib/minerva/stat-card'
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

| Part | Renders | Notes |
| --- | --- | --- |
| `StatCard` | `<div>` | The quiet frame. |
| `StatCardHeader` | `<div>` | Title and description. |
| `StatCardTitle` | `<div>` | `render` makes it a heading. |
| `StatCardDescription` | `<p>` | The period, or the comparison. |
| `StatCardContent` | `<div>` | The white panel. |
| `StatCardValue` | `<p>` | The figure. A line follows when something comes after it. |
| `StatCardFacts` | `<ul>` | A few `<li>`. |

## How do I adapt it?

1. Put a drawing in `StatCardContent` in place of the value. Give it `role="img"` and an `aria-label` with the figure.
2. Format the figure with `Intl.NumberFormat` in the language of the page.
3. Set several in a grid. Cards in one row become equally high.

## What must stay as it is, and why?

- Show totals of teams. Never rank, score or name an employee.
- Say what is counted and for which time. A number alone means nothing.

## Keyboard and screen reader

- The card takes no focus. The heading, then the figure, then the facts are read in that order.
