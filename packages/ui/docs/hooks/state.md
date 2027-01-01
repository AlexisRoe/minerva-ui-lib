---
type: Hook
title: State
description: Small helpers for values that change while a component is on the page.
sources:
  - id: usehooks
    resource: https://github.com/uidotdev/usehooks
    title: usehooks, by ui.dev
---

# State

Small helpers for values that change while a component is on the page. All of them forget everything when the component goes away.

## useToggle

For something that is on or off, such as a panel that is open.

**Something else?** One value and `useState` are just as good if you never turn it around. State that distant components share belongs in `createAppStore`.

```tsx
import { useToggle } from 'minerva-ui-lib/hooks/use-toggle'

const [open, toggle] = useToggle()
```

<!-- hook: use-toggle -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `initial` | `boolean` | `false` | Whether it is on at first |

**Returns** `[on: boolean, toggle: (on?: boolean) => void]`: whether it is on, and the function that switches it. Without an argument it turns around, with `true` or `false` it sets that.

<!-- /hook -->

## useCounter

For a number with limits, such as the step of a short guide.

**Something else?** To let people type a number, use `NumberField`. It counts by itself.

```tsx
import { useCounter } from 'minerva-ui-lib/hooks/use-counter'

const [step, { increment, decrement }] = useCounter(1, { min: 1, max: 4 })
```

<!-- hook: use-counter -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `initial` | `number` | `0` | The first number. Outside the limits it throws |
| `options` | `CounterOptions` | optional | The limits. Without them there are none |

**Returns** `[count: number, actions: CounterActions]`: the number, and what you can do with it.

**`CounterOptions`:** The limits of a counter.

| Field | Type | Default | What it does |
| --- | --- | --- | --- |
| `min` | `number` | optional | The lowest number allowed. |
| `max` | `number` | optional | The highest number allowed. |

**`CounterActions`:** What you can do with a counter.

| Field | Type | What it does |
| --- | --- | --- |
| `increment` | `() => void` | Adds 1. Does nothing at `max`. |
| `decrement` | `() => void` | Takes 1 away. Does nothing at `min`. |
| `set` | `(count: number) => void` | Sets a number. Does nothing if it is outside the limits. |
| `reset` | `() => void` | Goes back to the first number. |

<!-- /hook -->

## useHistoryState

For undo and redo while somebody edits, such as a note or a filter. It keeps every step, so give it small values.

**Something else?** To undo one action, such as a release, show a `Toast` with "Undo". For the back button of the browser, use the router.

```tsx
import { useHistoryState } from 'minerva-ui-lib/hooks/use-history-state'

const { state, set, undo, canUndo } = useHistoryState('')
```

<!-- hook: use-history-state -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `initial` | `T` | required | The first value |

**Returns** `HistoryState<T>`: the value, and what you can do with it.

**`HistoryState`:** A value that remembers its steps.

| Field | Type | What it does |
| --- | --- | --- |
| `state` | `T` | The value now. |
| `set` | `(next: T) => void` | Sets a new value, as a new step. The steps that were undone are gone then. |
| `undo` | `() => void` | Goes one step back. Does nothing if there is none. |
| `redo` | `() => void` | Goes one step forward again. Does nothing if there is none. |
| `clear` | `() => void` | Goes back to the first value and forgets every step. |
| `canUndo` | `boolean` | Whether there is a step back. |
| `canRedo` | `boolean` | Whether there is a step forward. |

<!-- /hook -->

## usePrevious

For comparing with the value from before, such as whether a figure went up.

**Something else?** To react to a change, compare in the event that causes it.

```tsx
import { usePrevious } from 'minerva-ui-lib/hooks/use-previous'

const before = usePrevious(reports)
const more = before !== null && reports > before
```

<!-- hook: use-previous -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `T` | required | The value to watch |

**Returns** `T | null`: the value before the last change, or `null` if it has not changed yet.

<!-- /hook -->

## useIsFirstRender

For leaving something out at first, such as marking a row as new when the whole list has just appeared. It doesn't render again when the answer changes. You see `false` with the next render.

**Something else?** To do something once, use an effect without dependencies.

```tsx
import { useIsFirstRender } from 'minerva-ui-lib/hooks/use-is-first-render'

const first = useIsFirstRender()
```

<!-- hook: use-is-first-render -->

**Returns** `boolean`: `true` in the first render, `false` in every later one.

<!-- /hook -->

## Not in the library

| You look for | Use instead | Why |
| --- | --- | --- |
| `useLocalStorage`, `useSessionStorage` | `createAppStore` with `persist` ([stores](../guides/stores.md)) | What a hook writes to the browser stays after sign-out, and the next person can read it |

## Where they come from

All hooks on this page are adapted from [usehooks](https://github.com/uidotdev/usehooks) (MIT, © 2023 ui.dev).[^usehooks] The licence is in the package, in `THIRD-PARTY-NOTICES.md`.

[^usehooks]: usehooks, by ui.dev
