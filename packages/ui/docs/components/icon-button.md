# IconButton

## What is it for?

An action shown only as an icon, where the icon is well known and there is no room for words.

## When should I use something else?

- Almost always: `Button`, with words. Few icons are understood by everyone.
- An important or dangerous action: `Button`. It must be named on the screen.
- Something that stays on or off: `Toggle`.

## How do I import it?

```tsx
import { IconButton } from 'minerva-ui-lib/components/icon-button'
```

## Smallest working example

```tsx
<IconButton aria-label="Print report">
  <PrinterIcon aria-hidden="true" />
</IconButton>
```

## Parts, props and states

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `aria-label` | `string` | required | What it does. Or `aria-labelledby` with the id of an element. |
| `variant` | as in `Button` | `'ghost'` | |

Every other `Button` prop works too. It is 36px square, and 44px on touch screens.

## How do I adapt it?

1. Show the name on hover and focus with a `Tooltip`: `<TooltipTrigger render={<IconButton aria-label="Print report" />}>`.

## What must stay as it is, and why?

- The name is an action from your translations: "Print report", not "Printer".
- When the name changes with the state, such as "Play" and "Pause", change the icon with it.
- Don't make it smaller. A small target is hard to hit for many people.

## Keyboard and screen reader

- Tab reaches it. Enter and Space press it.
- Screen readers say its name and "button". A tooltip does not replace the name.
