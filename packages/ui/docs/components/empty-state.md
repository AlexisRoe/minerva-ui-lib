# EmptyState

## What is it for?

Fills the place of a list or a page that has nothing to show: says why, and what to do next.

## When should I use something else?

- Something went wrong: `Alert` (Phase 4, Feedback). An error is not an empty list.
- Still loading: `Skeleton` or `Spinner` (Phase 4, Feedback).

## How do I import it?

```tsx
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from 'minerva-ui-lib/components/empty-state'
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

| Part | Renders | Notes |
| --- | --- | --- |
| `EmptyState` | `<div>` | Fills its place. Has no surface: put it in a `Card`, or on the page. |
| `EmptyStateHeader` | `<div>` | |
| `EmptyStateMedia` | `<div>` | A 40px tile for a 20px icon. Hidden from screen readers. |
| `EmptyStateTitle` | `<div>` | `render` makes it a heading. |
| `EmptyStateDescription` | `<p>` | |
| `EmptyStateContent` | `<div>` | A button or a link. |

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
