# UntrustedUrl

## What is it for?

Showing a link from a hostile source, such as a reported email, so a reader can judge it safely. It shows the address as text, **never as a link**. It emphasises the host the browser would really visit, shows a non-ASCII host in Punycode, and says in plain words when a host name mixes alphabets. It shows the address; judging it is the backend's job.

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

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `url` | `string` | | The address exactly as it arrived. |
| `maxLength` | `number` | `200` | Characters of path, query and fragment to show. The host is never cut. |
| `copyable` | `boolean` | `true` | Shows the "Copy address" button. |
| `className` | `string` | | Layout and type size. |

Every other `<span>` prop is passed on, except `children`, `dangerouslySetInnerHTML` and `dir`.

What it shows:

- **The real host**, emphasised, as the browser's URL parser reads it. In `https://login.example.com@evil.example/`, `evil.example` is emphasised and the text before `@` is shown muted.
- **Punycode** for a non-ASCII host, with the note "International address, shown in its coded form (Punycode)."
- **Mixed alphabets** in one part of the host name, such as a Cyrillic "а" among Latin letters: "This name mixes alphabets: Latin and Cyrillic." Script names come from the browser, in the reader's language. Japanese, Chinese and Korean names that combine Han with their own scripts are not flagged ([ADR 0018](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0018-flag-mixed-script-hosts.md)).
- **Hidden characters** in the path as markers, as in `UntrustedText`.
- **Not a web address**, such as `javascript:alert(1)`: shown as untrusted text, with no button.

The copy button copies a defanged form, `hxxps://example[.]com/path`, so pasting it into a ticket or chat makes no working link. A status line says whether copying worked.

State attributes on the root: `data-mixed-script`, `data-punycode`.

## How do I adapt it?

1. Set the type size with `className`: `className="text-label"`.
2. Turn the button off where copying makes no sense, such as a dense table: `copyable={false}`.

## What must stay as it is, and why?

- Never wrap it in a link or make it clickable. An address from an email is evidence, not a destination (DESIGN.md principle 1).
- Keep the notes. They explain the trick in words for readers who don't read Punycode (ADR 0018).
- A note states a fact, not a verdict. A legitimate address can mix alphabets too.

## Keyboard and screen reader

- Tab reaches the copy button. Enter or Space copies.
- The result is read from a status region: "Copied in a form that does not open as a link."
- The address itself takes no focus.
