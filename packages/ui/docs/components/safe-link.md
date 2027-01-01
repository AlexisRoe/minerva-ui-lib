---
type: Component
title: SafeLink and safeRedirectPath
description: "`SafeLink` is a link to one of Minerva's own destinations: a page in the app, a help address, a privacy notice."
---

# SafeLink and safeRedirectPath

## What is it for?

`SafeLink` is a link to one of Minerva's own destinations: a page in the app, a help address, a privacy notice. It allows only same-origin paths, parts of the same page such as `#findings`, `mailto:` and `https:`. Anything else, such as a `javascript:` URL from a bad API response, renders as plain text.

`safeRedirectPath` checks where to send someone after sign-in or another redirect, when the target comes from a query parameter. It accepts same-origin paths only, and no `#findings`.

## When should I use something else?

- An address from a reported email: `UntrustedUrl`, which never renders a link.
- An everyday link in the app: `Link`, which is this component under a shorter path.
- A button that runs an action: `Button`.

## How do I import it?

```tsx
import { SafeLink, safeRedirectPath } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<SafeLink href="/reports">Your reports</SafeLink>

navigate(safeRedirectPath(searchParams.get('next'), '/'))
```

## Parts, props and states

### SafeLink

<!-- props: security/safe-link -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

<!-- /props -->

Every other `<a>` prop is passed on.

Refused, and rendered as text with a development warning:

- Any scheme other than `https:` and `mailto:`, plain `http:` included.
- `//host` and `/\host`, also percent-encoded, and control characters in a path.
- `#` without a name, and a name with spaces or control characters, also percent-encoded.
- A `render` element that sets its own `href`.

The scheme is read as the browser reads it, so `JAVASCRIPT:` and `java\tscript:` are refused too.

The rendered text has `data-blocked`.

### safeRedirectPath(input, fallback)

Returns `input` if it is a path on this origin, otherwise `fallback`. It refuses:

- absolute URLs, `//host` and `/\host`;
- every percent-encoded layer of those, such as `/%2F%2Fhost` and `/%252F%252Fhost`;
- control characters, encoded or not;
- anything that is not a string.

Use the returned path as it is. A path such as `/.//host` is accepted: it stays on this origin, but the browser resolves it to the path `//host`. Never copy a resolved path (`location.pathname`) into `location.href` (threat model R7).

It throws if `fallback` is itself unsafe, because that is a mistake in the app.

## How do I adapt it?

1. With React Router, pass its link to `render`: `<SafeLink href="/reports" render={(props) => <Link {...props} to={props.href ?? '/'} />} />`.
2. Style a link with `className`. It is underlined by default.

## What must stay as it is, and why?

- Never set `href` on the element you pass to `render`. SafeLink refuses such an element and renders text, because that `href` would replace the checked one.
- Don't turn the blocked text back into a link. The value failed the check for a reason (threat model TM3).
- Always pass a fixed path as the fallback of `safeRedirectPath`, such as `'/'`.

## Keyboard and screen reader

- Tab reaches each allowed link. Enter follows it.
- Blocked text takes no focus and is read as ordinary text.
- The underline shows a link without relying on colour.
