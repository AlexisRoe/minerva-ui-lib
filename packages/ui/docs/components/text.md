# Text

## What is it for?

A paragraph in the design's reading style.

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
| `size` | `'lead' \| 'body' \| 'label' \| 'caption'` | `'body'` | `lead` 18px, `body` 16px, `label` 14px, `caption` 12px, always at weight 300. |
| `render` | element or function | | Renders another element, such as `<span>`. |

<!-- /props -->

Other props go to the `<p>`. Data attribute: `data-size`.

## How do I adapt it?

1. Less important text: `className="text-muted-foreground"`.
2. Limit long lines: `className="max-w-prose"`.

## What must stay as it is, and why?

- Keep `body` for anything longer than two lines. Small light text is tiring to read.
- Don't use grey for something people have to act on. It reads as less important.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text.
