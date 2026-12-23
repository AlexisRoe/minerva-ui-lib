# Table

## What is it for?

Things with the same details, to compare or go through: reported emails, connectors, lessons.

## When should I use something else?

- The details of one thing: `DescriptionList`.
- A grid to edit like a spreadsheet: this is not one.
- Nothing to show yet: `EmptyState` in place of the table.

## How do I import it?

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from 'minerva-ui-lib/components/table'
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

| Part | Renders | Notes |
| --- | --- | --- |
| `Table` | `<div>` and `<table>` | The box scrolls sideways when the table is too wide. |
| `TableHeader`, `TableBody`, `TableFooter` | `<thead>`, `<tbody>`, `<tfoot>` | |
| `TableRow` | `<tr>` | `data-selected` marks a selected row. |
| `TableHead` | `<th>` | `scope` is `col`. Set `scope="row"` for the heading of a row. |
| `TableCell` | `<td>` | Wraps. |
| `TableCaption` | `<caption>` | Names the table, below it. |

It is markup and style only. Sorting, selecting and paging belong to your app.

## How do I adapt it?

1. Align numbers to the end: `className="text-end tabular-nums"`, on the heading too.
2. For a sorted column, put a `Button` in `TableHead` and set `aria-sort` on the `TableHead`.
3. To keep something on one line, such as a date, use `className="whitespace-nowrap"`.
4. For pages, add `Pagination` below.

## What must stay as it is, and why?

- Give every table a name, with `TableCaption` or `aria-label`.
- Everything from an email, such as subject and sender, goes through `UntrustedText`.
- A selected row has a checked checkbox too. Its fill alone is easy to miss.
- Don't make a whole row a link. Put the link on the words that name the thing.

## Keyboard and screen reader

- When the table is too wide, Tab stops on it and the arrow keys scroll it sideways. Otherwise it is no stop.
- Screen readers announce the name, the number of rows and columns, and the headings of each cell.
