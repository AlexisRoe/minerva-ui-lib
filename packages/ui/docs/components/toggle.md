---
type: Component
title: Toggle
description: A button that stays on until it is pressed again and changes what is on the screen, such as "Unread only".
---

# Toggle

## What is it for?

A button that stays on until it is pressed again and changes what is on the screen, such as "Unread only".

## When should I use something else?

- A setting that is saved: `Switch`.
- An answer in a form: `Checkbox`.
- One of several views: `ToggleGroup` or `Tabs`.
- An action that happens once: `Button`.

## How do I import it?

```tsx
import { Toggle } from 'minerva-ui-lib/components/toggle'
```

## Smallest working example

```tsx
<Toggle variant="outline">Unread only</Toggle>
```

## Parts, props and states

<!-- props: components/toggle -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'outline'` | `'default'` | `outline` has a thin edge. Use it for a toggle that stands alone. |
| `pressed` | `boolean` | | Whether it is on, when your app decides. Needs `onPressedChange`. |
| `defaultPressed` | `boolean` | `false` | Whether it is on at first, when the toggle keeps track itself. |
| `onPressedChange` | `(pressed: boolean, eventDetails: ChangeEventDetails) => void` | | Called with the new state when people press it. |
| `disabled` | `boolean` | `false` | Switches the button off, so nobody can press it. Say nearby why. |

<!-- /props -->

Data attributes: `data-pressed`, `data-disabled`, `data-variant`.

`toggleVariants` gives the classes to another element.

## How do I adapt it?

1. With only an icon, add an `aria-label`.

## What must stay as it is, and why?

- The words stay the same when it is on. Screen readers add "pressed", so "Show all" that is pressed would say the opposite of what is meant.
- When it is on, the fill is the reversed ground. A lighter fill is missed by many people.

## Keyboard and screen reader

- Tab reaches it. Enter and Space turn it on and off.
- Screen readers say "toggle button" and "pressed" or "not pressed".
- In a contrast theme, a pressed toggle has the highlight colour of the theme.
