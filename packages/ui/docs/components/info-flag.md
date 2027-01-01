---
type: Component
title: InfoFlag
description: A small editorial note, such as "New lesson".
---

# InfoFlag

## What is it for?

A small editorial note, such as "New lesson".

## When should I use something else?

- A state, a category or a count: `Badge`.
- A verdict about an email: words in a sentence, with the reason.
- A message people must read: `Alert`.

## How do I import it?

```tsx
import { InfoFlag } from 'minerva-ui-lib/minerva/info-flag'
```

## Smallest working example

```tsx
<InfoFlag>New lesson</InfoFlag>
```

## Parts, props and states

<!-- props: minerva/info-flag -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `InfoFlag` | `<span>` | A small editorial note, such as "New lesson". Never a verdict, never a call to action. |

<!-- /props -->

It has no props of its own. All `<span>` props are passed on.

## How do I adapt it?

1. Put it above the title of a `FeatureCard`, or beside a name in a list.
2. Place it with `className`, such as `className="ml-2"`.

## What must stay as it is, and why?

- Keep it to two or three words. It stays on one line, so a sentence would not fit.
- Blue means "good to know". Never use it for a verdict or an action.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text.
