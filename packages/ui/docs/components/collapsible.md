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
  <CollapsibleTrigger>Technical details</CollapsibleTrigger>
  <CollapsibleContent>The sender's server is not on the list of allowed servers.</CollapsibleContent>
</Collapsible>
```

## Parts, props and states

<!-- props: components/collapsible -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Collapsible` | `<div>` | Holds one trigger and what it opens. Set `defaultOpen`, or `open` with `onOpenChange`. |
| `CollapsibleTrigger` | `<button>` | The title, which opens and closes the content. The arrow in front of it turns. In `plain` it has no look and no arrow. |
| `CollapsibleContent` | `<div>` | What the trigger opens. In the page only while it is open. |

Props of `Collapsible`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'card' \| 'plain'` | `'card'` | `card` is a card with an arrow in front of the title. `plain` has no look, for a trigger and content that bring their own. |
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
2. For a look of your own, set `variant="plain"`, and give the trigger one: `render={<Button variant="secondary" />}`. Show the state with an icon: turn it with `group-data-panel-open:rotate-180` and put `group` on the trigger.

## What must stay as it is, and why?

- People must see that it opens. A plain trigger without an arrow looks like any other text or button.
- The words on the trigger stay the same when it opens. Screen readers already say "expanded" or "collapsed".
- In `plain`, use `render={<Button />}`, not a button inside the trigger, or there are two buttons in one.

## Keyboard and screen reader

- Tab reaches the trigger. Enter and Space open and close it.
- Reduced motion: it opens at once.
