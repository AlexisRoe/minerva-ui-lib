---
type: Component
title: EmailSummaryCard
description: Shows a reported or quarantined email as a quotation inside a ring, with Minerva's own buttons below it.
---

# EmailSummaryCard

## What is it for?

Shows a reported or quarantined email as a quotation inside a ring, with Minerva's own buttons below it. Everything in the ring is hostile input: it appears as text, whatever it contains.

## When should I use something else?

- One string from an email: `UntrustedText`. One link: `UntrustedUrl`. One email address: `UntrustedEmailAddress`.
- Many emails to compare: `Table`, with `UntrustedText` in the cells.
- The HTML body of an email: not supported (threat model, section 6).

## How do I import it?

```tsx
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
```

## Smallest working example

```tsx
<EmailSummaryCard
  sender={email.sender}
  address={email.address}
  subject={email.subject}
  links={email.links}
  actions={<Button>Release email</Button>}
/>
```

## Parts, props and states

<!-- props: minerva/email-summary-card -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `sender` | `string` | required | The display name, exactly as it arrived. Shown as text, whatever it contains. |
| `address` | `string` | | The address behind the name. Pass it whenever you have it: the two often disagree. A non-ASCII domain is shown in Punycode. |
| `subject` | `string` | required | The subject, exactly as it arrived. Shown as text, whatever it contains. |
| `received` | `string` | | When it arrived, formatted for the reader. |
| `links` | `readonly string[]` | | The addresses the email links to. Shown as text, never as links. |
| `attachments` | `readonly string[]` | | The file names of the attachments. |
| `actions` | `ReactNode` | | Minerva's own buttons. They stand below the ring, so an email cannot pass as one of them. |

<!-- /props -->

Other `<div>` props are passed on, except `children`. The rows without a value are left out.

## How do I adapt it?

1. Leave out `actions` where people only read.
2. To let people copy an address, put an `UntrustedUrl` below the card. It copies a form that does not open as a link.
3. Place it with `className`.

## What must stay as it is, and why?

- It takes strings, not elements. Children would let an email's markup back in (threat model TM1).
- Minerva's buttons stay outside the ring. Inside it, a subject line could pose as one of them.
- Don't put the logo, a verdict or a badge inside the ring. They would look like part of the email, or make the email look approved.

## Keyboard and screen reader

- The ring is a region named "Reported email", so screen readers say where the quotation starts and ends.
- Nothing inside it takes focus. Tab goes straight to the actions.
