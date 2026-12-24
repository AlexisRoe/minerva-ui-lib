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
| `size` | `'quote' \| 'lead' \| 'body' \| 'label' \| 'caption'` | `'body'` | `lead` 18px, `body` 16px, `label` 14px and `caption` 12px, always at weight 300. `quote` 24px, at weight 600, for one highlighted sentence. |
| `render` | element or function | | Renders another element, such as `<span>`. |

<!-- /props -->

Other props go to the `<p>`. Data attribute: `data-size`.

## How do I adapt it?

1. Highlight one sentence: `<Text size="quote">`. If you quote a person, add `render={<blockquote />}` and say who it was.
2. Less important text: `className="text-muted-foreground"`.
3. Limit long lines: `className="max-w-prose"`.

## What must stay as it is, and why?

- Keep `body` for anything longer than two lines. Small light text is tiring to read.
- Highlight one sentence in a view, not more. If everything stands out, nothing does.
- Don't use grey for something people have to act on. It reads as less important.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text.
