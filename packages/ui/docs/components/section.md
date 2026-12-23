# Section

## What is it for?

A band of a page, from edge to edge, with the design's space above and below.

## When should I use something else?

- A group inside a page of an app: `Stack` or `Card`. The space here is made for pages that explain something.

## How do I import it?

```tsx
import { Section } from 'minerva-ui-lib/components/section'
```

## Smallest working example

```tsx
<Section aria-labelledby="report-title">
  <Container>
    <h2 id="report-title">Report</h2>
  </Container>
</Section>
```

## Parts, props and states

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'md' \| 'lg'` | `'lg'` | 48px, 80px or 96px above and below. |

Other props go to the `<section>`. Data attribute: `data-size`.

## How do I adapt it?

1. Use one `size` for the whole page. `sm` is for the Inspect view only.

## What must stay as it is, and why?

- Never give one section another ground. Paper and Midnight are not mixed in one view.
- Start it with a heading and point `aria-labelledby` at it. Only then do screen readers list it as a region.

## Keyboard and screen reader

- It takes no focus. With a name it is a region that people can jump to.
