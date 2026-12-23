# AlertDialog

## What is it for?

Confirming an action that cannot be undone, such as "Delete this email?". It names the consequence and starts on the least harmful choice.

## When should I use something else?

- A decision that can be undone: `Dialog`, or just do it and offer Undo in a `Toast` (Phase 4).
- An error message: put it beside the thing that failed, not in a dialog.
- A form: `Dialog`.

## How do I import it?

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'minerva-ui-lib/components/alert-dialog'
```

## Smallest working example

`AlertDialogAction` does not close the dialog, as in shadcn. The app closes it when the work is done, so it can show that it is busy or that something failed.

```tsx
const [open, setOpen] = useState(false)

<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogTrigger render={<Button variant="secondary" />}>Delete email</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete this email?</AlertDialogTitle>
      <AlertDialogDescription>It is removed from 12 inboxes. This cannot be undone.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep email</AlertDialogCancel>
      <AlertDialogAction onClick={() => deleteEmail().then(() => setOpen(false))}>Delete email</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Parts, props and states

| Part | Renders | Notes |
| --- | --- | --- |
| `AlertDialog` | nothing | `open`, `onOpenChange`, `defaultOpen`. |
| `AlertDialogTrigger` | `<button>` | Use `render={<Button variant="secondary" />}`. |
| `AlertDialogContent` | portal, backdrop and panel | Needs an `AlertDialogTitle` and an `AlertDialogCancel`. |
| `AlertDialogHeader` | `<div>` | Title and description. |
| `AlertDialogTitle` | `<h2>` | The question. |
| `AlertDialogDescription` | `<p>` | The consequence. |
| `AlertDialogFooter` | `<div>` | Cancel first, then the action. Stacked below 640px, the action on top. |
| `AlertDialogCancel` | `<button>` | Closes the dialog. Has focus when it opens. `variant` is `secondary`. |
| `AlertDialogAction` | `<button>` | A `Button`, `destructive` by default. Does not close the dialog. |
| `AlertDialogOverlay`, `AlertDialogPortal` | | For custom layouts. `AlertDialogContent` already includes both. |

States: `data-open`, `data-closed`, and `data-starting-style`, `data-ending-style` during the 120ms fade and zoom (off under reduced motion).

## How do I adapt it?

1. An action that is serious but not destructive: `<AlertDialogAction variant="primary">`.
2. Change the width with `className` on `AlertDialogContent`. The default is `max-w-lg`, 32rem.
3. Start focus elsewhere with `initialFocus` on `AlertDialogContent`, never on the destructive action.

## What must stay as it is, and why?

- Both buttons are verbs that name the result: "Delete email" and "Keep email", not "OK" and "Cancel".
- The description says what is lost. People confirm by reading, not by colour.
- Red is only for actions that cannot be undone, never for an email verdict (ADR 0024).
- A click outside does not close it, so nobody dismisses the question by accident.
- In development, a missing title or cancel button logs an error.

## Keyboard and screen reader

- Enter or Space on the trigger opens it, and focus moves to `AlertDialogCancel`. Pressing Enter again changes nothing.
- Tab and Shift+Tab stay inside.
- Escape closes it without acting, and focus returns to the trigger.
- It has the role `alertdialog`, named by the title and described by the description.
