# Tooltip

## What is it for?

The name of an icon button, or a short hint for people who use a mouse or a keyboard.

## When should I use something else?

- Anything people need to know: write it on the page. Touch users cannot open a tooltip, and screen readers do not read it.
- More than a few words, or something to press: `Popover`.
- The reason a button is disabled: text beside the button.

## How do I import it?

```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'minerva-ui-lib/components/tooltip'
```

## Smallest working example

```tsx
<Tooltip>
  <TooltipTrigger render={<Button variant="ghost" aria-label="Copy address" />}>
    <Copy aria-hidden="true" />
  </TooltipTrigger>
  <TooltipContent>Copy address</TooltipContent>
</Tooltip>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `Tooltip` | nothing | `open`, `onOpenChange`, `disabled`. |
| `TooltipTrigger` | `<button>` | `delay` in milliseconds. Needs its own name. |
| `TooltipContent` | portal and bubble | `side` (`top`), `sideOffset`, `align`, `alignOffset`. At most 20rem wide. |
| `TooltipProvider` | nothing | Optional. Shares one `delay` (0 by default, as in shadcn) between the tooltips inside. Without it, a tooltip waits 600ms. |

States: `data-open`, `data-closed`, `data-instant`, `data-side`, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. Put a `TooltipProvider` around a toolbar, so moving along it shows each name at once.
2. Place it with `side` and `align`. It flips by itself when there is no room.

## What must stay as it is, and why?

- Give the trigger a visible label or an `aria-label`. The tooltip is not announced and does not name the button.
- Keep it to a few words, with nothing to press inside.
- Nothing essential goes here, because touch users cannot open it.

## Keyboard and screen reader

- It opens when the trigger gets keyboard focus, and closes when focus leaves.
- Escape closes it and leaves focus where it is.
- With a mouse, the pointer can move onto the tooltip without closing it.
