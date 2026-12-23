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

| Part | Element | Notes |
| --- | --- | --- |
| `Accordion` | `<div>` | `defaultValue`, or `value` with `onValueChange`: a list of open parts. `multiple` lets several be open. |
| `AccordionItem` | `<div>` | `value` names the part. `disabled`. |
| `AccordionTrigger` | `<h3>` with a `<button>` | `level` sets the heading level, 2 to 6. Other props go to the button. |
| `AccordionContent` | `<div>` | In the page only while it is open. `hiddenUntilFound` on `Accordion` lets the browser's search find and open a part. |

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
