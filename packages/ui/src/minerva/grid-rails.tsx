import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * For websites (DESIGN.md, Choose the layout): the grid is drawn. Two hairline rails run along the content column, and a small
 * plus stands where a section rule crosses them. All of it is decoration, so it is hidden from screen
 * readers and never catches the pointer. The column is Container's.
 */

/** Every prop of `<div>`, except `children`. */
export type GridRailsProps = Omit<ComponentProps<'div'>, 'children'>

/**
 * The two lines beside the content column. They fill the nearest `relative` parent.
 * @renders `<div>`
 */
export function GridRails({ className, ...props }: GridRailsProps): ReactElement {
  return (
    <div data-slot="grid-rails" {...props} aria-hidden="true" className={cn('pointer-events-none absolute inset-0', className)}>
      <div className="relative mx-auto h-full max-w-7xl">
        <div data-slot="grid-rail" className="absolute inset-y-0 left-0 w-px bg-border-quiet" />
        <div data-slot="grid-rail" className="absolute inset-y-0 right-0 w-px bg-border-quiet" />
      </div>
    </div>
  )
}

/** A plus with arms of 4px around the crossing of two hairlines. */
function Cross({ className }: { className: string }): ReactElement {
  return (
    <div data-slot="grid-cross" className={cn('absolute -top-1 size-[9px] text-muted-foreground', className)}>
      <div className="absolute top-1 left-0 h-px w-full bg-current" />
      <div className="absolute top-0 left-1 h-full w-px bg-current" />
    </div>
  )
}

/** Every prop of `<div>`, except `children`. */
export type SectionRuleProps = Omit<ComponentProps<'div'>, 'children'>

/**
 * Separates two sections, with a plus where it crosses the rails. It goes from edge to edge, so don't
 * put it in a `Container`.
 * @renders `<div>`
 */
export function SectionRule({ className, ...props }: SectionRuleProps): ReactElement {
  return (
    // Clipped sideways only: on a narrow screen half of each plus would make the page scroll.
    <div data-slot="section-rule" {...props} aria-hidden="true" className={cn('pointer-events-none relative h-px w-full overflow-x-clip bg-border', className)}>
      <div className="relative mx-auto h-full max-w-7xl">
        <Cross className="-left-1" />
        <Cross className="-right-1" />
      </div>
    </div>
  )
}
