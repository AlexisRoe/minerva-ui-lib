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

| Part | Notes |
| --- | --- |
| `Message` | `align="end"` for the person who is reading, `start` for everybody else. |
| `MessageAvatar` | Holds an `Avatar`, level with the last bubble. |
| `MessageContent` | Bubbles, tables, and the header and footer. |
| `MessageHeader` | Who wrote it. |
| `MessageFooter` | When, whether it arrived, or a small action. |
| `MessageGroup` | Messages close together, 8px apart. |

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
