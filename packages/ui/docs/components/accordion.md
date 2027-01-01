---
type: Component
title: Accordion
description: Several parts under each other, each with a heading that opens it, such as common questions.
---

# Accordion

## What is it for?

Several parts under each other, each with a heading that opens it, such as common questions.

## When should I use something else?

- One part only: `Collapsible`.
- Views of the same thing, side by side: `Tabs`.
- People need most of it: show it all, with headings. Opening parts one by one is work.

## How do I import it?

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'minerva-ui-lib/components/accordion'
```

## Smallest working example

```tsx
<Accordion>
  <AccordionItem value="report">
    <AccordionTrigger>How do I report an email?</AccordionTrigger>
    <AccordionContent>Select it in Outlook, then press "Report email".</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Parts, props and states

<!-- props: components/accordion -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Accordion` | `<div>` | Holds the parts, and which of them are open. |
| `AccordionItem` | `<div>` | One part: a trigger and its content. |
| `AccordionTrigger` | `<h3>` with a `<button>` | The heading of a part, which opens and closes it. Props other than `level` go to the button. |
| `AccordionContent` | `<div>` | What a part shows. In the page only while it is open. |

Props of `Accordion`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `defaultValue` | `AccordionValue<Value>` | | The parts that are open at first, as a list of their values, when the accordion keeps track itself. |
| `value` | `AccordionValue<Value>` | | The open parts, as a list of their values, when your app decides. Needs `onValueChange`. |
| `onValueChange` | `(value: AccordionValue<Value>, eventDetails: AccordionRootChangeEventDetails) => void` | | Called with the new list when a part wants to open or close. |
| `multiple` | `boolean` | `false` | Lets several parts be open. Otherwise opening one closes the other. |
| `hiddenUntilFound` | `boolean` | `false` | Lets the browser's search find and open a closed part. |

Props of `AccordionItem`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | | Names the part, for `value` and `defaultValue` of the `Accordion`. |
| `disabled` | `boolean` | `false` | Dims the part, and it cannot be opened or closed. |

Props of `AccordionTrigger`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of the heading around the button. One below the heading above the accordion. |

Props of `AccordionContent`:

| Prop | Type | What it does |
| --- | --- | --- |
| `className` | `string` | Classes for the box around the content. |

<!-- /props -->

Data attributes: `data-panel-open` on the trigger, `data-open` and `data-closed` on the item and the content.

## How do I adapt it?

1. Open a part from the start: `<Accordion defaultValue={['report']}>`.
2. Give the trigger the right `level`: one below the heading above the accordion.

## What must stay as it is, and why?

- Never put a warning or an error in a closed part. Many people will not open it.
- Only words go in the trigger. A button or a link inside a button does not work with a keyboard.

## Keyboard and screen reader

- Tab moves from heading to heading, and into an open part. Enter and Space open and close.
- Screen readers list the triggers as headings and say "expanded" or "collapsed".
- Reduced motion: parts open at once, and the arrow does not turn slowly.
