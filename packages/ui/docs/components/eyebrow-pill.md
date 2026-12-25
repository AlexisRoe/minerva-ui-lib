# EyebrowPill

## What is it for?

A capsule above a heading that names the section: Report, Respond, Understand, Educate.

## When should I use something else?

- A state or a count on a thing: `Badge`.
- "New lesson" and similar notes: `InfoFlag`.
- A button: `Button`.

## How do I import it?

```tsx
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
```

## Smallest working example

```tsx
<EyebrowPill>Educate</EyebrowPill>
```

## Parts, props and states

<!-- props: minerva/eyebrow-pill -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'sunken'` | `'default'` | `default` starts with a small square. `sunken` has an edge instead, for a name inside a card. |
| `render` | element or function | | Renders another element, such as a `Link`. |

<!-- /props -->

Other props go to the `<span>`. Data attribute: `data-variant`.

## How do I adapt it?

1. As a link: `<EyebrowPill render={({ ref, ...props }) => <Link {...props} href="/educate" />}>Educate</EyebrowPill>`.
2. `variant="sunken"` adds an edge, for a label that stands alone on a card.
3. Centre it above the heading with the layout around it.

## What must stay as it is, and why?

- One or two words. It names the section; the heading says something about it.
- It is not a heading. Put a real one below it, so people can find the section.

## Keyboard and screen reader

- As text it takes no focus. As a link, Tab reaches it and Enter follows it.
