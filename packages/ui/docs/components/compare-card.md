---
type: Component
title: CompareCard
description: Shows one address, and below it the same address cut into named parts, for people who learn where to look.
---

# CompareCard

## What is it for?

Shows one address, and below it the same address cut into named parts, for people who learn where to look. A thick line marks the part that counts. `CompareCards` puts two or more below each other, such as the real address and the copy.

## When should I use something else?

- One address without an explanation: `UntrustedEmailAddress` or `UntrustedUrl`.
- A whole email: `EmailSummaryCard`.
- Names and values that are not parts of one address: `DescriptionList`.
- A verdict from the backend: say it in words with `Alert`, outside the card.

## How do I import it?

```tsx
import { CompareCard, CompareCards } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<CompareCards>
  <CompareCard
    title="The real one"
    value="service@mail.northwind.example"
    parts={[
      { label: 'Can be anything', text: 'service@mail.' },
      { label: 'The domain', text: 'northwind.example', emphasis: true },
    ]}
  />
  <CompareCard
    title="The copy"
    value="service@northwind.parcels.example"
    parts={[
      { label: 'Can be anything', text: 'service@northwind.' },
      { label: 'The domain', text: 'parcels.example', emphasis: true },
    ]}
  />
</CompareCards>
```

For a web address, add `kind="url"`.

## Parts, props and states

<!-- props: security/compare-card -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `CompareCard` | `<section>` | One address, and below it the same address cut into named parts, for people who learn where to look. It says nothing about safe or dangerous. |
| `CompareCards` | `<div>` | Two or more `CompareCard`s below each other, so that people compare the parts from top to bottom. |

Props of `CompareCard`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | required | What this address is, in your own words, such as "The real one". |
| `value` | `string` | required | The whole address, exactly as it arrived. |
| `parts` | `CompareCardParts` | required | The address cut into named parts, by the author of the text or by the backend. Together they must be the whole address, and exactly one has the emphasis. Otherwise the card shows the address without them. |
| `kind` | `'email' \| 'url'` | `'email'` | What the address is: `email` for an email address, `url` for a web address. Say it: a hostile address can look like both. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The place of the title in the outline of the page. It looks the same at every level. |

<!-- /props -->

Each entry of `parts`:

<!-- props: security/compare-card CompareCardPart -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | What the part is, in your own words, such as "The domain". Shown in capitals, so never text from an email. |
| `text` | `string` | required | The characters of the part, exactly as they stand in the address. Shown as text, whatever it contains. |
| `emphasis` | `boolean` | | Marks the part that counts, with a thicker line and bold text. Exactly one part has it. |

<!-- /props -->

`CompareCard` passes on every other `<section>` prop, except `children`, `dangerouslySetInnerHTML` and `dir`.

**You supply the parts,** or your backend does. The card never works out what a domain is. It shows the address **without the split** if:

- the parts together are not exactly the whole address, or a part is empty or has no label
- not exactly one part has the emphasis. TypeScript finds this too
- a part ends inside a character, such as between a letter and its accent, or inside a domain label with letters like `ü` or `а`
- the address is a web address that the browser would read in another way, such as one with capitals in the domain, a `\` or an `ü` in the path. Write it as the browser shows it: `https://parcels.example/%C3%BC`
- more than 200 characters stand before the @

While you develop, the console says which of these it was. It never logs the address.

State attributes: `data-split` on the root if the parts are shown, `data-emphasis` on the part that counts.

## How do I adapt it?

1. Set `level` to the place of the title in the outline of the page.
2. Use the same labels in each card, so that people can compare them.
3. Place it with `className`.

## What must stay as it is, and why?

- `title` and `label` are your own words. `label` is in capitals, and text from an email never is.
- The parts show exactly what the whole address shows: a look-alike domain in its coded form (Punycode), and hidden characters as markers. A split that hid one of them would help the attacker. So there is none if the domain, or what stands before it, is too long to show whole.
- The emphasis is a thicker line and bold text, not a colour. Green or red would read as a verdict, and the card gives none.
- No link and no button to copy. The address is an example or evidence.

## Keyboard and screen reader

- Each card is a region named after its title.
- The whole address is read first. Then comes a list, with the name of each part before its text.
- Nothing in it takes focus.
- In a contrast theme and on paper, the emphasis stays visible, because it does not depend on a colour.
