---
type: Component
title: UntrustedEmailAddress
description: Showing an email address from a hostile source, such as the sender of a reported email.
---

# UntrustedEmailAddress

## What is it for?

Showing an email address from a hostile source, such as the sender of a reported email. It shows the address as text, **never as a link**, with a non-ASCII domain in Punycode. It shows the address; judging it is the backend's job.

## When should I use something else?

- A web address: `UntrustedUrl`.
- A display name or a subject: `UntrustedText`.
- A whole email: `EmailSummaryCard`, which uses this component for the sender's address.

## How do I import it?

```tsx
import { UntrustedEmailAddress } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<UntrustedEmailAddress address={email.address} />
```

## Parts, props and states

<!-- props: security/untrusted-email-address -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `address` | `string` | required | The email address from the untrusted source, exactly as it arrived, without a display name. |
| `maxLength` | `number` | `200` | How many characters before the @ to show. The domain is never cut, unless it has hidden or foreign characters and is longer than any real one. Then its last 253 are shown. |
| `className` | `string` | | Layout and type size, such as `text-label`. |

<!-- /props -->

Every other `<span>` prop is passed on, except `children`, `dangerouslySetInnerHTML` and `dir`.

What it shows:

- **Punycode** for a non-ASCII domain, with the note "International address, shown in its coded form (Punycode)."
- **Hidden characters** as markers, as in `UntrustedText`. In the domain also a variation selector that would be harmless in a text, because it does not belong there.
- **A very long address:** the part before the @ is cut at `maxLength`. A domain with hidden characters or a coded form is cut only if it is longer than 253 characters, which no real one is. Its end stays, because that says whose it is. The note counts the parts that were cut.
- **A letter no domain may contain** as its code point, such as `[U+0430]`.

State attribute on the root: `data-punycode`.

## How do I adapt it?

1. Set the type size with `className`: `className="text-label"`.

## What must stay as it is, and why?

- Never wrap it in a link. An address from an email is evidence, not somebody to write to.
- Keep Punycode. A look-alike domain cannot pass as the real one in its coded form.
- The note states a fact. Many honest companies have an international domain.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text, with the name of each hidden character.
