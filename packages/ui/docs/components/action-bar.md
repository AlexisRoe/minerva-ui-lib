---
type: Component
title: ActionBar
description: "A bar at the bottom of a list or a form while there is something to decide: rows are selected, or changes are not saved."
---

# ActionBar

## What is it for?

A bar at the bottom of a list or a form while there is something to decide: rows are selected, or changes are not saved. It says what the actions work on, and keeps them in reach.

## When should I use something else?

- The main places of an app on a phone: `BottomNav`.
- One action for one row: a menu or a button in the row.
- Something has happened, and people may take it back: `Toast` with "Undo".
- A short form whose button is always in view: a `Button` at its end.

## How do I import it?

```tsx
import { ActionBar, ActionBarActions, ActionBarDescription, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
```

## Smallest working example

```tsx
function Queue() {
  const [chosen, setChosen] = useState<string[]>([])
  const title = useRef<HTMLHeadingElement>(null)
  return (
    <div>
      <Heading level={1} size="h3" ref={title}>
        Reported emails
      </Heading>
      {/* The table, with a Checkbox in each row that changes `chosen`. */}
      <ActionBar aria-label="Selected emails" open={chosen.length > 0} finalFocus={title}>
        <ActionBarMessage>{chosen.length} of 5 selected</ActionBarMessage>
        <ActionBarDescription>You can undo this for 30 days.</ActionBarDescription>
        <ActionBarActions>
          <Button onClick={() => setChosen([])}>Move to quarantine</Button>
          <Button variant="secondary" onClick={() => setChosen([])}>
            Release
          </Button>
          <Button variant="ghost" onClick={() => setChosen([])}>
            Clear selection
          </Button>
        </ActionBarActions>
      </ActionBar>
    </div>
  )
}
```

## Parts, props and states

<!-- props: components/action-bar -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ActionBar` | `<section>` | Says what is waiting for a decision, and offers the actions. It stays at the bottom of the window while its content scrolls. Make it the last thing beside that content. |
| `ActionBarMessage` | `<p>` | What the actions work on, such as "2 of 5 selected". Screen readers hear it when it has changed, after a short pause. |
| `ActionBarDescription` | `<div>` | One more sentence, such as "You can undo this for 30 days.", or a link. |
| `ActionBarActions` | `<div>` | One primary `Button`, then the alternatives. They stand under the message where there is little room. |

Props of `ActionBar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | required | Names the bar for screen readers, such as "Selected emails" or "Unsaved changes". |
| `open` | `boolean` | required | Whether there is something to decide. Keep the bar in the page and change this, so that its message is read and nothing jumps. |
| `finalFocus` | `RefObject<HTMLElement \| null>` | required | What gets the focus when the bar closes after one of its actions, such as the title of the page. It stays where it is if people were somewhere else. |

<!-- /props -->

Other props go to the element of each part. The app selects rows, saves and takes back; the bar only shows and offers.

States: `data-open`. While it is closed, an empty box stays in the page. After the first time it keeps the height of the bar, so that a page scrolled to its end does not jump.

## How do I adapt it?

1. **Unsaved changes.** Put the bar into the `<form>`, with `<Button type="submit">Save changes</Button>`. Let the browser ask before people leave:

   ```tsx
   function useLeaveWarning(dirty: boolean) {
     useEffect(() => {
       if (!dirty) return
       const ask = (event: BeforeUnloadEvent) => event.preventDefault()
       window.addEventListener('beforeunload', ask)
       return () => window.removeEventListener('beforeunload', ask)
     }, [dirty])
   }
   ```

   The browser asks only when the page is closed, reloaded or left for another site. For links inside your app, use `useBlocker` of React Router with a `Dialog`.

2. **An action that asks first.** Give the `DialogContent` the same `finalFocus`, because the button that opened the dialog goes away with the bar.
3. **A subject or a sender.** Everything from an email goes through `UntrustedText`, in the description:

   ```tsx
   <ActionBarDescription>
     <UntrustedText text={email.subject} maxLength={80} />
   </ActionBarDescription>
   ```

## What must stay as it is, and why?

- **Keep it in the page** and change `open`. If it appears together with its message, some screen readers say nothing.
- **Make it the last child of the element that holds the list or the form.** It stays in view only as long as that element does, and Tab reaches it last. A box of its own around it would stop it from staying in view.
- **Don't set a scroll margin or padding for it.** It measures itself and sets `scroll-padding-bottom` on the box that scrolls. With a `BottomNav` in the same box, it stands above it.
- One primary action, then the alternatives, at most three in all. On a phone they take the room of the content.
- Name what counts in the message: "2 of 5 selected, 20 emails". People then notice when they act on more than they meant.

## Keyboard and screen reader

- What has the focus is never behind the bar. In a table the whole row is in view. If the bar opens over it, the page scrolls just far enough.
- When the bar closes after one of its actions, the focus goes to `finalFocus`. If the app has moved it somewhere else, it stays there.
- The message is read when it has not changed for a second, and only if it is a new one. Typing on does not repeat it.
- It is a region with the name you give it, so people can jump to it.
- In a narrow and very low window, as with a zoom of 400%, it stands after the content and covers nothing.
- On paper the message stays, after the content, because a printed form should say that it is not saved. The actions are left out.
