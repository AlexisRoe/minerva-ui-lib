---
type: Component
title: Button
description: "Starting an action: report an email, release it, undo."
---

# Button

## What is it for?

Starting an action: report an email, release it, undo. `primary` is the one call to action in a view. `secondary` is the paired alternative. `ghost` is a quiet action without a fill.

## When should I use something else?

- Going to another page: use `Link`, not a button.
- An icon without words: use `IconButton`, which requires a label.
- An on/off setting: use `Switch` or `Toggle`, with the state written beside it. Don't put `aria-pressed` on a `Button`: screen readers say it, but nobody sees it.

## How do I import it?

```tsx
import { Button } from 'minerva-ui-lib/components/button'
```

## Smallest working example

```tsx
<Button onClick={report}>Report email</Button>
```

## Parts, props and states

<!-- props: components/button -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'destructive'` | `'primary'` | `primary` is the one call to action in a view. `secondary` is the paired alternative, white with a border. `ghost` is a quiet action without a fill. `destructive` confirms an action that cannot be undone, only inside a Dialog with `variant="alert"`. |
| `disabled` | `boolean` | `false` | Switches the button off. Write the reason beside it. |
| `render` | element or function | | Renders another element with the button's styles and behaviour. Not for links: they would be announced as buttons. |
| `className` | string or function of state | | Layout only, such as `mt-6 w-full`. |

<!-- /props -->

Other props go to the `<button>` element. Data attributes: `data-variant`, `data-disabled`.

| Ground | `primary` | `secondary` |
| --- | --- | --- |
| Light | Black, white label | White, black border and label |
| Dark | White, black label | Dark, white border and label |

Hover and press follow shadcn (ADR 0023). On hover, `primary` shows its colour at 80%, `secondary` and `ghost` get the `accent` fill (ADR 0035), over 120ms. While pressed, the button moves down 1px; with reduced motion it stays still. The pointer shows the hand cursor. A disabled button is dimmed and ignores the pointer.

## How do I adapt it?

1. Pick a `variant`.
2. Place it with `className`: `className="w-full sm:w-auto"`.
3. Compose: `<DialogClose render={<Button variant="secondary" />}>Keep in quarantine</DialogClose>`.
4. A link that should look like a button takes the classes only: `<Link href="/lessons" className={`${buttonVariants({ variant: 'primary' })} no-underline`}>`.

## What must stay as it is, and why?

- Name the action: "Report email", not "Submit" or "OK". People decide by the label.
- One `primary` per view, so the next step is obvious.
- `destructive` is red and only for an action that cannot be undone, inside a `Dialog` with `variant="alert"` that names the consequence (ADR 0024). Never use it on its own, or for an email verdict.
- When Minerva suggests a step, put the alternative beside it as `secondary`. The administrator decides.
- Don't override the focus ring.
- Don't give a button another colour. The library switches the fill by ground.
- The label is set in capitals by the style. Write it as usual, "Report email", so screen readers and copied text stay right.

## Keyboard and screen reader

- Tab moves to the button; Enter and Space activate it.
- A disabled button is skipped by Tab. If people need to find it, use `focusableWhenDisabled` and explain the reason in text linked with `aria-describedby`.
- At least 24 by 24 pixels, 44 pixels high on touch screens.
- In a contrast theme, every variant has an edge.
