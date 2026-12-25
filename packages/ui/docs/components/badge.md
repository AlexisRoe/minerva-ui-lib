# Badge

## What is it for?

A short label on a thing: a category, a count, or a state in words, such as "In quarantine".

## When should I use something else?

- Something people can press: `Button`, or a `Link`.
- A sentence, or a reason: text.
- A form error: `Field`.

## How do I import it?

```tsx
import { Badge } from 'minerva-ui-lib/components/badge'
```

## Smallest working example

```tsx
<Badge variant="secondary">In quarantine</Badge>
```

## Parts, props and states

<!-- props: components/badge -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'outline' \| 'info' \| 'warning' \| 'error' \| 'suspicious'` | `'default'` | How much it stands out, or which state it names. A state always needs the word too, such as "Suspicious". |
| `render` | element or function | | Renders another element, such as `<li>`. |

<!-- /props -->

Other props go to the `<span>`. Data attribute: `data-variant`.

## How do I adapt it?

1. Use `secondary` for most badges, `default` for the one that should be seen first, and `outline` for a category or a plain fact, such as a version.
2. An icon inside is 12px. Give it `aria-hidden="true"`; the words carry the meaning.

## What must stay as it is, and why?

- There is no green, amber or red badge. A verdict is words, such as "Suspicious", with the reason beside it. Colour alone is missed by many people, and it sounds more certain than a finding is.
- Don't add such a colour with `className`.
- Keep it to one to three words. A badge does not wrap.
- Never violet. On Midnight that marks the step Minerva suggests.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text, so its words must make sense on their own: "3 new", not "3".
