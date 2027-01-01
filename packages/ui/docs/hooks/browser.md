---
type: Hook
title: Browser
description: Hooks for what the browser knows and can do.
sources:
  - id: usehooks
    resource: https://github.com/uidotdev/usehooks
    title: usehooks, by ui.dev
---

# Browser

Hooks for what the browser knows and can do. They store nothing and send nothing.

## useCopyToClipboard

For a button that copies something. Always tell people how it ended: the browser may refuse, and nobody can see the clipboard.

**Something else?** Take `CopyButton`, which has the message built in, unless you need another control. For the address of a link in an email, use `UntrustedUrl`. It copies a form that cannot be clicked by accident.

```tsx
import { useCopyToClipboard } from 'minerva-ui-lib/hooks/use-copy-to-clipboard'

const [state, copy] = useCopyToClipboard()

<Button onClick={() => copy(caseNumber)}>Copy case number</Button>
<p role="status">{state === 'copied' ? 'Copied.' : state === 'failed' ? 'Not copied. Select the text and copy it.' : ''}</p>
```

<!-- hook: use-copy-to-clipboard -->

**Returns** `[state: 'idle' | CopyResult, copy: (text: string) => Promise<CopyResult>]`: how the last try ended (`idle` before the first one and while one runs), and the function that copies. Its promise gives the result of that one try and never rejects.

**`CopyResult`:** How a try to copy ended. Its type is `'copied' | 'failed'`.

<!-- /hook -->

## useDownload

For saving something the page already has, such as a table as CSV.

**Something else?** For a file on the server, use a normal link to it.

```tsx
import { useDownload } from 'minerva-ui-lib/hooks/use-download'

const download = useDownload()

<Button onClick={() => download(csv, 'reports.csv', 'text/csv')}>Save as CSV</Button>
```

<!-- hook: use-download -->

**Returns** `(content: BlobPart, fileName: string, type?: string) => void`: the function that saves: the content (text, bytes or a `Blob`), the name of the file, and its type, `text/plain` if you leave it out. A `Blob` keeps its own. It is the same function on every render.

<!-- /hook -->

## useNetworkState

For saying "You are offline" instead of a general error.

**Something else?** React Query already waits for the network and tries again. Don't block a button because of `online`: the browser is sometimes wrong.

```tsx
import { useNetworkState } from 'minerva-ui-lib/hooks/use-network-state'

const { online } = useNetworkState()
```

<!-- hook: use-network-state -->

**Returns** `NetworkState`: what the browser knows about the connection.

**`NetworkState`:** What the browser says about the connection. Only Chrome and Edge fill in more than `online`.

| Field | Type | What it does |
| --- | --- | --- |
| `online` | `boolean` | `false` means there is no network. `true` doesn't promise that a server can be reached. |
| `downlink` | `number \| null` | Megabits per second, roughly. `null` if the browser doesn't say. |
| `downlinkMax` | `number \| null` | The most the connection could do, in megabits per second. `null` if the browser doesn't say. |
| `effectiveType` | `string \| null` | How fast it feels, such as `4g` or `slow-2g`. `null` if the browser doesn't say. |
| `rtt` | `number \| null` | Milliseconds until an answer comes back, roughly. `null` if the browser doesn't say. |
| `saveData` | `boolean \| null` | Whether the person asked to save data. `null` if the browser doesn't say. |
| `type` | `string \| null` | The kind of connection, such as `wifi`. `null` if the browser doesn't say. |

<!-- /hook -->

## usePreferredLanguage

For formatting a date or number the way the browser is set.

**Something else?** For the texts of the app, use `createI18n`. It picks the language and lets people change it.

```tsx
import { usePreferredLanguage } from 'minerva-ui-lib/hooks/use-preferred-language'

const language = usePreferredLanguage()
const date = new Intl.DateTimeFormat(language).format(received)
```

<!-- hook: use-preferred-language -->

**Returns** `string`: a language tag, such as `en-US` or `de`.

<!-- /hook -->

## useMediaQuery

For a part that behaves differently on a wide window, such as a column that becomes a drawer.

**Something else?** For looks, use CSS, such as `md:` and `motion-reduce:`. For the dark mode of the whole app, use `useSystemGround`.

```tsx
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'

const wide = useMediaQuery('(min-width: 64rem)')
```

<!-- hook: use-media-query -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `query` | `string` | required | The media query |
| `initial` | `boolean` | `true` | The answer where nobody can tell: on a server, which has no window, and in a browser without `matchMedia` |

**Returns** `boolean`: whether it matches now. It follows every change.

<!-- /hook -->

## useOrientation

For a drawing or a camera picture that has to turn with the device.

**Something else?** For the layout, use CSS: `portrait:` and `landscape:`.

```tsx
import { useOrientation } from 'minerva-ui-lib/hooks/use-orientation'

const { angle, type } = useOrientation()
```

<!-- hook: use-orientation -->

**Returns** `Orientation`: the angle and the kind of orientation.

**`Orientation`:** How the screen is turned.

| Field | Type | What it does |
| --- | --- | --- |
| `angle` | `number` | Degrees from the way the device is usually held. |
| `type` | `OrientationType \| 'unknown'` | Such as `portrait-primary` or `landscape-primary`. `unknown` in an old browser. |

<!-- /hook -->

## useVisibilityChange

For stopping work in a tab nobody looks at, such as a clock.

**Something else?** React Query already stops asking the server there.

```tsx
import { useVisibilityChange } from 'minerva-ui-lib/hooks/use-visibility-change'

const visible = useVisibilityChange()
const now = useNow(visible ? 1000 : null)
```

<!-- hook: use-visibility-change -->

**Returns** `boolean`: `false` when the tab is in the background or the window is minimised.

<!-- /hook -->

## useHashRoute

Only for a small tool on one page that has no router. The route stands after the `#`, so the server needs no settings.

**Something else?** For every app, use `createRouter` ([routing](../guides/routing.md)). It also has titles, focus, error pages and a check of redirects.

```tsx
import { navigate, useHashRoute } from 'minerva-ui-lib/hooks/use-hash-route'

const route = useHashRoute()
const page = route === '/settings' ? 'settings' : 'start'

<Button onClick={() => navigate('/settings')}>Settings</Button>
```

<!-- hook: use-hash-route -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `parse` | `(hash: string) => T` | optional | Turns the hash, such as `#/lessons/3`, into a route of your own. Anybody can write a link with any hash, so compare it with the routes you know |

**Returns** `string | T`: the hash without its `#`, such as `/lessons/3`, or what `parse` made of it.

**`scrollToTop`:** Scrolls the window, every `<main>` and everything around it to the top.

**`navigate`:** Goes to a route of `useHashRoute`.

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `route` | `string` | required | Such as `/lessons/3`, with or without `#` |
| `options` | `NavigateOptions` | optional | Whether to scroll to the top |

**`NavigateOptions`:** How to change the route.

| Field | Type | Default | What it does |
| --- | --- | --- | --- |
| `scrollToTop` | `boolean` | `true` | Shows the new page from its top. |

<!-- /hook -->

## Keep it safe

- **Copied text and saved files leave the page.** Never copy an address from an email as it is.
- **Choose the name of a file yourself.** A name from an email can hide its real ending.
- **Save nothing from an email as `text/html`.** Opened from the disk, it is a web page again.
- **Compare a hash with the routes you know,** and never show it. Anybody can write a link with any hash.

## Not in the library

| You look for | Use instead | Why |
| --- | --- | --- |
| `useFetch` | `minerva-ui-lib/query` ([data from the server](../guides/server-state.md)) | Data from the server needs a cache, retries and an end at sign-out |
| `useGeolocation` | Nothing | The security headers switch it off, and Minerva needs no locations |

## Where they come from

All hooks on this page except `useDownload`, `useHashRoute` and `useMediaQuery` are adapted from [usehooks](https://github.com/uidotdev/usehooks) (MIT, © 2023 ui.dev).[^usehooks] The licence is in the package, in `THIRD-PARTY-NOTICES.md`.

[^usehooks]: usehooks, by ui.dev
