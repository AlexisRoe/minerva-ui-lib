---
type: Component
title: Alert
description: "A message that stays in the page: something did not work, or something needs attention."
---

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

<!-- props: components/alert -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Alert` | `<div role="alert">` | A message that stays in the page. Screen readers read it at once when it appears. |
| `AlertTitle` | `<div>` | What happened, in a few words. |
| `AlertDescription` | `<div>` | What it means, and what to do. |
| `AlertAction` | `<div>` | One button or link that helps. Below the text under 640px. |

Props of `Alert`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'suspicious'` | `'default'` | What kind of message it is. `success` is for something that worked, never for an email that looks safe. `suspicious` is for something that may be an attack, and always says so in words. |
| `icon` | `ReactNode` | | Another icon in place of the variant's own, or `null` for none. |
| `role` | `AriaRole` | `'alert'` | How screen readers announce it. `alert` interrupts when it appears, `status` waits until the reader has finished, and `note` announces nothing, for text that is there from the start. |

<!-- /props -->

| Variant | For | Icon |
| --- | --- | --- |
| `default` | A message without a colour | Bell |
| `info` | Good to know, nothing to do | An i in a circle |
| `success` | Something worked, and the message should stay | Check mark in a circle |
| `warning` | Needs care soon | Triangle |
| `error` | Something failed | Exclamation mark in a circle |
| `suspicious` | An email that may be an attack | Envelope with an exclamation mark |

The bar, the icon and the title take the colour, and the description keeps its ink. Data attribute: `data-variant`.

## How do I adapt it?

1. Another icon: `<Alert icon={<ClockIcon />}>`. The icons of `/icons` are hidden from screen readers; the words carry the meaning.
2. Offer the way out: `<AlertAction><Button variant="secondary">Try again</Button></AlertAction>`.

## What must stay as it is, and why?

- Say in the title what is wrong. The colour only helps people find it, and many cannot see the colour.
- `suspicious` shows a verdict of the backend. Say it in the title too, such as "This email is suspicious", and give the reason (ADR 0044). Never work it out in the page.
- `success` is for a result people come back to, such as a connected mailbox. A short confirmation is a `Toast`. Never use it for an email that looks safe.
- Add it to the page when the thing happens. Screen readers announce what appears, not what was already there.
- Don't make it disappear by itself. People need time to read it.
- Don't show raw error messages from a server. They can hold details that help an attacker.

## Keyboard and screen reader

- It takes no focus. Tab reaches the button in it.
- `role="alert"` interrupts what is being read. Use it only for something urgent.
