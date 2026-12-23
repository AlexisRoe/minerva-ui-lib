# SuggestedAction

## What is it for?

The step Minerva suggests, in violet, with another way beside it: "Quarantine email" and "Mark as safe". Midnight only.

## When should I use something else?

- The main action on Paper: `Button`.
- An action that cannot be undone: an `AlertDialog` with a `destructive` button.

## How do I import it?

```tsx
import { AlternativeAction, SuggestedAction } from 'minerva-ui-lib/night/suggested-action'
```

## Smallest working example

```tsx
<div className="flex flex-wrap gap-2.5">
  <SuggestedAction onClick={quarantine} alternative={<AlternativeAction onClick={markAsSafe}>Mark as safe</AlternativeAction>}>
    Quarantine email
  </SuggestedAction>
</div>
```

## Parts, props and states

| Part | Prop | Notes |
| --- | --- | --- |
| `SuggestedAction` | `alternative` | Required: an `AlternativeAction`. It is rendered right after the suggestion. |
| `AlternativeAction` | | |

Both take the props of `Button`, except `variant`.

## How do I adapt it?

1. The two buttons are siblings. Lay them out with the element around them.
2. A third way, such as "Ask a colleague", is another `AlternativeAction` after them.
3. After the action, offer Undo in a `Toast`.

## What must stay as it is, and why?

- The alternative is required, because Minerva suggests and the administrator decides. Don't hide or disable it.
- One suggestion per view. Violet means "suggested next step" and nothing else, never "safe" or "dangerous".
- Call `useGround('night')` in the view. On Paper both log an error in development.

## Keyboard and screen reader

- Tab reaches the suggestion first, then the alternative. Enter or Space presses.
