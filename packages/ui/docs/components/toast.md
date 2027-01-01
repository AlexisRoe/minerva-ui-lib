---
type: Component
title: Toast
description: 'A short confirmation after an action, best with a way back: "Email released. Undo".'
---

# Toast

## What is it for?

A short confirmation after an action, best with a way back: "Email released. Undo".

## When should I use something else?

- An error: show it where it happened. A toast may repeat it, but is never the only place.
- A question: `Dialog`, with `variant="alert"` when the action cannot be undone.
- Something people must read: put it on the page.

## How do I import it?

```tsx
import { Toaster, toast } from 'minerva-ui-lib/components/toast'
```

## Smallest working example

Put one `Toaster` at the root of the app. `toast.add` then works everywhere, also outside React.

```tsx
<Toaster />

const id = toast.add({
  title: 'Email released',
  description: 'It is back in 12 inboxes.',
  actionProps: {
    children: 'Undo',
    onClick: () => {
      undoRelease()
      toast.close(id)
    },
  },
})
```

## Parts, props and states

<!-- props: components/toast Toaster ToastProvider ToastPortal ToastViewport Toast ToastContent ToastTitle ToastDescription ToastAction ToastClose -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Toaster` | the toasts, in a portal | Shows the toasts. Put one at the root of the app, and `toast.add` works everywhere. |
| `ToastProvider` | nothing | Holds the queue. `Toaster` includes one. |
| `ToastPortal` | | Puts the toasts above the page. `Toaster` includes one. |
| `ToastViewport` | `<div>` | The corner the toasts appear in: across the bottom on phones, bottom right from 640px, or bottom left in a language from right to left. |
| `Toast` | `<div>` | One toast. Can be swiped away down, or to the side of the screen it stands at. |
| `ToastContent` | `<div>` | The row inside a toast: text, action and close button. |
| `ToastTitle` | `<h2>` | What happened, in a few words. Shows the toast's `title`. |
| `ToastDescription` | `<p>` | One more sentence. Shows the toast's `description`. |
| `ToastAction` | `<button>` | The toast's action, such as Undo. Renders nothing for a toast without `actionProps`. |
| `ToastClose` | `<button>` | Dismisses the toast. |

Props of `Toaster`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `timeout` | `number` | `5000` | How long a toast stays, in milliseconds. `0` keeps it until it is dismissed. A toast with an action always stays. |
| `limit` | `number` | `3` | How many toasts can be seen at once. |
| `toastManager` | `ToastManager<any>` | `toast` | The queue to show, from `createToastManager`. |

<!-- /props -->

`Toaster` puts all the other parts together. Use them yourself only for a custom layout.

| Function | What it is for |
| --- | --- |
| `toast` | Shows and changes toasts from anywhere: `add`, `update`, `close`, `promise`. |
| `createToastManager` | Makes a separate queue. Pass it to `Toaster` as `toastManager`. |
| `useToastManager` | The queue as a hook, for a custom layout. |

| Option of `toast.add` | Notes |
| --- | --- |
| `title`, `description` | What happened. |
| `actionProps` | The button: `children` and `onClick`. A toast with an action stays until dismissed. |
| `timeout` | Milliseconds. Ignored when there is an action. |
| `priority` | `high` announces it at once. Keep the default `low` for confirmations. |

Several toasts form a stack: the newest in front, older ones peeking out behind it. Hover, a tap or focus opens the stack, so every toast and its action can be reached.

States: `data-expanded`, `data-behind` (on the content), `data-swiping`, `data-limited`, and `data-starting-style`, `data-ending-style` during the 200ms slide (off under reduced motion).

## How do I adapt it?

1. Close the toast in the action's `onClick`. The action does not close it by itself.
2. Give people more time with `timeout` on `Toaster`.
3. Build your own `Toaster` from the parts for another layout.

## What must stay as it is, and why?

- A toast with an action never disappears by itself. People who read slowly must be able to undo.
- No icons or colours for success and failure. The words say what happened.
- Never put a reported email's content into a toast without `UntrustedText`.

## Keyboard and screen reader

- New toasts are announced without moving focus.
- F6 moves focus to the toasts and opens the stack, and Tab goes through their buttons. Escape closes the focused toast.
- Timers pause while the pointer or the focus is on a toast.
