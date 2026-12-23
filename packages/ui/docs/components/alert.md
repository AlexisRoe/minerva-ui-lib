# Alert

## What is it for?

A message that stays in the page: something did not work, or something needs attention. It says what happened, what it means, and what to do.

## When should I use something else?

- A mistake in one field: `Field` with its error.
- Confirming an action, with Undo: `Toast`.
- A decision before going on: `AlertDialog`.
- Nothing to show: `EmptyState`.

## How do I import it?

```tsx
import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
```

## Smallest working example

```tsx
<Alert variant="destructive">
  <AlertTitle>Reports could not be loaded</AlertTitle>
  <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
</Alert>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `Alert` | `<div role="alert">` | `variant`: `default` or `destructive`. `role="status"` waits until the reader has finished, `role="note"` announces nothing. |
| `AlertTitle` | `<div>` | |
| `AlertDescription` | `<div>` | |
| `AlertAction` | `<div>` | One button or link. Below the text under 640px. |

`destructive` is for something that failed: the icon and the title are red, and the description keeps its ink. Data attribute: `data-variant`.

An `<svg>` as the first child stands to the left of the text.

## How do I adapt it?

1. With an icon, set `aria-hidden="true"` on it. The words carry the meaning.
2. Offer the way out: `<AlertAction><Button variant="secondary">Try again</Button></AlertAction>`.

## What must stay as it is, and why?

- Say in the title what is wrong. Red only helps people find it, and many cannot see the colour.
- Never use the red one for the verdict on an email, or for a warning. It means that something failed (ADR 0029).
- There is no amber or green alert.
- Add it to the page when the thing happens. Screen readers announce what appears, not what was already there.
- Don't make it disappear by itself. People need time to read it.
- Don't show raw error messages from a server. They can hold details that help an attacker.

## Keyboard and screen reader

- It takes no focus. Tab reaches the button in it.
- `role="alert"` interrupts what is being read. Use it only for something urgent.
