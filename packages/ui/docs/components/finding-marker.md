---
type: Component
title: FindingMarker
description: A small square with the number of a finding, beside the thing the finding is about.
---

# FindingMarker

## What is it for?

A small square with the number of a finding, beside the thing the finding is about. The same number stands in the `FindingList`, so people see where to look.

## When should I use something else?

- All findings in order: `FindingList`. It brings its own markers.
- A state without a number: `Badge`.
- The number of a step: `StepNumeral`.
- A line of a header that proves a finding: `CodeEditorView`, which marks lines.

## How do I import it?

```tsx
import { FindingMarker } from 'minerva-ui-lib/minerva/finding-marker'
```

## Smallest working example

```tsx
<FindingMarker number={5} state="suspicious" summary="Replies go to another domain" onClick={() => openFinding(5)} />
```

The view [Findings of an email](https://minerva-ui.mnrv.cc/?path=/docs/views-inspect-findings-of-an-email--docs) shows it beside each value of an email, together with the list.

## Parts, props and states

<!-- props: minerva/finding-marker -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `number` | `number` | required | The number your app gave the finding. The same one stands in the list. |
| `state` | `'suspicious' \| 'warning' \| 'passed'` | required | What the backend says about it. Never worked out in the browser. |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | | Opens the finding, and makes the marker a button. Left out, the marker is decoration: say the same in words beside it. |
| `summary` | `string` | | What was found, in one sentence: the name of the button. Required with `onClick`. May quote the email. |

<!-- /props -->

Data attribute: `data-state`, with the value of `state`. Without `onClick` it takes the props of a `<span>`, with it those of a `<button>`.

## How do I adapt it?

1. **Beside words that say the same,** leave out `onClick`. The marker is then decoration.
2. **Several findings about one value** get a marker each. Leave 20px between them on a touch screen, so that their targets don't overlap: `className="flex gap-2 pointer-coarse:gap-5"` on the element around them.
3. **Beside a quoted value** put it outside the edge of the quotation, as the view does.

## What must stay as it is, and why?

- The state comes from your backend. The browser never works it out ([ADR 0026](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0026-frontend-renders-backend-judges.md)).
- A passed check is an outline without a colour. One passed check does not make an email safe.
- The colour only helps to find it. The state stands in words in the list and in the finding.
- Don't put it inside a quoted email. There, an email could show a button that looks the same.
- `summary` may quote the email. In the name of the button, each hidden character is replaced by its name, and a long text is cut after 300 characters.

## Keyboard and screen reader

- With `onClick` it is a button: "Finding 5: Replies go to another domain". Move the focus to what opens, and back to the marker when people return.
- Without `onClick` it is hidden from screen readers, and the Tab key passes it by.
- It is 24px large, and 44px for a finger on a touch screen. The text around it does not move.
