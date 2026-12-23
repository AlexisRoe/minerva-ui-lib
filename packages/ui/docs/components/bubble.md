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

| Part | Props | Notes |
| --- | --- | --- |
| `Bubble` | `variant`, `align` | At most four fifths of the width. |
| `BubbleContent` | `render` | The words, and the fill. |
| `BubbleGroup` | | Bubbles from the same person, 8px apart. |

| `variant` | For |
| --- | --- |
| `default` | The strongest: Ink on Paper, the reverse on Midnight. |
| `secondary`, `muted` | Grey fills. |
| `outline` | A hairline edge, for a suggestion to press. |
| `ghost` | No fill and the full width, for a long answer. |
| `destructive` | A message that could not be sent. |

`align` is `start` or `end`. Inside a `Message` the bubble follows the message.

## How do I adapt it?

1. Make a bubble a button: `<BubbleContent render={<button type="button" />}>`. For a link: `render={<Link href="/help" />}`.
2. Give each side of the conversation one variant, and keep it.

## What must stay as it is, and why?

- **Text from an email is hostile.** Write `<BubbleContent><UntrustedText text={subject} /></BubbleContent>`, so hidden characters become visible. An assistant's answer that quotes an email is such text too.
- Never render an answer as HTML.
- `destructive` never stands alone: say in words what failed. It is never a verdict on an email.
- The side and the fill don't say who speaks. Add the name with `MessageHeader`, or as `sr-only` text.
- Never violet. On Midnight that marks the step Minerva suggests.

## Keyboard and screen reader

- A bubble takes no focus, unless `render` makes it a button or a link.
- Put the conversation in an element with `role="log"` and a name, so new messages are read out.
