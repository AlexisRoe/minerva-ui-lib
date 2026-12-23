# SafeLink and safeRedirectPath

## What is it for?

`SafeLink` is a link to one of Minerva's own destinations: a page in the app, a help address, a privacy notice. It allows only same-origin paths, `mailto:` and `https:`. Anything else, such as a `javascript:` URL from a bad API response, renders as plain text.

`safeRedirectPath` checks where to send someone after sign-in or another redirect, when the target comes from a query parameter. It accepts same-origin paths only.

## When should I use something else?

- An address from a reported email: `UntrustedUrl`, which never renders a link.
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

| Prop | Type | Notes |
| --- | --- | --- |
| `href` | `string` | A path such as `/reports`, a `mailto:` address, or an `https:` URL. |
| `render` | element or function | Renders another element with the checked `href`, such as your router's link. |
| `rel` | `string` | Kept. External links also get `noopener noreferrer`. |

Every other `<a>` prop is passed on.

Refused, and rendered as text with a development warning:

- Any scheme other than `https:` and `mailto:`, plain `http:` included.
- `//host` and `/\host`, also percent-encoded.
- A name or password before the host: `https://example.com@evil.example`.
- Control, invisible and bidirectional characters, and leading or trailing spaces.
- A `render` element that sets its own `href`.

The rendered text has `data-blocked`.

### safeRedirectPath(input, fallback)

Returns `input` if it is a path on this origin, otherwise `fallback`. It refuses:

- absolute URLs, `//host`, `/\host` and backslashes in the path;
- every percent-encoded layer of those, such as `/%2F%2Fhost` and `/%252F%252Fhost`;
- paths whose dot segments resolve to `//host`, such as `/.//host`;
- control, invisible and bidirectional characters, encoded or not;
- anything that is not a string, and anything over 2,048 characters.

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
