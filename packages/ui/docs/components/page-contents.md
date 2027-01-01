---
type: Component
title: PageContents
description: Links to the parts of one long page, such as a guide or a page of settings.
---

# PageContents

## What is it for?

Links to the parts of one long page, such as a guide or a page of settings. It marks the part in view, so people know where they are and what else there is.

## When should I use something else?

- The pages of an app or a site: `Sidebar`, `SiteNav`.
- Views of the same thing, one at a time: `Tabs`.
- The levels above a page: `Breadcrumb`.
- A page with two or three short parts: nothing. The headings are enough.

## How do I import it?

```tsx
import { PageContents } from 'minerva-ui-lib/components/page-contents'
```

## Smallest working example

```tsx
<div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
  <PageContents
    className="self-start lg:sticky lg:top-8"
    parts={[
      { id: 'company', title: 'Company' },
      { id: 'messages', title: 'Messages' },
    ]}
  />
  <div className="flex flex-col gap-12">
    <section id="company" aria-labelledby="company-title" className="scroll-mt-8">
      <Heading level={2} id="company-title">
        Company
      </Heading>
    </section>
    <section id="messages" aria-labelledby="messages-title" className="scroll-mt-8">
      <Heading level={2} id="messages-title">
        Messages
      </Heading>
    </section>
  </div>
</div>
```

## Parts, props and states

<!-- props: components/page-contents -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `parts` | `readonly PageContentsPart[]` | required | The parts, in the order of the page. Without any, nothing is shown. |

<!-- /props -->

The link of the part in view has `aria-current="location"`. That is the last part whose start has passed the upper quarter of the window, or of the box it scrolls in. A part that people chose stays marked until they scroll on, also if it is too short to reach the top.

From 1024px on it is a list, and below that it is closed.

## How do I adapt it?

1. **Keep it in view** with `className="self-start lg:sticky lg:top-8"`. Below a `SiteNav`, take `lg:top-24`.
2. **Leave room above a part** with `scroll-mt-8` on each `<section>`, or `scroll-mt-24` below a `SiteNav`. Otherwise the bar covers its heading.
3. **Say something about a part** with `badge`, such as "Changed" in a form that is not saved.
4. **On a phone** place it below the headline of the page, so people read first what the page is about.

## What must stay as it is, and why?

- The titles are the words of the headings. People look for what they pressed.
- The parts stand in the order of the page, and are on the page when the contents appear. A part that comes later has a link, but is not marked.
- One word in a badge. It is read with the link.
- Keep it under about ten parts. Longer than the window, its end cannot be reached while it stays in view.

## Keyboard and screen reader

- It is a navigation with the name "On this page". Set `aria-label` if a page has two.
- Enter goes to the part, and Tab goes on from there.
- The part in view is read as the current one. Nothing is announced while people scroll.
- In a narrow window a button opens the list.
- In a contrast theme the part in view has the highlight of the theme. On paper the contents are left out.
