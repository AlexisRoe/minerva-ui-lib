---
type: Component
title: Term
description: A word in a sentence that some readers don't know, such as "domain".
---

# Term

## What is it for?

A word in a sentence that some readers don't know, such as "domain". It has a dotted line, and pressing it explains the word. Who knows it reads on.

## When should I use something else?

- Everybody needs the explanation: write it into the sentence.
- More than two sentences, or a picture: a `Link` to a page that explains it.
- The name of an icon button: `Tooltip`.
- Details about a thing on the page, or controls: `Popover`.

## How do I import it?

```tsx
import { Term } from 'minerva-ui-lib/components/term'
```

## Smallest working example

```tsx
<Text>
  The <Term word="domain">The end of an address, such as northwind.example.</Term> stands at the end.
</Text>
```

## Parts, props and states

<!-- props: components/term -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `word` | `string` | required | The word as it stands in the sentence, one to three words long. It is also the title of the explanation. Never text from an email. |
| `children` | `ReactNode` | required | Explains the word in one or two plain sentences. Text only, or words in `<strong>`: it stands in a `<p>`. |
| `className` | string or function of state | | Changes how the word looks, not the explanation. |

<!-- /props -->

States: `aria-expanded`, and `data-popup-open` while the explanation is open.

## How do I adapt it?

1. It takes the font, size and weight of its sentence, so it needs no `className` for them.
2. The explanation in another place, or with a button: build it from `Popover`.

## What must stay as it is, and why?

- **Explain a word once on a page,** where it first appears. A page full of dotted lines is hard to read.
- **Nothing essential goes into the explanation.** People may not open it, and on paper only the word is left, without its line.
- **One to three words.** It is a button, so it does not flow into the next line like text.
- **Never a word from an email.** It would become the title of something Minerva says. Show it with `UntrustedText`.
- It opens on a press, never on hover, so touch and keyboard users reach it too.

## Keyboard and screen reader

- Tab reaches the word. Enter or Space opens the explanation, and the focus moves to it.
- Escape closes it, and the focus returns to the word.
- Screen readers say the word as a button that opens a dialog. The dialog has the word as its name and the explanation as its description.
