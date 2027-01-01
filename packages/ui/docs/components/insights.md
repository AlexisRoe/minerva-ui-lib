---
type: Component
title: Insights
description: One to four figures at the top of an overview, each in a card with its name and a small line that shows how it changed.
---

# Insights

## What is it for?

One to four figures at the top of an overview, each in a card with its name and a small line that shows how it changed.

## When should I use something else?

- Two to four figures that open a report, without a line and without a frame: `MetricsRow`.
- One figure with the smaller figures it is made of, or with a drawing of your own: `StatCard`.
- People need to read single months, or compare teams: `LineChart` or `BarChart` in a `ChartFigure`.
- More than four figures, or the same figure for many teams: `Table`. A `Sparkline` fits into a row.

## How do I import it?

```tsx
import { Insight, Insights } from 'minerva-ui-lib/minerva/insights'
```

## Smallest working example

```tsx
<Insights>
  <Insight title="Reported emails" description="By all teams" value="912" trend={[58, 64, 78, 101]} trendLabel="Rising since March" />
  <Insight title="Waiting" description="Reports without an answer today" value="21" />
</Insights>
```

## Parts, props and states

<!-- props: minerva/insights -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Insights` | `<div>` | Lays out one to four `Insight`s, equally high. Where there is little room, such as on a phone, they stand under each other. |
| `Insight` | `<div>` with a heading | One figure with its name, what it covers, and a small line that shows how it changed. Belongs inside `Insights`. |

Props of `Insight`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | required | What is counted, in a few words. It is set in capitals, so never put text from an email in it. |
| `description` | `string` | required | What the figure covers: the teams, the period. |
| `level` | `2 \| 3 \| 4` | `2` | The level of the title in the outline of the page. |
| `value` | `string` | | The figure, formatted by the app for its language. It can be left out while `loading` is `true`. |
| `loading` | `boolean` | `false` | Shows a `Skeleton` in place of the figure and the line. The title and the description stay. |
| `trend` | `readonly (number \| null)[]` | | The figures of the line, from the oldest to the newest. `null` is a gap. The scale starts at zero. Without any figure there is no line. |
| `trendLabel` | `string` | | The line in words, such as "Rising since March". Screen readers read it after the figure. Required with `trend`. |

<!-- /props -->

- The cards follow the width they get, not the window. Below 768px they stand under each other. From there on two or three stand side by side, and four in pairs. From 1024px on, four stand in one row. On paper there are two or three in a row.
- All cards of a row have the same height, and their figures stand level, also when one name needs two lines.
- The square at the end of the line marks the newest figure. If the newest one is missing, it marks the last one there is.
- One figure gives only the square, and equal figures give a level line. `NaN` and infinite numbers are gaps, like `null`. With no figure at all, the line and its words are left out.

## How do I adapt it?

1. Leave out `trend` if there is nothing to compare with. The figure keeps its place.
2. Format `value` with `Intl.NumberFormat` in the language of the page. Your app also finds the words for `trendLabel`; the library calculates nothing.
3. While the figures load:

   ```tsx
   <Insight title="Waiting" description="Reports without an answer today" loading />
   ```

4. The cards stand below another heading? Set `level={3}`.
5. A figure so long that the line has no room beside it moves the line below. Shorten it, such as "1.2 million".

## What must stay as it is, and why?

- Show totals of teams. Never rank, score or name an employee.
- **The line has the colour of the text,** whether it rises or falls. More reports are neither good nor bad. So no green, no red, no arrow, and no word such as "good" in `trendLabel`.
- `trendLabel` says what the line shows, not the topic: "Rising since March", not "Trend". It is all that a screen reader gets of the line.
- The title is in capitals. Text from an email never goes there.
- After an error, replace the cards with an `Alert`. `loading` is only for figures that will arrive.

## Keyboard and screen reader

- Each title is a heading. After it come the description, the figure and the words for the line. The line itself is hidden.
- While a figure loads, "Loading the figure" is read in its place.
- The cards take no focus.
- In a contrast theme the edges stay, and the line has the colour of the text. On paper it is black.
