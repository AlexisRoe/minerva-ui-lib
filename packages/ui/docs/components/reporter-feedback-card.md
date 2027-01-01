---
type: Component
title: ReporterFeedbackCard
description: "The answer an employee gets after reporting an email: thanks, what it was, and one thing to do."
---

# ReporterFeedbackCard

## What is it for?

The answer an employee gets after reporting an email: thanks, what it was, and one thing to do.

## When should I use something else?

- The moment after pressing "Report email": a `Toast` or one sentence.
- Details for the administrator: `EmailSummaryCard`.

## How do I import it?

```tsx
import { ReporterFeedbackCard } from 'minerva-ui-lib/minerva/reporter-feedback-card'
```

## Smallest working example

```tsx
<ReporterFeedbackCard
  sender="IT team"
  thanks="Thanks for reporting this."
  outcome="It was a phishing email, and it is now in quarantine."
  recommendation="Check the sender address before you open a link."
/>
```

## Parts, props and states

<!-- props: minerva/reporter-feedback-card -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `sender` | `string` | required | Who answers, such as "IT team": a team, or a colleague who agreed to it. Not the reporter. |
| `avatar` | `ReactNode` | | An `Avatar` of the sender. Give it `aria-hidden="true"`, because the name stands beside it. |
| `thanks` | `ReactNode` | required | The thanks: "Thanks for reporting this." Also when the email was harmless. |
| `outcome` | `ReactNode` | required | What it was and what happened, in words: "It was a phishing email, and it is now in quarantine." |
| `recommendation` | `ReactNode` | required | One thing to do or to remember, not three. It may hold a link to a lesson. |

<!-- /props -->

Other `<div>` props are passed on, except `children`.

## How do I adapt it?

1. Place it with `className`.

## What must stay as it is, and why?

- The three parts are separate and required, so that no answer leaves out the thanks.
- Thank people for a harmless email too. Without reports, Minerva has nothing to work with.
- No blame: write "It was a phishing email", never "You failed the phishing test".
- Show it to the reporter only, never on a wall or in a list for others.
- If `outcome` quotes the email, wrap that part in `UntrustedText`.

## Keyboard and screen reader

- It takes no focus by itself, and is read in the order thanks, outcome, recommendation.
- If it appears while people are on the page, put it in an element with `role="status"`.
