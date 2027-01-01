---
type: Component
title: Text
description: A paragraph in the design's reading style, the name of a value, or the value itself.
---

# Text

## What is it for?

A paragraph in the design's reading style, the name of a value, or the value itself.

## When should I use something else?

- Text that came from an email or from another person: `UntrustedText`, which shows hidden characters.
- A heading: `Heading`.
- The words for a form control: `Label`, or `Field` with its description.

## How do I import it?

```tsx
import { Text } from 'minerva-ui-lib/components/text'
```

## Smallest working example

```tsx
<Text>Your security team looks at every report.</Text>
```

## Parts, props and states

<!-- props: components/text -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `'name' \| 'data' \| 'quote' \| 'lead' \| 'body' \| 'label' \| 'caption'` | `'body'` | `lead` 18px, `body` 16px, `label` 14px and `caption` 12px, always at weight 400. `quote` 24px, at weight 900, for one highlighted sentence. `name` is small, bold and in capitals, for what a value or a group is called. Never put text from outside in it. `data` is Roboto Mono, for a value such as a number, a time or an identifier. |
| `render` | element or function | | Renders another element, such as `<span>`. |

<!-- /props -->

Other props go to the `<p>`. Data attribute: `data-size`.

### How do I make something stand out?

There is no medium weight: Arial has none, so it would look regular on many devices. Ask what the text is, and take the voice for it:

| It is | Use |
| --- | --- |
| A small heading, such as in a card | `<Heading level={4} size="lead">` |
| What something is called, such as "Your ID" | `<Text size="name">` |
| A value: a number, a time, an identifier, "3 of 9" | `<Text size="data">` |
| One strong word in a sentence | `<strong>` |
| A link in a list | `Link` alone. Its line is enough |
| The name of the app beside the logo | `className="font-bold"` |

`font-medium` and `font-semibold` still work and mean `font-bold`, so nothing loses its emphasis before you change it.

## How do I adapt it?

1. Highlight one sentence: `<Text size="quote">`. If you quote a person, add `render={<blockquote />}` and say who it was.
2. Less important text: `className="text-muted-foreground"`.
3. Limit long lines: `className="max-w-prose"`.

## What must stay as it is, and why?

- Keep `body` for anything longer than two lines. Small text is tiring to read.
- Never use `name` for text from an email or from another person. Capitals hide look-alikes, such as I and l.
- Highlight one sentence in a view, not more. If everything stands out, nothing does.
- Don't use grey for something people have to act on. It reads as less important.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text.
