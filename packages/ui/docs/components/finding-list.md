---
type: Component
title: FindingList
description: "What the backend found in one email, in order: each finding with its number, a summary, its state in words, and where it was found."
---

# FindingList

## What is it for?

What the backend found in one email, in order: each finding with its number, a summary, its state in words, and where it was found. People press one to read more.

## When should I use something else?

- The number beside a value in the email: `FindingMarker`.
- What happened, and when: `EventList`.
- Findings that nobody can open: `DescriptionList`.
- Many emails to compare: `Table`.

## How do I import it?

```tsx
import { FindingList } from 'minerva-ui-lib/minerva/finding-list'
```

## Smallest working example

```tsx
<FindingList
  aria-label="Findings"
  findings={[
    { number: 1, state: 'passed', summary: 'The signature of the domain is valid', place: 'Headers' },
    { number: 2, state: 'suspicious', summary: 'Replies go to another domain', place: 'Headers' },
  ]}
  onSelect={(number) => openFinding(number)}
  empty="Minerva has no findings yet."
/>
```

The view [Findings of an email](https://minerva-ui.mnrv.cc/?path=/docs/views-inspect-findings-of-an-email--docs) shows it beside an email, with the details of a finding.

## Parts, props and states

<!-- props: minerva/finding-list FindingList Finding -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `FindingList` | `<div>` with an `<ol>` of buttons | The findings about one email in order, each with its number, its state in words and its place. |
| `Finding` | | One thing the backend found. |

Props of `FindingList`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `findings` | `readonly Finding[]` | required | The findings, in the order to show them. |
| `selected` | `number` | | The number of the finding that is open. |
| `onSelect` | `(number: number, event: MouseEvent<HTMLButtonElement>) => void` | required | Called with the number of the finding someone pressed. Your app decides what opens. `event.currentTarget` is the button, to give the focus back to. |
| `empty` | `string` | required | What to say when there is no finding, such as "Nothing matches this filter." Never "safe". |
| `aria-label` | `string` | | What screen readers call the list: "Findings". Required, unless `aria-labelledby` is set. |
| `aria-labelledby` | `string` | | The `id` of the heading above the list. Required, unless `aria-label` is set. |

Props of `Finding`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `number` | `number` | required | Its number, which tells the findings apart and stands in its `FindingMarker` too. Keep it when you filter. |
| `state` | `'suspicious' \| 'warning' \| 'passed'` | required | What the backend says about it: `suspicious`, `warning`, or `passed` for a check without a finding. |
| `summary` | `string` | required | What was found, in one sentence. May quote the email. |
| `place` | `string` | | Where it was found, in a word or two: "Headers", "Links". Left out if it has no place in the email. |

<!-- /props -->

The states are "Suspicious", "Warning" and "Check passed", in the language of the page. An open finding has `aria-current="true"`.

## How do I adapt it?

1. **Show what is open** with `selected`. If the finding takes the place of the list, leave it out.
2. **A filter** above it with `ToggleGroup`. Keep the numbers, because the same ones stand in the email: 1, 4, 7.
3. **Name it after its heading** with `aria-labelledby`.
4. **The details of a finding** are yours. Build them from `Heading`, `Badge` and `DescriptionList`, and show the evidence with `UntrustedText`.

## What must stay as it is, and why?

- It shows what the backend sends. It finds, sorts and judges nothing ([ADR 0026](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0026-frontend-renders-backend-judges.md)).
- Summary and place go through `UntrustedText`, because they can quote the email. They are strings, never markup.
- A passed check has no colour and is never called "safe". Write `empty` in the same way: say what is true, not that all is well.

## Keyboard and screen reader

- An `<ol>` with one button for each finding: "Finding 2: Replies go to another domain, Suspicious, Headers".
- Move the focus to the heading of what opens. `event.currentTarget` in `onSelect` is the button to give it back to.
