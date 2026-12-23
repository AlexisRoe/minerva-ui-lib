import { type ComponentProps, type ReactElement, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Table (shadcn 4.24.1). Markup and style only (spec 6.3): sorting
 * and selection belong to the app. Changes from shadcn:
 * - A table wider than its place can be scrolled with the keyboard.
 * - Cells wrap, because an email subject can be long. Headings stay on one line.
 * - `scope="col"` is set, and a selected row is marked with `data-selected`.
 */

export type TableProps = ComponentProps<'table'>

/** The table, in a box that scrolls sideways when there is no room. Name it with TableCaption or `aria-label`. */
export function Table({ className, ...props }: TableProps): ReactElement {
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
    <div ref={box} data-slot="table-container" className="relative w-full overflow-x-auto rounded-md" {...focusable}>
      <table data-slot="table" className={cn('w-full caption-bottom border-collapse font-body text-label font-light text-foreground', className)} {...props} />
    </div>
  )
}

export type TableHeaderProps = ComponentProps<'thead'>

/** The row of headings. */
export function TableHeader(props: TableHeaderProps): ReactElement {
  return <thead data-slot="table-header" {...props} />
}

export type TableBodyProps = ComponentProps<'tbody'>

export function TableBody({ className, ...props }: TableBodyProps): ReactElement {
  return <tbody data-slot="table-body" className={cn('[&_tr:last-child]:border-0 [&_tr]:hover:bg-accent', className)} {...props} />
}

export type TableFooterProps = ComponentProps<'tfoot'>

/** Totals. */
export function TableFooter({ className, ...props }: TableFooterProps): ReactElement {
  return <tfoot data-slot="table-footer" className={cn('border-t border-border font-medium [&_tr:last-child]:border-0', className)} {...props} />
}

export type TableRowProps = ComponentProps<'tr'> & {
  /** Set it on a selected row, next to its checked checkbox. */
  'data-selected'?: boolean | '' | undefined
}

export function TableRow({ className, 'data-selected': selected, ...props }: TableRowProps): ReactElement {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected === true || selected === '' ? '' : undefined}
      className={cn('border-b border-border transition-colors duration-120 data-selected:bg-muted', className)}
      {...props}
    />
  )
}

export type TableHeadProps = ComponentProps<'th'>

/** The heading of a column. For the heading of a row, set `scope="row"`. */
export function TableHead({ className, scope = 'col', ...props }: TableHeadProps): ReactElement {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn('h-10 px-2 text-start align-middle font-medium whitespace-nowrap has-[[role=checkbox]]:w-px', className)}
      {...props}
    />
  )
}

export type TableCellProps = ComponentProps<'td'>

export function TableCell({ className, ...props }: TableCellProps): ReactElement {
  return <td data-slot="table-cell" className={cn('p-2 align-middle has-[[role=checkbox]]:w-px', className)} {...props} />
}

export type TableCaptionProps = ComponentProps<'caption'>

/** Names the table, and stands below it. */
export function TableCaption({ className, ...props }: TableCaptionProps): ReactElement {
  return <caption data-slot="table-caption" className={cn('mt-4 text-muted-foreground', className)} {...props} />
}
