# FeatureCard

## What is it for?

A white card with a heading, a paragraph and a product view beneath: a capability, a team summary, a lesson.

## When should I use something else?

- A card with actions or settings: `Card`.
- A reported email: `EmailSummaryCard`.
- A small tile that only leads somewhere: `TopicTile`.

## How do I import it?

```tsx
import {
  FeatureCard,
  FeatureCardDescription,
  FeatureCardHeader,
  FeatureCardTitle,
  FeatureCardView,
} from 'minerva-ui-lib/minerva/feature-card'
```

## Smallest working example

```tsx
<FeatureCard>
  <FeatureCardHeader>
    <FeatureCardTitle render={(props) => <h3 {...props} />}>Report in seconds</FeatureCardTitle>
    <FeatureCardDescription>One button in Outlook, and one short confirmation.</FeatureCardDescription>
  </FeatureCardHeader>
  <FeatureCardView>…</FeatureCardView>
</FeatureCard>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `FeatureCard` | `<div>` | 24px padding, 32px between copy and view. |
| `FeatureCardHeader` | `<div>` | The copy. |
| `FeatureCardTitle` | `<div>` | `render` makes it a heading. |
| `FeatureCardDescription` | `<p>` | |
| `FeatureCardView` | `<div>` | A piece of the real interface. |

## How do I adapt it?

1. Leave out `FeatureCardView` for a card with words only.
2. Put an `InfoFlag` above the title for a new lesson.
3. Set the width with the grid around it, with 24px between cards (`gap-6`).

## What must stay as it is, and why?

- The title is light, like its paragraph. Size and ink make the difference, so don't make it bold.
- The view shows the product: no photos, illustrations, padlocks or owls.
- Never put an employee's name beside a result. Show teams.

## Keyboard and screen reader

- The card takes no focus. Its heading and what is inside the view do.
