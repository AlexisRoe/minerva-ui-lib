import { type ComponentProps, createContext, type ReactElement, use, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'

/*
 * Adapted from shadcn's base-nova Table (shadcn 4.24.1). Markup and style only (spec 6.3): sorting
 * and selection belong to the app. Changes from shadcn:
 * - A table wider than its place can be scrolled with the keyboard.
 * - Cells wrap, because an email subject can be long. Headings stay on one line.
 * - `layout="fixed"` keeps the widths you give, cuts headings with "…", and shows their `short` form
 *   where the table is narrow.
 * - A heavy edge around the table, and a line between rows (ADR 0043).
 * - `scope="col"` is set, and a selected row is marked with `data-selected`.
 */

/** Who decides the widths of the columns: the content, or you. */
export type TableLayout = 'auto' | 'fixed'

const LayoutContext = createContext<TableLayout>('auto')

/** Every prop of `<table>`, and these. */
export type TableProps = ComponentProps<'table'> & {
  /**
   * `auto` lets the content decide the widths. `fixed` keeps the width set on each `TableHead`, such
   * as `className="w-20"`, and columns without one share the rest.
   * @default 'auto'
   */
  layout?: TableLayout | undefined
}

/**
 * The table, in a box that scrolls sideways when the table is too wide. Name it with `TableCaption`
 * or `aria-label`.
 * @renders `<div>` and `<table>`
 */
export function Table({ className, layout = 'auto', ...props }: TableProps): ReactElement {
  const { t } = useTranslation('ui')
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const element = box.current
    const table = element?.firstElementChild
    if (!element || !table) return
    const observer = new ResizeObserver(() => setScrolls(element.scrollWidth > element.clientWidth))
    observer.observe(element)
    observer.observe(table)
    return () => observer.disconnect()
  }, [])

  // Only a box that scrolls takes focus. Otherwise it would be a stop with nothing to do.
  const focusable = scrolls ? { role: 'group', tabIndex: 0, 'aria-label': t('table.scrolls') } : {}
  return (
    <LayoutContext value={layout}>
      {/* A fixed table fills its place, so the box can be measured by a container query. */}
      <div
        ref={box}
        data-slot="table-container"
        className={cn('relative w-full overflow-x-auto rounded-md border-2 border-border bg-card [--behind:var(--card)]', layout === 'fixed' && '@container')}
        {...focusable}
      >
        <table
          data-slot="table"
          className={cn(
            'w-full caption-bottom border-collapse font-body text-label font-normal text-foreground',
            layout === 'fixed' && 'table-fixed wrap-break-word',
            className,
          )}
          {...props}
        />
      </div>
    </LayoutContext>
  )
}

/** Every prop of `<thead>`. */
export type TableHeaderProps = ComponentProps<'thead'>

/**
 * The row of headings.
 * @renders `<thead>`
 */
export function TableHeader(props: TableHeaderProps): ReactElement {
  return <thead data-slot="table-header" {...props} />
}

/** Every prop of `<tbody>`. */
export type TableBodyProps = ComponentProps<'tbody'>

/**
 * The rows.
 * @renders `<tbody>`
 */
export function TableBody({ className, ...props }: TableBodyProps): ReactElement {
  // Muted text turns to full ink on the hovered row, because it would fall below AA there (ADR 0035).
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        '[&_tr:last-child]:border-0 [&_tr]:hover:bg-accent [&_tr]:hover:[--behind:var(--accent)] [&_tr]:hover:[--muted-foreground:var(--accent-foreground)]',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<tfoot>`. */
export type TableFooterProps = ComponentProps<'tfoot'>

/**
 * The totals.
 * @renders `<tfoot>`
 */
export function TableFooter({ className, ...props }: TableFooterProps): ReactElement {
  return <tfoot data-slot="table-footer" className={cn('border-t border-border font-bold [&_tr:last-child]:border-0', className)} {...props} />
}

/** Every prop of `<tr>`, and these. */
export type TableRowProps = ComponentProps<'tr'> & {
  /** Marks a selected row. Its checkbox is checked too. */
  'data-selected'?: boolean | '' | undefined
}

/**
 * One thing with its details, or the headings of the columns.
 * @renders `<tr>`
 */
export function TableRow({ className, 'data-selected': selected, ...props }: TableRowProps): ReactElement {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected === true || selected === '' ? '' : undefined}
      className={cn(
        'border-b border-border transition-colors duration-120 data-selected:bg-accent data-selected:[--muted-foreground:var(--accent-foreground)] data-selected:[--behind:var(--accent)]',
        className,
      )}
      {...props}
    />
  )
}

/** Every prop of `<th>`, and these. */
export type TableHeadProps = ComponentProps<'th'> & {
  /**
   * What it heads: a column with `col`, or a row with `row`.
   * @default 'col'
   */
  scope?: ComponentProps<'th'>['scope']
  /**
   * A shorter heading, such as "Sched.", for a fixed table narrower than 28rem. Screen readers always
   * read the full one.
   */
  short?: string | undefined
}

/**
 * The heading of a column, or of a row.
 * @renders `<th>`
 */
export function TableHead({ className, scope = 'col', short, children, ...props }: TableHeadProps): ReactElement {
  const fixed = use(LayoutContext) === 'fixed'
  // Only words are cut. A button in a heading keeps its focus ring.
  const words = fixed && typeof children === 'string'
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(nameClass, 'h-11 text-start align-middle whitespace-nowrap has-[[role=checkbox]]:w-px', fixed ? 'px-2' : 'px-3', className)}
      {...props}
    >
      {words ? (
        <span title={children} className={cn('block truncate', short !== undefined && '@max-md:sr-only')}>
          {children}
        </span>
      ) : (
        children
      )}
      {words && short !== undefined && (
        <span aria-hidden="true" title={children} className="hidden truncate tracking-normal @max-md:block">
          {short}
        </span>
      )}
    </th>
  )
}

/** Every prop of `<td>`. */
export type TableCellProps = ComponentProps<'td'>

/**
 * One detail. Long text wraps.
 * @renders `<td>`
 */
export function TableCell({ className, ...props }: TableCellProps): ReactElement {
  const fixed = use(LayoutContext) === 'fixed'
  return <td data-slot="table-cell" className={cn('py-2.5 align-middle has-[[role=checkbox]]:w-px', fixed ? 'px-2' : 'px-3', className)} {...props} />
}

/** Every prop of `<caption>`. */
export type TableCaptionProps = ComponentProps<'caption'>

/**
 * Names the table, and stands below it.
 * @renders `<caption>`
 */
export function TableCaption({ className, ...props }: TableCaptionProps): ReactElement {
  return <caption data-slot="table-caption" className={cn('border-t border-border px-3 py-3 text-start text-muted-foreground', className)} {...props} />
}
