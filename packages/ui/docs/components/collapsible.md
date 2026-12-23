# Collapsible

## What is it for?

One part of a page that people can open and close, such as the technical details of an email.

## When should I use something else?

- Several parts under each other: `Accordion`.
- Something that floats above the page: `Popover`.
- Something everybody needs to read: show it. Never hide a warning in here.

## How do I import it?

```tsx
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
```

## Smallest working example

```tsx
<Collapsible>
  <CollapsibleTrigger render={<Button variant="secondary" />}>Technical details</CollapsibleTrigger>
  <CollapsibleContent>The sender's server is not on the list of allowed servers.</CollapsibleContent>
</Collapsible>
```

## Parts, props and states

| Part | Element | Notes |
| --- | --- | --- |
| `Collapsible` | `<div>` | `defaultOpen`, or `open` with `onOpenChange`. `disabled`. |
| `CollapsibleTrigger` | `<button>` | No look of its own. Use `render={<Button />}`. |
| `CollapsibleContent` | `<div>` | In the page only while it is open. `keepMounted` keeps it there; `hiddenUntilFound` lets the browser's search find and open it. |

Data attributes: `data-panel-open` on the trigger, `data-open` and `data-closed` on the content.

## How do I adapt it?

1. Lay out the content with `className` on `CollapsibleContent`, such as `className="flex flex-col gap-2 pt-3"`.
2. To show the state with an icon, turn it with `group-data-panel-open:rotate-180` and put `group` on the trigger.

## What must stay as it is, and why?

- The words on the trigger stay the same when it opens. Screen readers already say "expanded" or "collapsed".
- Use `render={<Button />}`, not a button inside the trigger, or there are two buttons in one.

## Keyboard and screen reader

- Tab reaches the trigger. Enter and Space open and close it.
- Reduced motion: it opens at once.
