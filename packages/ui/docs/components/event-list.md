---
type: Component
title: EventList
description: "What happened, with the newest first and a heading for each day: the log of an app, or the history of one email or one integration."
---

# EventList

## What is it for?

What happened, with the newest first and a heading for each day: the log of an app, or the history of one email or one integration. Each entry reads like a sentence: who, and what.

## When should I use something else?

- Things with the same details, to compare or sort: `Table`.
- Steps that follow each other: `WorkflowSteps`.
- A conversation: `Message`.
- Something that has just happened: `Toast`.

## How do I import it?

```tsx
import { EventList } from 'minerva-ui-lib/components/event-list'
```

## Smallest working example

```tsx
<EventList
  events={[
    { id: '9012', at: '2026-12-23T10:44:00Z', who: 'Robin Sommer', what: 'saw who reported 4711', badge: 'Name seen' },
    { id: '9011', at: '2026-12-23T10:43:00Z', who: 'Robin Sommer', what: 'moved 20 emails to quarantine' },
  ]}
/>
```

## Parts, props and states

<!-- props: components/event-list -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `events` | `readonly EventListEvent[]` | required | What happened, in any order. The newest stands first. Without any, nothing is shown. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The level of the days in the outline of the page, one below the heading above the list. |
| `timeZone` | `string` | | Whose clocks count, such as `UTC` or `Europe/Berlin`. Left out, those of the device. If you set it, say so on the page. |
| `today` | `string` | | The day to call "Today", as `2026-12-23`. Left out, it is the day by the clock. For pages drawn on a server, and for tests. |

<!-- /props -->

It has no states of its own. Without events it shows nothing, so say so with an `EmptyState`.

## How do I adapt it?

1. **A second line** with `detail`: a reason, or "Before: One year. Now: 90 days."
2. **Below another heading** set `level={3}`. The days are then smaller too.
3. **One time zone for everybody** with `timeZone="UTC"`, where people in several places read the same log. Say on the page which one it is.
4. **A filter** above it with `ToggleGroup`. Say how many entries are left in a `Text` with `role="status"`, because nobody hears a list get shorter.

## What must stay as it is, and why?

- Every text goes through `UntrustedText`, because names and actions may come from a mail server. It takes strings and no markup.
- `badge` is in capitals, so it holds only your own words. Capitals hide look-alikes.
- `at` has its distance to UTC, such as `Z` or `+01:00`. Without it nobody knows which moment is meant, and the entry stands at the end without a time.
- A log that says who looked at a name is personal data. Show it only to the roles that may read it, and don't show employees beside their mistakes.
- The list shows what the backend sends. Whether an entry is true or complete, only the backend knows.

## Keyboard and screen reader

- Each day is a heading, and names its list. People jump from day to day.
- Nothing in it takes the focus.
- Screen readers read the time, then the sentence, the second line and the badge.
- On paper no entry is cut in two.
