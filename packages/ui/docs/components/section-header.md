---
type: Component
title: SectionHeader
description: "Opens a section of a website: a word that names it, a headline, and one supporting sentence."
---

# SectionHeader

## What is it for?

Opens a section of a website: a word that names it, a headline, and one supporting sentence.

## When should I use something else?

- The first headline of a website: `Heading` with `size="display"`.
- The title of a page in an application: `Heading`.
- The title of a card: `CardTitle` or `FeatureCardTitle`.

## How do I import it?

```tsx
import { SectionHeader } from 'minerva-ui-lib/minerva/section-header'
```

## Smallest working example

```tsx
<Section aria-labelledby="report">
  <Container className="flex flex-col gap-12">
    <SectionHeader eyebrow="Report" title="See the risk, not the person" titleId="report">
      Every report helps, also the harmless ones.
    </SectionHeader>
  </Container>
</Section>
```

## Parts, props and states

<!-- props: minerva/section-header -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` | required | The headline: what the section says, in a few words. |
| `titleId` | `string` | | The id of the headline. Give the `Section` the same one as `aria-labelledby`, so screen readers can name it. |
| `level` | `2 \| 3` | `2` | The place of the headline in the outline of the page. `3` is for a part of a section, and smaller. |
| `eyebrow` | `ReactNode` | | One or two words above the headline that name the section, such as "Report". Shown as an `Eyebrow`. |
| `align` | `'start' \| 'center'` | `'start'` | `start` lines up with the content below. `center` is for a band that stands alone. |
| `children` | `ReactNode` | | One supporting sentence below the headline. |

<!-- /props -->

Other props go to the `<div>`. Data attribute: `data-align`.

## How do I adapt it?

1. Leave out `eyebrow` or the sentence when they add nothing.
2. Put the content of the section below it, usually a grid of `FeatureCard`, with 48px between them (`gap-12` on the parent).

## What must stay as it is, and why?

- One sentence. More than that belongs into the section.
- Give `titleId` and `aria-labelledby` the same id. Otherwise screen readers don't list the section.
- Use level 3 only inside a section that has a level 2. A missing level sounds like missing content.

## Keyboard and screen reader

- It takes no focus. Screen readers list the headline with its level.
