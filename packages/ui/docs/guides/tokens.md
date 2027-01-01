---
type: Guide
title: Colours, sizes and other tokens
description: Which class do I use?
---

# Colours, sizes and other tokens

A token is a design decision with a name, such as `card` for the colour of a card. Use the class with that name, and your view looks right on both grounds.

```tsx
<section className="rounded-xl bg-card p-6 text-card-foreground shadow-card">
  <h2 className="font-display text-title font-black">Reported this week</h2>
  <p className="text-label text-muted-foreground">Figures for the whole team.</p>
</section>
```

## Colours

Use only colours that are named after their use. They change with the [ground](grounds.md).

| For | Class |
| --- | --- |
| The page | `bg-background`, `text-foreground` |
| A card on it | `bg-card`, `text-card-foreground` |
| Supporting sentences | `text-muted-foreground` |
| A quiet surface | `bg-muted` |
| A hovered or highlighted row | `bg-accent`, `text-accent-foreground` |
| Lines | `border-border`, and `border-border-quiet` for many close together |
| The outline of a field | `border-input` |
| An error in a form | `text-destructive`. Never for a verdict about an email |
| A state | `bg-info`, `bg-success`, `bg-warning`, `bg-error`, `bg-suspicious`, each with its `text-…-foreground`. Always with a word |

`label-red` to `label-gray` are only for `Badge`: write `<Badge color="red">`, never the class.

There are also classes named after a colour, such as `bg-paper` or `text-ink`. They stay the same on both grounds, so they are for the library itself, and may change in any release. In `manifest.json` they have `"internal": true`. Tailwind's own colours, such as `bg-red-500`, do nothing here.

## Text

`text-body`, `text-label` and `text-caption` for reading, `text-title`, `text-h3` and `text-h2` for headings. Size and line height come together. The components `Heading` and `Text` also set the font and the weight, so take them first.

There are three weights: `font-normal`, `font-bold` and, for the headline font, `font-black`. `font-medium` and `font-semibold` mean bold. What to use instead is in [Text](../components/text.md#how-do-i-make-something-stand-out).

`font-mono` is for data, such as times, amounts and identifiers. `text-badge` belongs to `Badge` and `InfoFlag`.

## Space

Tailwind's scale, where one step is 4px: `gap-2.5` is 10px, `p-6` is 24px. The space above and below a band of a website comes from `Section`.

## Corners and shadows

Corners are square: `rounded-lg` for controls and `rounded-xl` for cards are both zero. The components keep these classes, although they change nothing: the names are those of shadcn, so its updates stay easy to compare. `rounded-full` is for radio buttons and dots. `shadow-card` draws the thin edge of a card, `shadow-card-ring-strong` a heavy one, and `shadow-raised` the hard shadow of what lies above the page. Tailwind's own, such as `rounded-2xl` and `shadow-md`, do nothing here, so nothing round or soft slips in.

## Every token

- In Storybook, "Foundations" shows each one with its value and contrast: https://minerva-ui.mnrv.cc
- `tokens` in `manifest.json` lists name, class, value and use.
- Without Tailwind, load `minerva-ui-lib/variables.css`. Every token is a CSS variable there, such as `var(--card)`.

Is something missing? Take the closest token, and see step 6 of [Adapting components](../adapting.md).
