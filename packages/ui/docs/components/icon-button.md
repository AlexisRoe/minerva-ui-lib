---
type: Component
title: IconButton
description: An action shown only as an icon, where the icon is well known and there is no room for words.
---

# IconButton

## What is it for?

An action shown only as an icon, where the icon is well known and there is no room for words.

## When should I use something else?

- Almost always: `Button`, with words. Few icons are understood by everyone.
- An important or dangerous action: `Button`. It must be named on the screen.
- Something that stays on or off: `Toggle`.
- Copying something: `CopyButton` with `iconOnly`, which also says whether it worked.

## How do I import it?

```tsx
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { CopyIcon } from 'minerva-ui-lib/icons'
```

## Smallest working example

```tsx
<IconButton aria-label="Copy report">
  <CopyIcon />
</IconButton>
```

## Parts, props and states

<!-- props: components/icon-button -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | | What the button does, in words: "Close", not "Cross". Required, unless `aria-labelledby` names the button. |
| `aria-labelledby` | `string` | | The id of the element that names the button, instead of `aria-label`. |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'destructive'` | `'ghost'` | How much the button stands out, as in `Button`. `destructive` only in a Dialog with `variant="alert"`. |
| `disabled` | `boolean` | `false` | Switches the button off. Write the reason beside it. |
| `render` | element or function | | Renders another element with the button's styles and behaviour. Not for links: they would be announced as buttons. |
| `className` | string or function of state | | Layout only, such as `mt-6 w-full`. |

<!-- /props -->

Every other `Button` prop works too. It is 36px square, and 44px on touch screens.

## How do I adapt it?

1. Show the name on hover and focus with a `Tooltip`: `<TooltipTrigger render={<IconButton aria-label="Copy report" />}>`.

## What must stay as it is, and why?

- The name is an action from your translations: "Copy report", not "Two sheets".
- When the name changes with the state, such as "Play" and "Pause", change the icon with it.
- Don't make it smaller. A small target is hard to hit for many people.

## Keyboard and screen reader

- Tab reaches it. Enter and Space press it.
- Screen readers say its name and "button". A tooltip does not replace the name.
