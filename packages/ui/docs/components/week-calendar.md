---
type: Component
title: WeekCalendar
description: Shows the meetings of a week in columns of hours.
---

# WeekCalendar

## What is it for?

Shows the meetings of a week in columns of hours.

## When should I use something else?

- Reports of a team per day of a month: `ActivityCalendar`.
- Choosing a free time: `TimeSlots`.
- Meetings as a plain list, such as on a phone: `Table` or your own list.

## How do I import it?

```tsx
import { WeekCalendar } from 'minerva-ui-lib/minerva/week-calendar'
```

## Smallest working example

```tsx
<WeekCalendar
  weekStart="2026-11-02"
  now="2026-11-02T10:20"
  meetings={[{ id: 'review', title: 'Design review', start: '2026-11-02T10:00', end: '2026-11-02T11:00' }]}
/>
```

## Parts, props and states

<!-- props: minerva/week-calendar WeekCalendar WeekMeeting -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `WeekCalendar` | `<div>` | Shows the meetings of a week in columns of hours. In a narrow place it shows one day, with buttons for the others. |
| `WeekMeeting` | | One meeting. |

Props of `WeekCalendar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `weekStart` | `string` | required | The first day, as `2026-11-02`. |
| `days` | `number` | `5` | How many days, from 1 to 7. |
| `meetings` | `readonly WeekMeeting[]` | required | The meetings to show, in any order. Those outside the week are left out. |
| `now` | `string` | | The local time now, as `2026-11-02T10:20`. Marks today, the time and the current meeting. Update it every minute. |
| `startHour` | `number` | `8` | The first hour. A meeting before it adds the hours it needs. |
| `endHour` | `number` | `18` | The hour at which the grid ends. A meeting after it adds the hours it needs. |
| `view` | `'week' \| 'day'` | `'week'` | `day` shows one day at every width. |
| `day` | `string` | | The day shown where there is room for one only, as `2026-11-03`, when your app keeps it. Needs `onDayChange`. |
| `defaultDay` | `string` | today, or the first day | The day shown at first where there is room for one only, when the calendar keeps track itself. |
| `onDayChange` | `(day: string) => void` | | Called with the day someone chose, as `2026-11-03`. |

Props of `WeekMeeting`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `id` | `string` | required | Tells the meetings apart, so it is different for each one. |
| `title` | `string` | required | What the meeting is called. Shown as text, whatever it contains. |
| `start` | `string` | required | When it starts, as a local time without a zone: `2026-11-02T10:00`. |
| `end` | `string` | required | When it ends, written like `start`. If it cannot be read or is not after the start, only the start is shown. |
| `href` | `string` | | Makes the meeting a link to a page of your app. Never an address from the invitation. |

<!-- /props -->

All times are local, without a zone: `2026-11-02T10:00`. Convert them to the reader's zone first.

Data attributes: `data-view` on the calendar, `data-date` on a day, `data-now` on the current meeting.

What happens to unusual meetings:

- **At the same time:** they stand side by side.
- **Outside the hours:** the grid grows, so none is lost.
- **Past midnight:** each day shows its piece, with the full time.
- **Shorter than 30 minutes:** it takes the room of 30 minutes. The time in words stays exact.
- **An end that is missing, wrong or before the start:** only the start is shown.
- **A start that cannot be read:** it is left out, and logged as an error in development.

## How do I adapt it?

1. Put your toolbar above it: buttons that change `weekStart`, and a `Select` for `view`.
2. Update `now` every minute from your app.
3. Keep `day` in your state to stay on the same weekday when the week changes.
4. Make it denser or roomier with `[--week-hour:…]` in `className`. Below 3.25rem a meeting of half an hour is smaller than a 24px target.

## What must stay as it is, and why?

- Titles go in as plain strings. Anyone can send an invitation, so the calendar shows them through `UntrustedText`, never as markup.
- `href` is for pages of your app. Never put a link from an invitation there. Show that with `UntrustedUrl` on the meeting's page.
- The current meeting has the word "now" as well as its fill, so it does not depend on the colour.
- It changes to one day by its own width (below 768px), not the window's, so it also works beside a panel.

## Keyboard and screen reader

- Each day is a region with its full name: "Monday, November 2". Its meetings are a list, each with its title and time.
- A long title is cut on the screen and read in full. Give such meetings an `href`, so everyone can open the whole title.
- Tab goes through the meetings that are links. The day buttons move with the arrow keys.
- The line for the time now is decoration. Today is marked as the current date.
- In a contrast theme, each meeting has an edge.
