---
type: Hook
title: Time
description: Hooks for waiting, repeating and slowing down.
sources:
  - id: usehooks
    resource: https://github.com/uidotdev/usehooks
    title: usehooks, by ui.dev
---

# Time

Hooks for waiting, repeating and slowing down. Every timer ends when the component goes away.

## useDebounce

For waiting until somebody has finished, such as a search that asks the server only when typing stops.

**Something else?** For something that should keep moving meanwhile, use `useThrottle`.

```tsx
import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'

const search = useDebounce(typed, 300)
const { data } = useQuery({ queryKey: ['reports', search], queryFn: () => findReports(search) })
```

<!-- hook: use-debounce -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `T` | required | The value that changes often |
| `delay` | `number` | required | How long it must stay the same, in milliseconds |

**Returns** `T`: the value from before, until the new one has stayed the same for `delay`.

<!-- /hook -->

## useThrottle

For following something that changes all the time, but not at every step, such as a preview beside a `Slider`.

**Something else?** For only the last value, use `useDebounce`.

```tsx
import { useThrottle } from 'minerva-ui-lib/hooks/use-throttle'

const shown = useThrottle(position, 200)
```

<!-- hook: use-throttle -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `T` | required | The value that changes often |
| `interval` | `number` | `500` | The shortest time between two updates, in milliseconds |

**Returns** `T`: the value, updated at most once in each `interval`. The last value always arrives.

<!-- /hook -->

## useTimeout

For something that happens once after a while, such as a message that goes away.

**Something else?** A `Toast` goes away by itself, and stays while somebody reads it. Give people enough time, and never let a timer take away something they still need.

```tsx
import { useTimeout } from 'minerva-ui-lib/hooks/use-timeout'

useTimeout(() => setSaved(false), saved ? 5000 : null)
```

<!-- hook: use-timeout -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `callback` | `() => void` | required | What happens. It may be a new function on every render |
| `delay` | `number \| null` | required | How long to wait in milliseconds, or `null` to call it off. A new number starts the wait again |

**Returns** nothing.

<!-- /hook -->

## useInterval

For something that happens again and again, such as the next step of a picture series.

**Something else?** To ask the server again, use `refetchInterval` of React Query. For the time, use `useNow`. Anything that moves for more than five seconds needs a way to stop it.

```tsx
import { useInterval } from 'minerva-ui-lib/hooks/use-interval'

useInterval(() => showNext(), playing ? 8000 : null)
```

<!-- hook: use-interval -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `callback` | `() => void` | required | What happens each time. It may be a new function on every render |
| `delay` | `number \| null` | required | The time between two calls in milliseconds, or `null` to pause |

**Returns** nothing.

<!-- /hook -->

## useNow

For words that depend on the time, such as "5 minutes ago".

**Something else?** For the moment something happens, use `Date.now()` in that event.

```tsx
import { useNow } from 'minerva-ui-lib/hooks/use-now'

const now = useNow(60_000)
const minutes = Math.floor((now - received) / 60_000)
```

<!-- hook: use-now -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `interval` | `number \| null` | required | How often to look at the clock in milliseconds, or `null` to stop |

**Returns** `number`: the time as in `Date.now()`, from the last look.

<!-- /hook -->

## Where they come from

All hooks on this page except `useNow` are adapted from [usehooks](https://github.com/uidotdev/usehooks) (MIT, © 2023 ui.dev).[^usehooks] The licence is in the package, in `THIRD-PARTY-NOTICES.md`.

[^usehooks]: usehooks, by ui.dev
