---
type: Component
title: Card
description: "A surface that groups things that belong together: a report with its actions, a setting, a summary."
---

# Card

## What is it for?

A surface that groups things that belong together: a report with its actions, a setting, a summary.

## When should I use something else?

- Asking for a decision before going on: `Dialog`.
- Many similar things to compare: `Table`.
- Space between parts of a page: no card at all. A page made only of cards has no focus.

## How do I import it?

```tsx
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
```

## Smallest working example

```tsx
<Card>
  <CardHeader>
    <CardTitle render={(props) => <h2 {...props} />}>Weekly summary</CardTitle>
    <CardDescription>Sent every Monday.</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
</Card>
```

## Parts, props and states

<!-- props: components/card -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Card` | `<div>` | A surface that groups things that belong together. |
| `CardHeader` | `<div>` | Title and description, with room for a `CardAction` on the right. |
| `CardTitle` | `<div>` | What the card is about. |
| `CardDescription` | `<div>` | One or two supporting sentences. |
| `CardAction` | `<div>` | A control at the top right of the header. |
| `CardContent` | `<div>` | The body. |
| `CardFooter` | `<div>` | Actions, under a line. |

Props of `Card`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `'default' \| 'sm'` | `'default'` | The space inside: `default` 24px, `sm` 16px. |

Props of `CardTitle`:

| Prop | Type | What it does |
| --- | --- | --- |
| `render` | element or function | Makes the title a heading of the right level: `render={(props) => <h2 {...props} />}`. |

<!-- /props -->

## How do I adapt it?

1. Leave out the parts you don't need. A Card with only `CardContent` works.
2. Set the width from outside, with the layout around it.
3. An `<img>` as the first or last child reaches the edge of the card.

## What must stay as it is, and why?

- Give the title the heading level that fits the page, so people can find it by heading.
- Don't put a card in a card. Use a line or space.
- Text from an email goes through `UntrustedText`, and Minerva's own buttons stay outside the quoted email.

## Keyboard and screen reader

- The card itself takes no focus and is not announced. Its heading and controls are.
