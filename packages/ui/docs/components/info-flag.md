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

It has no props of its own. All `<span>` props are passed on. Paper only.

## How do I adapt it?

1. Place it with `className`, such as above the title of a `FeatureCard`.

## What must stay as it is, and why?

- It is the only place for Info Blue, always on its own wash. Never use it for a verdict or an action.
- Its colours are provisional: the text is below the contrast WCAG AA asks for. So never put something in it that is not also said elsewhere.

## Keyboard and screen reader

- It takes no focus and is read as ordinary text.
