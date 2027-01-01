---
type: Component
title: Dialog
description: A decision that needs full attention before the page continues, such as "Release this email?".
---

# Dialog

## What is it for?

A decision that needs full attention before the page continues, such as "Release this email?". The rest of the page is inert while it is open.

## When should I use something else?

- Extra detail beside the page: `Drawer`.
- A confirmation after the fact: a `Toast` with Undo.
- A hint: `Popover` or `Tooltip`.

## How do I import it?

```tsx
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
```

## Smallest working example

```tsx
<Dialog>
  <DialogTrigger render={<Button variant="secondary" />}>Release email</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Release this email?</DialogTitle>
      <DialogDescription>It goes back to the inboxes of 12 people.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose render={<Button variant="secondary" />}>Keep in quarantine</DialogClose>
      <DialogClose render={<Button />} onClick={release}>Release email</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Parts, props and states

<!-- props: components/dialog -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Dialog` | nothing | Holds the parts, and whether the dialog is open. Controlled with `open` and `onOpenChange`, or not. |
| `DialogTrigger` | `<button>` | Opens the dialog. Use `render={<Button />}` to make it a Minerva button. |
| `DialogClose` | `<button>` | Closes the dialog. Label it with a verb, and use `render={<Button variant="secondary" />}`. In an alert it is the harmless answer ("Keep email"), and has focus first. |
| `DialogPortal` | | Puts its content above the page. Only for custom layouts: `DialogContent` already includes one. |
| `DialogOverlay` | `<div>` | Dims the page behind the dialog. Only for custom layouts: `DialogContent` already includes one. |
| `DialogContent` | portal, backdrop and panel | The panel with everything the dialog says. Needs a `DialogTitle`. |
| `DialogHeader` | `<div>` | Groups the title and the description. |
| `DialogFooter` | `<div>` | Holds the actions. Stacked below 640px, with the main action on top. |
| `DialogTitle` | `<h2>` | The dialog's name, announced when it opens. |
| `DialogDescription` | `<p>` | What the dialog is about, or the consequence of its main action. |

Props of `Dialog`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'alert'` | `'default'` | `alert` asks before something that cannot be undone. It needs an answer: a click outside does not close it, and focus starts on the harmless way out. |
| `open` | `boolean` | | Whether it is open, when your app decides. Needs `onOpenChange`. |
| `onOpenChange` | `(open: boolean, eventDetails: ChangeEventDetails) => void` | | Called when the dialog wants to open or close. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first, when the dialog keeps track itself. |

Props of `DialogContent`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `true`, and `false` in an alert | Puts an X in the top right corner. |

<!-- /props -->

States: `data-open`, `data-closed` and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom from 95% (off under reduced motion).

The X is read as "Close", from the `ui` strings. `MinervaProviders` with `i18n` passes it on; without them, development logs an error. A dialog that only informs needs no button in the footer.

### Before something that cannot be undone

```tsx
const [open, setOpen] = useState(false)

<Dialog variant="alert" open={open} onOpenChange={setOpen}>
  <DialogTrigger render={<Button variant="secondary" />}>Delete email</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Delete this email?</DialogTitle>
      <DialogDescription>It is removed from 12 inboxes. This cannot be undone.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose render={<Button variant="secondary" />}>Keep email</DialogClose>
      <Button variant="destructive" onClick={() => deleteEmail().then(() => setOpen(false))}>Delete email</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

It has the role `alertdialog`. A click outside does not close it, so nobody dismisses the question by accident. Focus starts on the first `DialogClose`, so pressing Enter again changes nothing.

## How do I adapt it?

1. Control it with `open` and `onOpenChange` when the app decides when to close.
2. Change the width with `className`: `<DialogContent className="max-w-md">`. The default is `max-w-lg`, 32rem.
3. Leave out parts you don't need, such as the footer.
4. Wrap it in an app component, such as `ReleaseEmailDialog`, in `src/components/`.

## What must stay as it is, and why?

- Every dialog needs a `DialogTitle`. Without it, a screen reader announces only "dialog". In development, a dialog without one logs an error, and so does an alert without a `DialogClose`.
- `variant="alert"` is only for what cannot be undone. Everything else happens at once and offers Undo in a `Toast`.
- Don't put an X in an alert. The two answers say what happens; an X does not.
- Buttons are verbs that name the result, not "OK" and "Cancel".
- Don't put a reported email's content or links inside Minerva's own buttons.

## Keyboard and screen reader

- Enter or Space on the trigger opens the dialog and moves focus inside it.
- Tab and Shift+Tab stay inside the dialog.
- Escape closes it, and focus returns to the trigger.
- The title and description are linked to the panel with `aria-labelledby` and `aria-describedby`.
