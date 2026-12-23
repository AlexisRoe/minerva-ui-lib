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

export type AccordionProps = ComponentProps<typeof AccordionPrimitive.Root>

/** Parts under each other, of which one is open. `multiple` lets several be open. */
export function Accordion({ className, ...props }: AccordionProps): ReactElement {
  return <AccordionPrimitive.Root data-slot="accordion" className={withClassName('flex w-full flex-col', className)} {...props} />
}

export type AccordionItemProps = ComponentProps<typeof AccordionPrimitive.Item>

/** One part: a trigger and its content. `value` names it. */
export function AccordionItem({ className, ...props }: AccordionItemProps): ReactElement {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={withClassName('border-border not-last:border-b', className)} {...props} />
}

export type AccordionTriggerProps = ComponentProps<typeof AccordionPrimitive.Trigger> & {
  /**
   * The level of the heading around the button. One below the heading above the accordion.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6 | undefined
}

/** The heading of a part, which opens and closes it. */
export function AccordionTrigger({ className, children, level = 3, ...props }: AccordionTriggerProps): ReactElement {
  const Level = `h${level}` as const
  return (
    <AccordionPrimitive.Header className="flex" render={(header) => <Level {...header} />}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={withClassName(
          cn(
            'group flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-2.5 text-start pointer-coarse:min-h-11',
            'font-body text-label font-medium text-foreground hover:underline',
            'data-disabled:pointer-events-none data-disabled:opacity-50',
          ),
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown aria-hidden="true" className="my-0.5 size-4 shrink-0 transition-[rotate] duration-200 group-data-panel-open:rotate-180" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export type AccordionContentProps = Omit<ComponentProps<typeof AccordionPrimitive.Panel>, 'className'> & {
  /** Classes for the box around the content. */
  className?: string | undefined
}

/** What a part shows while it is open. */
export function AccordionContent({ className, children, ...props }: AccordionContentProps): ReactElement {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="-mx-1 h-(--accordion-panel-height) overflow-hidden font-body text-label font-light transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn('px-1 pt-1 pb-4', className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}
