# FindingBubble

## What is it for?

One finding about an email, in plain language: what was checked, what was found, and the technical detail. Midnight only.

## When should I use something else?

- A message from Minerva about the app itself: `Alert`.
- The email the finding is about: `EmailSummaryCard`.

## How do I import it?

```tsx
import { FindingBubble } from 'minerva-ui-lib/night/finding-bubble'
```

## Smallest working example

```tsx
<FindingBubble
  label="Sender"
  finding="The display name says your bank, but the address belongs to another domain."
  detail="From: service@parcel.example.com"
/>
```

## Parts, props and states

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` | What was checked: "Sender", "Links", "Attachment". |
| `finding` | `string` | One plain sentence. |
| `detail` | `string` | Optional. The technical side, such as an address or a header, shown as `Code`. |

Other `<div>` props are passed on, except `children`. `finding` and `detail` are shown through `UntrustedText`, so 300 characters at most, and hidden characters become visible.

## How do I adapt it?

1. Put several in a list with 12px between them: `<ul className="flex flex-col gap-3">`.
2. Call `useGround('night')` in the view. On Paper the component logs an error in development.

## What must stay as it is, and why?

- The order is fixed: the sentence everyone understands comes before the detail.
- It takes strings, because a finding quotes the email it is about (threat model TM1).
- The backend judges, this component shows (ADR 0026). No colour or icon for good or bad: write "Suspicious", and the reason.

## Keyboard and screen reader

- It takes no focus. In a list, screen readers say how many findings there are.
