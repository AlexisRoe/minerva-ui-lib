# Alert

## What is it for?

A message that stays in the page: something did not work, or something needs attention. It says what happened, what it means, and what to do.

## When should I use something else?

- A mistake in one field: `Field` with its error.
- Confirming an action, with Undo: `Toast`.
- A decision before going on: `Dialog`.
- Nothing to show: `EmptyState`.

## How do I import it?

```tsx
import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
```

## Smallest working example

```tsx
<Alert variant="error">
  <AlertTitle>Reports could not be loaded</AlertTitle>
  <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
</Alert>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `Alert` | `<div role="alert">` | `variant`: `default`, `info`, `warning` or `error`. `icon`: another icon, or `null` for none. `role="status"` waits until the reader has finished, `role="note"` announces nothing. |
| `AlertTitle` | `<div>` | |
| `AlertDescription` | `<div>` | |
| `AlertAction` | `<div>` | One button or link. Below the text under 640px. |

| Variant | For | Icon |
| --- | --- | --- |
| `default` | A message without a colour | Bell |
| `info` | Good to know, nothing to do | An i in a circle |
| `warning` | Needs care soon | Triangle |
| `error` | Something failed | Exclamation mark in a circle |

The icon and the title take the colour, and the description keeps its ink. Data attribute: `data-variant`.

## How do I adapt it?

1. Another icon: `<Alert icon={<ClockIcon />}>`. The icons of `/icons` are hidden from screen readers; the words carry the meaning.
2. Offer the way out: `<AlertAction><Button variant="secondary">Try again</Button></AlertAction>`.

## What must stay as it is, and why?

- Say in the title what is wrong. The colour only helps people find it, and many cannot see the colour.
- Never use a colour for the verdict on an email. Say it in words, such as "Suspicious" (ADR 0031).
- There is no green alert. Success is a `Toast`.
- Add it to the page when the thing happens. Screen readers announce what appears, not what was already there.
- Don't make it disappear by itself. People need time to read it.
- Don't show raw error messages from a server. They can hold details that help an attacker.

## Keyboard and screen reader

- It takes no focus. Tab reaches the button in it.
- `role="alert"` interrupts what is being read. Use it only for something urgent.
