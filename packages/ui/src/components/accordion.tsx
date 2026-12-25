import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Accordion (shadcn 4.24.1). Changes from shadcn:
 * - `level` on the trigger sets the heading level, so the page keeps a correct outline.
 * - One chevron turns, instead of two that take turns.
 * - An inner box leaves room for the focus ring of what is in the content.
 */

/** Every prop of `<div>`, and these. */
export type AccordionProps<Value = unknown> = AccordionPrimitive.Root.Props<Value> & {
  /** The parts that are open at first, as a list of their values, when the accordion keeps track itself. */
  defaultValue?: AccordionPrimitive.Root.Props<Value>['defaultValue']
  /** The open parts, as a list of their values, when your app decides. Needs `onValueChange`. */
  value?: AccordionPrimitive.Root.Props<Value>['value']
  /** Called with the new list when a part wants to open or close. */
  onValueChange?: AccordionPrimitive.Root.Props<Value>['onValueChange']
  /**
   * Lets several parts be open. Otherwise opening one closes the other.
   * @default false
   */
  multiple?: boolean | undefined
  /**
   * Lets the browser's search find and open a closed part.
   * @default false
   */
  hiddenUntilFound?: boolean | undefined
}

/**
 * Holds the parts, and which of them are open.
 * @renders `<div>`
 */
export function Accordion<Value>({ className, ...props }: AccordionProps<Value>): ReactElement {
  return <AccordionPrimitive.Root data-slot="accordion" className={withClassName('flex w-full flex-col', className)} {...props} />
}

/** Every prop of `<div>`, and these. */
export type AccordionItemProps = ComponentProps<typeof AccordionPrimitive.Item> & {
  /** Names the part, for `value` and `defaultValue` of the `Accordion`. */
  value?: ComponentProps<typeof AccordionPrimitive.Item>['value']
  /**
   * Dims the part, and it cannot be opened or closed.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * One part: a trigger and its content.
 * @renders `<div>`
 */
export function AccordionItem({ className, ...props }: AccordionItemProps): ReactElement {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={withClassName('border-b border-border', className)} {...props} />
}

/** Every prop of `<button>`, and `level`. */
export type AccordionTriggerProps = ComponentProps<typeof AccordionPrimitive.Trigger> & {
  /**
   * The level of the heading around the button. One below the heading above the accordion.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6 | undefined
}

/**
 * The heading of a part, which opens and closes it. Props other than `level` go to the button.
 * @renders `<h3>` with a `<button>`
 */
export function AccordionTrigger({ className, children, level = 3, ...props }: AccordionTriggerProps): ReactElement {
  const Level = `h${level}` as const
  return (
    <AccordionPrimitive.Header className="flex" render={(header) => <Level {...header} />}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={withClassName(
          cn(
            'group flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-3 text-start pointer-coarse:min-h-11',
            'font-body text-body font-bold text-foreground hover:underline',
            'data-disabled:pointer-events-none data-disabled:opacity-50',
          ),
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown
          strokeWidth={2}
          absoluteStrokeWidth
          aria-hidden="true"
          className="my-1 size-4 shrink-0 transition-[rotate] duration-200 group-data-panel-open:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/** Every prop of `<div>`, and these. */
export type AccordionContentProps = Omit<ComponentProps<typeof AccordionPrimitive.Panel>, 'className'> & {
  /** Classes for the box around the content. */
  className?: string | undefined
}

/**
 * What a part shows. In the page only while it is open.
 * @renders `<div>`
 */
export function AccordionContent({ className, children, ...props }: AccordionContentProps): ReactElement {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="-mx-1 h-(--accordion-panel-height) overflow-hidden font-body text-label font-normal transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn('px-1 pt-1 pb-4', className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}
