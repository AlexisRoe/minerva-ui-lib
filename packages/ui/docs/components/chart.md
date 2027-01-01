---
type: Component
title: Chart
description: Shows how figures change or compare, and says what they mean.
---

# Chart

## What is it for?

Shows how figures change or compare, and says what they mean. Every chart stands in a `ChartFigure` and reads from top to bottom: the message, what is counted, the drawing, the chosen point as a sentence, and the same figures as a table.

## When should I use something else?

| You want to show | Take |
| --- | --- |
| Change over time, for one to six datasets | `LineChart` |
| A few points side by side | `BarChart` |
| Many kinds, each with its own course | `SmallMultiples` |
| One figure for each row of a table or a list | `Bar` |
| Only the direction, beside a key figure | `Insights`, or `Sparkline` in a table row or a card of your own |
| One figure | `StatCard` |
| A part of a fixed scale, such as a full mailbox | `Meter` |
| Exact values that people look up | `Table` |
| Parts of a whole | `Bar` in a list, never a pie |

A chart shows teams, never one person.

## How do I import it?

```tsx
import { Bar, BarChart, ChartFigure, LineChart, SmallMultiples, Sparkline } from 'minerva-ui-lib/components/chart'
```

## Smallest working example

```tsx
<ChartFigure title="Reports doubled since October" subtitle="Reported emails per month, all teams">
  <LineChart
    points={['2026-10', '2026-11', '2026-12']}
    pointName="Month"
    datasets={[{ name: 'Reports', values: [48, 77, 101] }]}
  />
</ChartFigure>
```

## Parts, props and states

<!-- props: components/chart -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `ChartFigure` | `<figure>` with a heading | The frame of every chart: the message, what is counted, then the drawing. |
| `LineChart` | `<div>` with an `<svg>`, a slider and a table | How figures change over time, with an optional goal. Belongs inside a `ChartFigure`. |
| `BarChart` | `<div>` with an `<svg>`, a slider and a table | Compares figures for a few points, for one dataset or several side by side. Belongs inside a `ChartFigure`. |
| `SmallMultiples` | `<div>` with a list of `<svg>`s, their sliders and one table | One small bar chart for each kind, all on one scale, so no colours and no key are needed. Choosing a point in one chooses it in all. Belongs inside a `ChartFigure`. |
| `Bar` | `<svg>` | One bar for a table cell or a list. Screen readers skip it, so the figure stands beside it as text. |
| `Sparkline` | `<svg>` | A small line without axes, for a card or a table row. Screen readers skip it, so say beside it what it shows. |

Props of `ChartFigure`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | required | The message as a sentence, such as "Twice as many people report as a year ago". While it loads, the topic. |
| `subtitle` | `string` | required | One line on what is counted, for whom and when. |
| `level` | `2 \| 3 \| 4` | `2` | The level of the headline in the outline of the page. |
| `status` | `'ready' \| 'loading' \| 'empty' \| 'private' \| 'failed'` | `'ready'` | `loading`, `empty` for no figures yet, `private` for a group so small that a figure could point to one person, and `failed`. Each shows a sentence in place of the children. For `private`, your server must leave the figures out. |
| `reason` | `string` | | Your own sentence for `empty`, `private` or `failed`, such as what happens next. |
| `onRetry` | `() => void` | | Loads the figures again. With `failed` it shows the button "Try again". |
| `children` | `ReactNode` | | A `LineChart`, a `BarChart`, `SmallMultiples`, or your own list or table with a `Bar` in it. |

Props of `LineChart`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `readonly string[]` | required | What the figures belong to, in order. A month as `2026-12` or a day as `2026-12-25` is written in the language of the page. Everything else, such as the name of a team, stays as it is. |
| `pointName` | `string` | required | What one point is, such as "Month". It heads the first column of the table. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit or a percentage. |
| `numbersOpen` | `boolean` | | Whether the table is open at first. Open it for a report on paper, because closed parts print closed. |
| `datasets` | `ChartDatasets` | required | One to six rows of figures. If more arrive, the table takes the place of the drawing and says why. |
| `goal` | `number` | | A figure to reach, drawn as a dashed line. |
| `sentence` | `(index: number) => string` | | Writes one point as your own sentence, such as "December: 36 of 100 people". Left out, the library writes one. |

Props of `BarChart`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `readonly string[]` | required | What the figures belong to, in order. A month as `2026-12` or a day as `2026-12-25` is written in the language of the page. Everything else, such as the name of a team, stays as it is. |
| `pointName` | `string` | required | What one point is, such as "Month". It heads the first column of the table. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit or a percentage. |
| `numbersOpen` | `boolean` | | Whether the table is open at first. Open it for a report on paper, because closed parts print closed. |
| `datasets` | `ChartDatasets` | required | One to six rows of figures. If more arrive, the table takes the place of the drawing and says why. |
| `sentence` | `(index: number) => string` | | Writes one point as your own sentence, such as "December: 36 of 100 people". Left out, the library writes one. |

Props of `SmallMultiples`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `points` | `readonly string[]` | required | What the figures belong to, in order. A month as `2026-12` or a day as `2026-12-25` is written in the language of the page. Everything else, such as the name of a team, stays as it is. |
| `pointName` | `string` | required | What one point is, such as "Month". It heads the first column of the table. |
| `format` | `Intl.NumberFormatOptions` | | How the figures read. The options of `Intl.NumberFormat`, such as a unit or a percentage. |
| `numbersOpen` | `boolean` | | Whether the table is open at first. Open it for a report on paper, because closed parts print closed. |
| `datasets` | `readonly ChartDataset[]` | required | As many kinds as you like: each has its own drawing and needs no colour. `earlier` and `state` do nothing here. |

Props of `Bar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` | required | How long the bar is, from 0 to `max`. A figure outside is drawn at the nearest end. |
| `max` | `number` | `100` | The figure of a full bar. Use the same for every bar that people compare. |
| `mark` | `number` | | Another figure to compare with, such as the whole company, drawn as an upright line. Say in words what it is. |

Props of `Sparkline`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `values` | `readonly (number \| null)[]` | required | The figures, in order. `null` is a gap. The scale starts at zero. |
| `className` | `string` | | The height, such as `h-16`. It is as wide as its place. |

<!-- /props -->

### A dataset

| Field | Type | What it does |
| --- | --- | --- |
| `name` | `string` | What it is called. It may come from outside. Never name a person. |
| `values` | `(number \| null)[]` | One figure for each point. `null` means that nobody counted, which is not zero. |
| `earlier` | `boolean` | Another period to compare with. It stays grey, and counts as one of the six. |
| `state` | `'info' \| 'suspicious' \| 'success' \| 'error' \| 'warning'` | Only if the chart is about states, such as sent and failed. |

### Colours

Datasets take their colour and mark in this order. You cannot choose others. The first four are easy to tell apart with a red-green colour deficiency too, so use no more if you can.

| Dataset | Token | Mark |
| --- | --- | --- |
| 1 | `foreground` | Heavy line, square |
| 2 | `info` | Circle |
| 3 | `warning` | Square with an edge |
| 4 | `error` | Cross |
| 5 | `success` | Diamond |
| 6 | `suspicious` | Triangle |
| `earlier` | `muted-foreground` | Thin line, no mark |

A dataset with a `state` takes the colour of that state, and the others take what is left. Give either every dataset a state or none.

### Data that is not perfect

| What arrives | What people see |
| --- | --- |
| No points, or no figure at all | "No figures yet" |
| `null`, `NaN` or an infinite number | A gap in the drawing, "no value" in the sentence and the table |
| A figure between two gaps, or only one figure | Its mark |
| Negative figures | The scale goes below zero |
| More figures than points | "Point 13" as the name of the point |
| Seven datasets or more | A sentence and the table, in place of the drawing |

The scale always contains zero. Its end is a round number, chosen from the figures.

## How do I adapt it?

1. **Compare with another period:** give the second dataset `earlier: true`. It stays grey.
2. **Show a goal:** `goal={4}` on `LineChart`.
3. **Units:** `format={{ style: 'unit', unit: 'hour', unitDisplay: 'long' }}`. The words follow the language of the page.
4. **Your own sentence:** the library says "December 2026: This year 36, Last year 18." If your app can say it better, write it yourself:

   ```tsx
   <ChartFigure title="A third of all people report" subtitle="People who reported at least one email, of 100">
     <LineChart
       points={['2026-11', '2026-12']}
       pointName="Month"
       datasets={[{ name: 'People', values: [34, 36] }]}
       sentence={(index) => ['November: 34 of 100 people.', 'December: 36 of 100 people.'][index] ?? ''}
     />
   </ChartFigure>
   ```

5. **No chart to show:** set `status` to `loading`, `empty`, `private` or `failed`. `reason` replaces the library's sentence, and `onRetry` adds a button:

   ```tsx
   <ChartFigure title="People who report" subtitle="Per month, all teams" status="failed" onRetry={() => load()} />
   ```

6. **Datasets from a server:** the list has no fixed length, so TypeScript refuses it. Check it, or say that you know: `datasets={list as ChartDatasets}`. A longer list still shows the table.
7. **Bars in a table:** put `<Bar value={63} mark={50} />` below the number in the cell, and say in the `subtitle` what the mark is.
8. **Steps to a result:** a list with a name, a number and a `Bar` for each step, all with the same `max`. The story "From report to result" shows it.
9. **A small line in a card:** `<Sparkline values={[58, 61, 101]} />`. Its height is a class, such as `h-16`. A card with a name, a figure and a line is ready-made: `Insights`.
10. **For a report on paper:** `numbersOpen` prints the table too.

## What must stay as it is, and why?

- **The headline says the message,** not the topic: "Answers now arrive within 4 hours", not "Time to an answer". Only while there are no figures does it name the topic.
- **Names stay at the lines or in the key.** Many people cannot tell some of the colours apart, so colour is never the only difference.
- **Six datasets are the limit.** Never leave one out or put some into one on your own without saying so.
- **Bars: up to about 40 in one drawing.** With more, the marks above them have no room, and only their order tells them apart. Take `LineChart` or `SmallMultiples`.
- **`private` hides nothing by itself.** Your server must leave out the figures of small groups, so that they never reach the browser.
- **The library does not calculate or judge.** Totals, shares and "better than last year" come from your app.
- **Names may come from outside.** Hidden characters are made visible, as in `UntrustedText`. Never put a name into the `title` or the `subtitle` that comes from an email.

## Keyboard and screen reader

- The drawing is one stop for Tab: a slider. The arrow keys go from point to point, Home and End to the first and the last.
- Screen readers read the headline of the figure as the name of the slider, and each point as the sentence that stands below the drawing. The drawing itself is hidden from them.
- In `SmallMultiples` each kind has a slider with its own name. All of them move together.
- A finger or a mouse can press anywhere in the drawing.
- `Bar` and `Sparkline` are hidden from screen readers. The figure must stand beside them as text.
- In a contrast theme all datasets have the colour of the text, and their marks differ. On paper there is a key in place of the slider and the sentence.
