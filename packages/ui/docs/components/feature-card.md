---
type: Component
title: FeatureCard
description: "A white card with a heading, a paragraph and a product view beneath: a capability, a team summary, a lesson."
---

# FeatureCard

## What is it for?

A white card with a heading, a paragraph and a product view beneath: a capability, a team summary, a lesson.

## When should I use something else?

- A card with actions or settings: `Card`.
- A reported email: `EmailSummaryCard`.
- A small tile that only leads somewhere: `TopicTile`.

## How do I import it?

```tsx
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle, FeatureCardView } from 'minerva-ui-lib/minerva/feature-card'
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

<!-- props: minerva/feature-card -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `FeatureCard` | `<div>` | Introduces one thing: a capability, a team summary, a lesson. Copy first, a product view beneath. |
| `FeatureCardHeader` | `<div>` | The copy: an `InfoFlag` if you need one, the title and the description. |
| `FeatureCardTitle` | `<div>` | The name of the thing. Make it a heading of the right level: `render={(props) => <h3 {...props} />}`. |
| `FeatureCardDescription` | `<p>` | What it does for people, in one or two sentences. |
| `FeatureCardView` | `<div>` | The product view: a piece of the real interface, such as a calendar or a list. |

<!-- /props -->

The card has 24px of padding, and 32px between the copy and the view.

## How do I adapt it?

1. Leave out `FeatureCardView` for a card with words only.
2. Put an `InfoFlag` above the title for a new lesson.
3. Set the width with the grid around it, with 24px between cards (`gap-6`).

## What must stay as it is, and why?

- Keep the title short. It is set in the headline font, so a long one weighs a lot.
- The view shows the product: no photos, illustrations, padlocks or owls.
- Never put an employee's name beside a result. Show teams.

## Keyboard and screen reader

- The card takes no focus. Its heading and what is inside the view do.
