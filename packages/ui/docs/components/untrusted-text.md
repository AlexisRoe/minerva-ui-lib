---
type: Component
title: UntrustedText
description: "Showing a string from a hostile source: the subject, sender name or attachment name of a reported email."
---

# UntrustedText

## What is it for?

Showing a string from a hostile source: the subject, sender name or attachment name of a reported email. It renders the string as text, never as markup. Characters a reader cannot see become labelled markers, so a file named `invoice[U+202E]fdp.exe` cannot pose as `invoiceexe.pdf`. The character in the middle turns the direction of the text after it.

## When should I use something else?

- An address from an email: `UntrustedUrl`, which emphasises the real host and never renders a link.
- Minerva's own text, from your translations: plain JSX. React already escapes it.
- The HTML body of an email: not supported.

## How do I import it?

```tsx
import { UntrustedText } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<UntrustedText text={email.subject} />
```

## Parts, props and states

<!-- props: security/untrusted-text -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string` | required | The untrusted string: a subject, a sender name, a file name. Shown as text, never as markup. |
| `maxLength` | `number` | `300` | How many characters to show, counted as a reader would: an emoji or an accented letter is one. Longer text is cut and says so. |
| `className` | `string` | | Layout and type size, such as `text-label`. |

<!-- /props -->

Every other `<span>` prop is passed on, except `children`, `dangerouslySetInnerHTML` and `dir`. Those are removed even if JavaScript passes them.

- Control, zero-width and bidirectional characters are replaced by a marker: the code point (`U+202E`) on screen, and "Hidden character: right-to-left override" for screen readers and on hover. The character itself is never rendered.
- **Emoji stay whole:** each one that Unicode recommends for general use, such as 👩‍💻, with every skin tone, and the flags of England, Scotland and Wales. Some are built with joiners or tag characters, which nobody sees. Those are kept only inside such an emoji. Before it, after it, and in a combination Unicode does not list, each one gets its marker.
- The browser has the list. An emoji newer than the browser gets a marker until the browser is updated. So does an incomplete spelling, such as a heart on fire without its variation selector (U+FE0F), and every joined emoji after the first 1,000 of a text.
- **Variation selectors** are invisible and choose how the character before them is drawn. One stays without a marker where Unicode knows it: after an emoji with two styles, such as ❤, a Chinese character, a Mongolian letter, and some letters of Burmese. Names of people and places use them. Anywhere else, and from the second one in a row, each gets its marker.
- **What this cannot show:** one selector after each of those characters can still carry a little hidden data, about 5 bits for a Chinese character.
- **Accents:** a letter keeps up to 15 marks, more than any script needs. Each one after them gets a marker, "Hidden character: broken character".
- The text sits in `<bdi>`, so right-to-left text keeps its direction without moving the interface around it. Its first letter decides the direction. With `className="block"` it also starts at that side.
- Longer text is cut and followed by "Shortened: showing 300 of 412 characters." A marker counts as one character, and so does everything that one letter holds beyond 16 code points. The root gets `data-truncated`.

## How do I adapt it?

1. Set the type size and colour on the parent or with `className`: `className="text-label"`.
2. Lower `maxLength` where space is short, such as a table cell: `maxLength={80}`.

## What must stay as it is, and why?

- It takes a string, not children. A component for untrusted content stays closed on purpose (spec 6.2): children would let markup back in.
- Don't remove the markers or the `<bdi>`. They are the protection against disguised file names and look-alike text (threat model TM1).
- Put Minerva's own buttons outside the card that holds the email, as `EmailSummaryCard` does.

## Keyboard and screen reader

- Nothing inside takes focus.
- A screen reader reads each marker as "Hidden character:" and its name, and reads the shortened note.
