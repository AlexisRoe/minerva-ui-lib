---
type: Component
title: Badge
description: 'A short label on a thing: a category, a count, a state in words, such as "In quarantine", or a label that people name and colour themselves.'
---

# Badge

## What is it for?

A short label on a thing: a category, a count, a state in words, such as "In quarantine", or a label that people name and colour themselves.

## When should I use something else?

- Something people can press: `Button`, or a `Link`.
- A sentence, or a reason: text.
- A form error: `Field`.

## How do I import it?

```tsx
import { Badge } from 'minerva-ui-lib/components/badge'
```

## Smallest working example

```tsx
<Badge variant="secondary">In quarantine</Badge>
```

## Parts, props and states

<!-- props: components/badge -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'outline' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'suspicious'` | `'default'` | How much it stands out, or which state it names. A state always needs the word too, such as "Suspicious". `success` is for something that worked, never for an email that looks safe. With `color` it is always `outline`. |
| `color` | `'red' \| 'orange' \| 'yellow' \| 'green' \| 'blue' \| 'purple' \| 'gray'` | | For a label that people named and coloured themselves, such as "Urgent": a small square in the colour they chose, before the word. Never for a state, and only with `outline`. A colour that is not in the list shows no square. |
| `render` | element or function | | Renders another element, such as `<li>`. |

<!-- /props -->

Other props go to the `<span>`. Data attribute: `data-variant`.

## How do I adapt it?

1. Use `secondary` for most badges, `default` for the one that should be seen first, and `outline` for a category or a plain fact, such as a version.
2. For a state, use `info` (in progress, good to know), `success` (it worked), `warning` (waiting, needs care), `error` (failed) or `suspicious` (may be an attack).
3. For a label that people named themselves, such as "Urgent", use `color` with the colour they chose:

   ```tsx
   <Badge color="red">
     <UntrustedText text={label.name} maxLength={40} />
   </Badge>
   ```

   The seven are `red`, `orange`, `yellow`, `green`, `blue`, `purple` and `gray`. A small square shows the colour, and the word stands beside it without a fill.
4. **`color` or a state?** Minerva found it or did it: a state, with `variant`. A person sorts with it: `color`. Something you want to stand out in your app is neither.
5. People add or remove a label with a `Select` and an `IconButton` beside the badge, as in "Labels" under Patterns in Storybook. A badge itself is nothing people press.
6. An icon inside is 10px. Give it `aria-hidden="true"`; the words carry the meaning.

## What must stay as it is, and why?

- The word names the state, such as "Suspicious", and the reason stands beside the badge. Many people miss a colour, and a colour alone sounds more certain than a finding is (ADR 0044).
- `suspicious` shows a verdict of the backend. Never work it out in the page.
- `success` says that a step worked, such as "Released" or "Connected". Never use it for an email that looks safe: a missed attack would carry a green mark.
- Colour belongs to states. `color` is the one exception in a badge, so only the square has it and never the ground. TypeScript refuses it beside a state ([ADR 0060](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0060-labels-in-badge-have-a-colour.md)).
- Never choose `color` in the app, and never read a meaning from it. A green label on an email does not say that it is safe, and some colours look alike to many people. The word says what is meant.
- A label is untrusted: somebody typed or imported it. Give it as `UntrustedText`. A colour that is not in the list shows no square, and the word stays.
- Text from an email keeps its own letters in a badge if it goes through `UntrustedText`. Capitals would hide look-alikes.
- Keep it to one to three words. A badge does not wrap. Only a label of people can be longer than you expect: give it `className="max-w-full whitespace-normal"`, and the `UntrustedText` in it `wrap-anywhere`.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text, so its words must make sense on their own: "3 new", not "3".
- The square of `color` is hidden from screen readers. In a contrast theme it is left out.
