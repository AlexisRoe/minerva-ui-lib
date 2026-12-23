# Card

## What is it for?

A surface that groups things that belong together: a report with its actions, a setting, a summary.

## When should I use something else?

- Asking for a decision before going on: `Dialog` or `AlertDialog`.
- Many similar things to compare: `Table`.
- Space between parts of a page: no card at all. A page made only of cards has no focus.

## How do I import it?

```tsx
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'minerva-ui-lib/components/card'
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

| Part | Renders | Notes |
| --- | --- | --- |
| `Card` | `<div>` | `size`: `default` (24px padding) or `sm` (16px). |
| `CardHeader` | `<div>` | |
| `CardTitle` | `<div>` | `render` makes it a heading. |
| `CardDescription` | `<div>` | |
| `CardAction` | `<div>` | Top right of the header. |
| `CardContent` | `<div>` | |
| `CardFooter` | `<div>` | Actions, under a hairline. |

## How do I adapt it?

1. Leave out the parts you don't need. A Card with only `CardContent` works.
2. Set the width from outside, with the layout around it.
3. An `<img>` as the first or last child reaches the edge of the card.

## What must stay as it is, and why?

- Give the title the heading level that fits the page, so people can find it by heading.
- Don't put a card in a card. Use a hairline or space.
- Text from an email goes through `UntrustedText`, and Minerva's own buttons stay outside the quoted email.

## Keyboard and screen reader

- The card itself takes no focus and is not announced. Its heading and controls are.
