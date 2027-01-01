---
type: Component
title: Message
description: "One turn in a conversation: the avatar, the name, the words, and the time."
---

# Message

## What is it for?

One turn in a conversation: the avatar, the name, the words, and the time.

## When should I use something else?

- Only the words: `Bubble`.
- A note about a reported email: `ReporterFeedbackCard`.

## How do I import it?

```tsx
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from 'minerva-ui-lib/components/message'
```

## Smallest working example

```tsx
<Message align="end">
  <MessageContent>
    <span className="sr-only">You:</span>
    <Bubble variant="muted">
      <BubbleContent>Summarize my week</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
```

## Parts, props and states

<!-- props: components/message -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Message` | `<div>` | One turn in a conversation: who, what and when. |
| `MessageGroup` | `<div>` | Messages that follow each other closely, from the same person. 8px apart. |
| `MessageAvatar` | `<div>` | Holds an `Avatar` beside the message, level with its last bubble. |
| `MessageContent` | `<div>` | Everything that was said: bubbles, a table, a header and a footer. |
| `MessageHeader` | `<div>` | Who wrote it, above the words. |
| `MessageFooter` | `<div>` | When, whether it arrived, or a small action, below the words. |

Props of `Message`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `align` | `'start' \| 'end'` | `'start'` | The side it stands on: `end` for the person who is reading, `start` for everybody else. |

<!-- /props -->

## How do I adapt it?

1. Leave out the avatar, header or footer where the side already makes it clear, and keep the name as `sr-only` text.
2. An answer with tables or lists goes straight into `MessageContent`, without a bubble.

## What must stay as it is, and why?

- Every message says who wrote it, in words. The side alone tells a screen reader nothing.
- Text from an email goes through `UntrustedText`, as in every bubble.

## Keyboard and screen reader

- A message takes no focus. What is inside does.
- Put the conversation in an element with `role="log"` and an `aria-label`. New messages are then read when they arrive.
- An avatar beside a name is decoration: give it `aria-hidden="true"`.
