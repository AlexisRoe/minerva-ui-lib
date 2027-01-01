---
type: Component
title: Bubble
description: The words that one person, or an assistant, said in a conversation.
---

# Bubble

## What is it for?

The words that one person, or an assistant, said in a conversation.

## When should I use something else?

- Who said it and when, around the bubble: `Message`.
- A notice in the page: `Alert`.

## How do I import it?

```tsx
import { Bubble, BubbleContent, BubbleGroup } from 'minerva-ui-lib/components/bubble'
```

## Smallest working example

```tsx
<Bubble variant="muted" align="end">
  <BubbleContent>Summarize my week</BubbleContent>
</Bubble>
```

## Parts, props and states

<!-- props: components/bubble -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Bubble` | `<div>` | One thing that somebody said. At most four fifths of the width. Put the words in a `BubbleContent`. |
| `BubbleContent` | `<div>` | The words, and the fill. |
| `BubbleGroup` | `<div>` | Several bubbles from the same person, 8px apart. |

Props of `Bubble`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'muted' \| 'outline' \| 'ghost' \| 'destructive'` | `'default'` | How much it stands out. Never for the verdict on an email. |
| `align` | `'start' \| 'end'` | `'start'` | The side it stands on. Inside a `Message` it follows the message. |

Props of `BubbleContent`:

| Prop | Type | What it does |
| --- | --- | --- |
| `render` | element or function | Makes the bubble a choice that people can press: `render={<button type="button" />}`. |

<!-- /props -->

| `variant` | For |
| --- | --- |
| `default` | The strongest: black in the light mode, white in the dark. |
| `muted` | A quiet grey fill, for the side that says the most. |
| `secondary` | A stronger grey, only where `muted` cannot be seen on the surface behind it. |
| `outline` | A thin edge, for a suggestion to press. |
| `ghost` | No fill and the full width, for a long answer. |
| `destructive` | A message that could not be sent. |

## How do I adapt it?

1. Make a bubble a button: `<BubbleContent render={<button type="button" />}>`. For a link: `render={<Link href="/help" />}`.
2. Give each side of the conversation one variant, and keep it.

## What must stay as it is, and why?

- **Text from an email is hostile.** Write `<BubbleContent><UntrustedText text={subject} /></BubbleContent>`, so hidden characters become visible. An assistant's answer that quotes an email is such text too.
- Never render an answer as HTML.
- `destructive` never stands alone: say in words what failed. It is never a verdict on an email.
- The side and the fill don't say who speaks. Add the name with `MessageHeader`, or as `sr-only` text.

## Keyboard and screen reader

- A bubble takes no focus, unless `render` makes it a button or a link.
- Put the conversation in an element with `role="log"` and a name, so new messages are read out.
