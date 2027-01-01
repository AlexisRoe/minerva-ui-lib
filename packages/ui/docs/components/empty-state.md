---
type: Component
title: EmptyState
description: "Fills the place of a list or a page that has nothing to show: says why, and what to do next."
---

# EmptyState

## What is it for?

Fills the place of a list or a page that has nothing to show: says why, and what to do next.

## When should I use something else?

- Something went wrong: `Alert`. An error is not an empty list.
- Still loading: `Skeleton` or `Spinner`.

## How do I import it?

```tsx
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
```

## Smallest working example

```tsx
<EmptyState>
  <EmptyStateHeader>
    <EmptyStateTitle render={(props) => <h2 {...props} />}>No reported emails</EmptyStateTitle>
    <EmptyStateDescription>Emails your team reports appear here.</EmptyStateDescription>
  </EmptyStateHeader>
</EmptyState>
```

## Parts, props and states

<!-- props: components/empty-state -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `EmptyState` | `<div>` | Fills the place where content would be. It has no surface: put it in a `Card`, or on the page. |
| `EmptyStateHeader` | `<div>` | Icon, title and description. |
| `EmptyStateMedia` | `<div>` | One icon from `/icons`, shown at 48px. It is decoration, hidden from screen readers. |
| `EmptyStateTitle` | `<div>` | What is not here, in a few words. |
| `EmptyStateDescription` | `<p>` | Why it is empty, or what will appear here. |
| `EmptyStateContent` | `<div>` | The next step: a button or a link. |

Props of `EmptyStateTitle`:

| Prop | Type | What it does |
| --- | --- | --- |
| `render` | element or function | Makes the title a heading of the right level: `render={(props) => <h2 {...props} />}`. |

<!-- /props -->

## How do I adapt it?

1. Leave out the icon or the button when they add nothing.
2. After a search or a filter, say so and offer the way back: "No emails match this filter", with "Clear filter".

## What must stay as it is, and why?

- Say what is true: "No reported emails", not "All safe". Nothing reported does not mean nothing happened.
- One next step at most, so people know what to do.
- When a filter empties a list in place, announce it with a status region in your app. The page does not change for someone who cannot see it.

## Keyboard and screen reader

- It takes no focus. Tab reaches the button in it.
- The title is found by heading when you give it a level.
