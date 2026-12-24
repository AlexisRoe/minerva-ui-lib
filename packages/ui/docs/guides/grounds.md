# The two grounds

A ground is the background a whole view stands on. There are two, and each says something.

| Ground | For |
| --- | --- |
| **Paper** (default) | Reporting, quarantine, feedback, analytics, lessons, settings, every website |
| **Midnight** | Examining a suspicious email and deciding about it |

Midnight says "you are looking at something dangerous, in a safe room". So it is **not a dark mode**, and people cannot switch it. Don't use it for style.

## How to use it

Paper needs only `data-ground="paper"` on `<html>`. A Midnight view asks for its ground:

```tsx
import { useGround } from 'minerva-ui-lib/app'

function InspectEmail() {
  useGround('night')
  return <main>…</main>
}
```

When the person leaves the view, the ground before it comes back.

## Rules

- **One ground for a whole view.** Never mix them, and call `useGround` once per view.
- **Components follow by themselves.** The same `<Button>` is dark on Paper and violet on Midnight. You write no other code.
- **In your own markup use classes named after a use,** such as `bg-card` and `text-muted-foreground`. A class named after a colour, such as `bg-paper`, stays the same on both grounds.
- **A few components are for Paper only,** such as `InfoFlag` and `ActivityCalendar`. Their pages say so.
