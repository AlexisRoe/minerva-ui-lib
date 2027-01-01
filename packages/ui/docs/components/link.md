---
type: Component
title: Link
description: "Going to another page, or to a part of this one: a page in the app, `#findings`, a help address, a privacy notice."
---

# Link

## What is it for?

Going to another page, or to a part of this one: a page in the app, `#findings`, a help address, a privacy notice. It works in a sentence and on its own.

It is `SafeLink` under its everyday name. The target is checked, so a bad value from an API or a translation renders as text and not as a working link.

## When should I use something else?

- Starting an action: `Button`.
- An address from a reported email: `UntrustedUrl`, which never renders a link.
- Jumping to the main content of the same page: `SkipLink`.

## How do I import it?

```tsx
import { Link } from 'minerva-ui-lib/components/link'
```

## Smallest working example

```tsx
<Link href="/reports">Your reports</Link>
```

## Parts, props and states

<!-- props: components/link -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

<!-- /props -->

Every other `<a>` prop is passed on. Any other target, `javascript:` and `http:` included, renders as text with `data-blocked`, and logs a warning in development. `SafeLink` lists every rule.

## How do I adapt it?

1. With React Router, pass its link to `render`: `<Link href="/reports" render={(props) => <RouterLink {...props} to={props.href ?? '/'} />} />`.
2. Place it with `className`. The text takes the size of the text around it.

## What must stay as it is, and why?

- Keep the underline in running text. Without it, only colour would show the link.
- Name the destination: "Your reports", not "Click here". Screen reader users often jump from link to link.
- Never set `href` on the element you pass to `render`. It would replace the checked one, so Link refuses it and renders text.
- If a link opens a new tab, say so in its text.

## Keyboard and screen reader

- Tab reaches the link. Enter follows it.
- A blocked target takes no focus and is read as ordinary text.
