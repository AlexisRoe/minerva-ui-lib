---
type: Component
title: Collapsible
description: One part of a page that people can open and close, such as the technical details of an email.
---

# Collapsible

## What is it for?

One part of a page that people can open and close, such as the technical details of an email.

## When should I use something else?

- Several parts under each other: `Accordion`.
- A card that always shows everything: `Card`.
- Something that floats above the page: `Popover`.
- Something everybody needs to read: show it. Never hide a warning in here.

## How do I import it?

```tsx
import { Collapsible, CollapsibleArrow, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
```

## Smallest working example

```tsx
<Collapsible>
  <CollapsibleTrigger>Technical details</CollapsibleTrigger>
  <CollapsibleContent>The sender's server is not on the list of allowed servers.</CollapsibleContent>
</Collapsible>
```

## Parts, props and states

<!-- props: components/collapsible -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Collapsible` | `<div>` | Holds one trigger and what it opens. Set `defaultOpen`, or `open` with `onOpenChange`. |
| `CollapsibleTrigger` | `<button>` | The title, which opens and closes the content. The arrow in front of it turns. In `raised` and `plain` it has no arrow, so put a `CollapsibleArrow` in it. |
| `CollapsibleArrow` | `<svg>` | An arrow that turns when the content opens. Put it in the trigger of `raised` and `plain`, usually at the end. |
| `CollapsibleContent` | `<div>` | What the trigger opens. In the page only while it is open. |

Props of `Collapsible`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'card' \| 'raised' \| 'plain'` | `'card'` | `card` is a card with an arrow in front of the title. `raised` looks like `Card`: the trigger is its whole head, for a title with a summary. `plain` has no look, for a trigger and content that bring their own. |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: CollapsibleRootChangeEventDetails) => void` | | Called when it wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when it keeps track itself. |
| `disabled` | `boolean` | `false` | Dims the trigger, and it cannot be opened or closed. |

Props of `CollapsibleContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `className` | `string` | | Classes for the box around the content. |
| `keepMounted` | `boolean` | `false` | Keeps the content in the page while it is closed. |
| `hiddenUntilFound` | `boolean` | `false` | Lets the browser's search find and open it while it is closed. |

<!-- /props -->

Data attributes: `data-panel-open` on the trigger, `data-open` and `data-closed` on the content.

## How do I adapt it?

1. Lay out the content with `className` on `CollapsibleContent`, such as `className="flex flex-col gap-2"`.
2. For a card in a grid that shows a summary and opens to all of it, set `variant="raised"`. You lay out the trigger, and put a `CollapsibleArrow` in it:

   ```tsx
   <Collapsible variant="raised">
     <h3>
       <CollapsibleTrigger className="flex items-center justify-between gap-3">
         Payroll report <CollapsibleArrow />
       </CollapsibleTrigger>
     </h3>
     <CollapsibleContent>Sent to 12 people on Monday.</CollapsibleContent>
   </Collapsible>
   ```

3. For a look of your own, set `variant="plain"`, and give the trigger one: `render={<Button variant="secondary" />}`. Put a `CollapsibleArrow` after the words.

## What must stay as it is, and why?

- People must see that it opens. A trigger in `raised` or `plain` without a `CollapsibleArrow` looks like any other text or button.
- The words on the trigger stay the same when it opens. Screen readers already say "expanded" or "collapsed".
- In `raised`, everything in the trigger is one button. Put no links or buttons in it, only words, icons and `<span>`s.
- In `plain`, use `render={<Button />}`, not a button inside the trigger, or there are two buttons in one.

## Keyboard and screen reader

- Tab reaches the trigger. Enter and Space open and close it.
- Reduced motion: it opens at once.
