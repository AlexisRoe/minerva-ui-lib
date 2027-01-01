---
type: Component
title: DescriptionList
description: "The details of one thing, as names and values: who sent an email, when, and who reported it."
---

# DescriptionList

## What is it for?

The details of one thing, as names and values: who sent an email, when, and who reported it.

## When should I use something else?

- Several things with the same details: `Table`.
- Values to change: `Field`.
- A list without names: `<ul>`.

## How do I import it?

```tsx
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
```

## Smallest working example

```tsx
<DescriptionList>
  <DescriptionItem>
    <DescriptionTerm>Sender</DescriptionTerm>
    <DescriptionDetails><UntrustedText text={email.sender} /></DescriptionDetails>
  </DescriptionItem>
  <DescriptionItem>
    <DescriptionTerm>Received</DescriptionTerm>
    <DescriptionDetails>Monday, 9:41</DescriptionDetails>
  </DescriptionItem>
</DescriptionList>
```

## Parts, props and states

<!-- props: components/description-list -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `DescriptionList` | `<dl>` | The details of one thing, as names and values. |
| `DescriptionItem` | `<div>` | One name with its value or values, with a line below. |
| `DescriptionTerm` | `<dt>` | The name. |
| `DescriptionDetails` | `<dd>` | The value. Use more than one for several values. Long addresses break instead of running out of the list. |

<!-- /props -->

Name and value stand side by side where the list is at least 24rem wide, and stacked below that. The width of the list counts, not that of the screen, so it also fits a `Drawer`.

## How do I adapt it?

1. Change the columns on each item: `className="@sm:grid-cols-[8rem_1fr]"`.
2. For a missing value, write it: "Not known". An empty line looks like a mistake.

## What must stay as it is, and why?

- Keep each pair in a `DescriptionItem`, so names and values stay together for screen readers.
- Everything from an email goes through `UntrustedText` or `UntrustedUrl`.

## Keyboard and screen reader

- It takes no focus.
- Screen readers announce a list of pairs, and read each name before its value.
