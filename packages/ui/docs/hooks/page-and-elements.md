---
type: Hook
title: Page and elements
description: Hooks for the window, the keyboard and the size and place of elements.
sources:
  - id: usehooks
    resource: https://github.com/uidotdev/usehooks
    title: usehooks, by ui.dev
---

# Page and elements

Hooks for the window, the keyboard and the size and place of elements. Ask first whether CSS can do it: it is faster and never flickers.

## useEventListener

For an event outside your component, such as a key anywhere on the page.

**Something else?** For an element you render yourself, use its prop, such as `onClick`.

```tsx
import { useEventListener } from 'minerva-ui-lib/hooks/use-event-listener'

useEventListener('keydown', (event) => {
  if (event.key === 'Escape') close()
})
```

<!-- hook: use-event-listener -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `eventName` | `string` | required | The event, such as `keydown` |
| `handler` | `(event: Event) => void` | required | What happens then. It may be a new function on every render |
| `target` | `RefObject<Element \| null> \| Window \| Document` | `window` | `window`, `document`, or the ref of an element that is there from the first render |
| `options` | `boolean \| AddEventListenerOptions` | optional | The options of `addEventListener`, such as `{ passive: true }` |

**Returns** nothing.

<!-- /hook -->

## useKeyPress

For something that shows only while a key is held, such as details with Shift. A key that is a letter gives another name together with Shift: `A`, not `a`.

**Something else?** For a shortcut, use `useEventListener`. Never make a key the only way: not everyone has a keyboard.

```tsx
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'

const detailed = useKeyPress('Shift')
```

<!-- hook: use-key-press -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `key` | `string` | required | The name of the key as in `KeyboardEvent.key`, such as `Shift` |

**Returns** `boolean`: `true` while the key is down. A key that chooses Chinese characters in an input method does not count. When the window loses the focus the key counts as released, because the browser no longer reports it.

<!-- /hook -->

## useMeasure

For a drawing that needs its size in numbers, such as a chart.

**Something else?** For a layout, use CSS, such as container queries with `@container`.

```tsx
import { useMeasure } from 'minerva-ui-lib/hooks/use-measure'
import { Chart } from './chart.tsx'

const [ref, { width }] = useMeasure<HTMLDivElement>()

<div ref={ref}>{width !== null && <Chart width={width} />}</div>
```

<!-- hook: use-measure -->

**Returns** `[ref: (element: T | null) => void, size: Measurement]`: a ref for the element, and its size.

**`Measurement`:** The size of an element, with its padding and border.

| Field | Type | What it does |
| --- | --- | --- |
| `width` | `number \| null` | In pixels. `null` before the first measurement. |
| `height` | `number \| null` | In pixels. `null` before the first measurement. |

<!-- /hook -->

## useIntersectionObserver

For noticing that an element comes into view, such as the end of a list that loads more.

**Something else?** People who use a keyboard need a button "Show more" too. For pages of results, use `Pagination`.

```tsx
import { useIntersectionObserver } from 'minerva-ui-lib/hooks/use-intersection-observer'

const [ref, entry] = useIntersectionObserver<HTMLDivElement>({ threshold: 0 })
const atEnd = entry?.isIntersecting ?? false

<div ref={ref} />
```

<!-- hook: use-intersection-observer -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `IntersectionObserverInit` | optional | The options of the browser's `IntersectionObserver`. `threshold` is how much of the element must be in view, from 0 to 1. Here it is 1 if you leave it out, which an element taller than the window never reaches |

**Returns** `[ref: (element: T | null) => void, entry: IntersectionObserverEntry | null]`: a ref for the element, and what the browser saw last: `entry?.isIntersecting` says whether it is in view. The entry is `null` before the first look.

<!-- /hook -->

## useWindowScroll

For something that depends on how far the page is scrolled, such as a button back to the top.

**Something else?** For a header that stays, use `sticky top-0`. In an app with `Sidebar`, the content scrolls and not the window. People who asked for less motion should not get `behavior: 'smooth'`.

```tsx
import { useWindowScroll } from 'minerva-ui-lib/hooks/use-window-scroll'

const [{ y }, scrollTo] = useWindowScroll()

<Button onClick={() => scrollTo({ top: 0 })}>Back to the top</Button>
```

<!-- hook: use-window-scroll -->

**Returns** `[position: WindowScrollPosition, scrollTo: ScrollToFn]`: the position, and a function that scrolls the page.

**`ScrollToFn`:** Scrolls the page, to `x` and `y` or with the options of `window.scrollTo`. Its type is `(xOrOptions: number | ScrollToOptions, y?: number) => void`.

**`WindowScrollPosition`:** How far the page is scrolled.

| Field | Type | What it does |
| --- | --- | --- |
| `x` | `number \| null` | Pixels from the left. `null` before the first measurement. |
| `y` | `number \| null` | Pixels from the top. `null` before the first measurement. |

<!-- /hook -->

## useWindowSize

For something that needs the size of the window in numbers.

**Something else?** For another layout on small screens, use CSS: `md:`.

```tsx
import { useWindowSize } from 'minerva-ui-lib/hooks/use-window-size'

const { width, height } = useWindowSize()
```

<!-- hook: use-window-size -->

**Returns** `WindowSize`: its width and height.

**`WindowSize`:** The size of the window's content.

| Field | Type | What it does |
| --- | --- | --- |
| `width` | `number \| null` | In pixels. `null` before the first measurement. |
| `height` | `number \| null` | In pixels. `null` before the first measurement. |

<!-- /hook -->

## useLockBodyScroll

For your own layer over the whole page, such as a picture in full size. The page scrolls again when the last component that holds it is gone.

**Something else?** `Dialog`, `Drawer` and `Select` already do this.

```tsx
import { useLockBodyScroll } from 'minerva-ui-lib/hooks/use-lock-body-scroll'

function FullPicture() {
  useLockBodyScroll()
  return <div className="fixed inset-0 bg-background">{picture}</div>
}
```

<!-- hook: use-lock-body-scroll -->

**Returns** nothing.

<!-- /hook -->

## usePageLeave

For a quiet reminder, such as that a draft is not sent yet. It works only with a mouse: nobody on a phone or with a keyboard sees it.

**Something else?** Nothing important may depend on it. To keep a draft, save it while people type.

```tsx
import { usePageLeave } from 'minerva-ui-lib/hooks/use-page-leave'

usePageLeave(() => setReminder(true))
```

<!-- hook: use-page-leave -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `onPageLeave` | `() => void` | required | What happens then |

**Returns** nothing.

<!-- /hook -->

## Where they come from

All hooks on this page are adapted from [usehooks](https://github.com/uidotdev/usehooks) (MIT, © 2023 ui.dev).[^usehooks] The licence is in the package, in `THIRD-PARTY-NOTICES.md`.

[^usehooks]: usehooks, by ui.dev
