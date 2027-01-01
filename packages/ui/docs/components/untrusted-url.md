---
type: Component
title: UntrustedUrl
description: Showing a link from a hostile source, such as a reported email, so a reader can judge it safely.
---

# UntrustedUrl

## What is it for?

Showing a link from a hostile source, such as a reported email, so a reader can judge it safely. It shows the address as text, **never as a link**. It emphasises the host the browser would really visit, and shows a non-ASCII host in Punycode. It shows the address; judging it is the backend's job.

## When should I use something else?

- Minerva's own links: `SafeLink`.
- Untrusted text that is not an address: `UntrustedText`.

## How do I import it?

```tsx
import { UntrustedUrl } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<UntrustedUrl url={finding.url} />
```

## Parts, props and states

<!-- props: security/untrusted-url -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `url` | `string` | required | The address from the untrusted source, exactly as it arrived. |
| `maxLength` | `number` | `200` | How many characters of path, query and fragment to show, and of a name before the host. The host is never cut, unless it is in its coded form and longer than any real one. Then its last 253 are shown. |
| `copyable` | `boolean` | `true` | Shows the "Copy address" button, for people who pass the address on in a ticket or chat. |
| `className` | `string` | | Layout and type size, such as `text-label`. |

<!-- /props -->

Every other `<span>` prop is passed on, except `children`, `dangerouslySetInnerHTML` and `dir`.

What it shows:

- **The real host**, emphasised, as the browser's URL parser reads it. In `https://login.example.com@evil.example/`, `evil.example` is emphasised and the text before `@` is shown muted.
- **Punycode** for a non-ASCII host, with the note "International address, shown in its coded form (Punycode)."
- **Hidden characters** in the path in their coded form, such as `%E2%80%8B` for a zero-width space.
- **A note about hidden characters that are missing.** The browser drops some of them, such as a zero-width space in the domain, or a tab or line break anywhere. The address stands here without them, with the note "This address contained hidden characters. They are left out here." Spaces and line breaks around the address don't count, and neither does what belongs to an emoji that Unicode recommends.
- **A very long address:** the path and a name before the host are cut at `maxLength`. A host in its coded form is cut only if it is longer than 253 characters, which no real one is. Its end stays, because that says whose it is. The note counts the parts that were cut. The copy is always whole.
- **Not a web address**, such as `javascript:alert(1)`: shown as untrusted text, with hidden characters as markers and with no button.

The copy button copies a defanged form, `hxxps://example[.]com/path`, so pasting it into a ticket or chat makes no working link. A status line says whether copying worked. When the browser refuses, a field with the defanged form appears below the button. One click or Tab selects all of it, to copy by hand. The address shown at the top is the real one: a copy of it can become a working link where people paste it.

State attribute on the root: `data-punycode`.

## How do I adapt it?

1. Set the type size with `className`: `className="text-label"`.
2. Turn the button off where copying makes no sense, such as a dense table: `copyable={false}`.

## What must stay as it is, and why?

- Never wrap it in a link or make it clickable. An address from an email is evidence, not a destination.
- Keep Punycode. A look-alike host cannot pass as the real one in its coded form.
- The notes state facts. They have no warning colour and don't say that an address is dangerous.
- Show the backend's finding beside the address, not a verdict of your own.

## Keyboard and screen reader

- Tab reaches the copy button. Enter or Space copies.
- The result is read from a status region: "Copied in a form that does not open as a link."
- The notes are read after the address and before the button.
- After a refused copy, Tab goes from the button to the field "Address that does not open as a link".
- The address itself takes no focus.
