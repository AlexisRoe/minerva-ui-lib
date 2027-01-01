---
type: Component
title: Table
description: "Things with the same details, to compare or go through: reported emails, connectors, lessons."
---

# Table

## What is it for?

Things with the same details, to compare or go through: reported emails, connectors, lessons.

## When should I use something else?

- The details of one thing: `DescriptionList`.
- A grid to edit like a spreadsheet: this is not one.
- Nothing to show yet: `EmptyState` in place of the table.

## How do I import it?

```tsx
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
```

## Smallest working example

```tsx
<Table>
  <TableCaption>Reported emails</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Subject</TableHead>
      <TableHead>State</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell><UntrustedText text={email.subject} /></TableCell>
      <TableCell>In quarantine</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Parts, props and states

<!-- props: components/table -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Table` | `<div>` and `<table>` | The table, in a box that scrolls sideways when the table is too wide. Name it with `TableCaption` or `aria-label`. |
| `TableHeader` | `<thead>` | The row of headings. |
| `TableBody` | `<tbody>` | The rows. |
| `TableFooter` | `<tfoot>` | The totals. |
| `TableRow` | `<tr>` | One thing with its details, or the headings of the columns. |
| `TableHead` | `<th>` | The heading of a column, or of a row. |
| `TableCell` | `<td>` | One detail. Long text wraps. |
| `TableCaption` | `<caption>` | Names the table, and stands below it. |

Props of `Table`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `layout` | `'auto' \| 'fixed'` | `'auto'` | `auto` lets the content decide the widths. `fixed` keeps the width set on each `TableHead`, such as `className="w-20"`, and columns without one share the rest. |

Props of `TableRow`:

| Prop | Type | What it does |
| --- | --- | --- |
| `data-selected` | `boolean \| ''` | Marks a selected row. Its checkbox is checked too. |

Props of `TableHead`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `scope` | `string` | `'col'` | What it heads: a column with `col`, or a row with `row`. |
| `short` | `string` | | A shorter heading, such as "Sched.", for a fixed table narrower than 28rem. Screen readers always read the full one. |

<!-- /props -->

It is markup and style only. Sorting, selecting and paging belong to your app.

## How do I adapt it?

1. Align numbers to the end: `className="text-end tabular-nums"`, on the heading too.
2. For a sorted column, put a `Button` in `TableHead` and set `aria-sort` on the `TableHead`.
3. To keep something on one line, such as a date, use `className="whitespace-nowrap"`.
4. To set the widths yourself, use `layout="fixed"` with a width on the headings. Columns without a width share the rest, and a heading that does not fit ends in "…".
5. On phones, give long headings a `short` form. It is shown where a fixed table is narrower than 28rem.

   ```tsx
   <Table layout="fixed" aria-label="Bookings by week">
     <TableHeader>
       <TableRow>
         <TableHead className="w-20">Week of</TableHead>
         <TableHead short="Sched." className="text-end">Scheduled</TableHead>
       </TableRow>
     </TableHeader>
     …
   </Table>
   ```

6. For pages, add `Pagination` below.
7. For actions on the selected rows, add `ActionBar` after the table.

## What must stay as it is, and why?

- Give every table a name, with `TableCaption` or `aria-label`.
- Everything from an email, such as subject and sender, goes through `UntrustedText`.
- A selected row has a checked checkbox too. Its fill alone is easy to miss.
- Don't rely on "…" on a touch screen: nobody can see the rest there. Use `short`, or a shorter word.
- Don't make a whole row a link. Put the link on the words that name the thing.

## Keyboard and screen reader

- When the table is too wide, Tab stops on it and the arrow keys scroll it sideways. Otherwise it is no stop.
- Screen readers announce the name, the number of rows and columns, and the headings of each cell.
- On paper the head is repeated on each page, and no row is cut in two.
