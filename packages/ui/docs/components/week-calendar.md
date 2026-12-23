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

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `weekStart` | `string` | | The first day, `2026-11-02`. |
| `days` | `number` | `5` | 1 to 7. |
| `meetings` | `WeekMeeting[]` | | `id`, `title`, `start`, `end`, and `href` to make it a link. |
| `now` | `string` | | `2026-11-02T10:20`. Marks today, the line and the current meeting. |
| `startHour`, `endHour` | `number` | `8`, `18` | A meeting outside them adds the hours it needs. |
| `view` | `'week' \| 'day'` | `'week'` | `day` shows one day at every width. |
| `day`, `defaultDay` | `string` | today, or the first day | The day shown where there is room for one. |
| `onDayChange` | `(day: string) => void` | | |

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
