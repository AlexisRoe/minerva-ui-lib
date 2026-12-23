import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Collapsible (shadcn 4.24.1). Changes from shadcn: the content
 * opens over 200ms instead of at once, and an inner box leaves room for the focus ring of what is
 * in it, which the moving box would cut off.
 */

export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive.Root>

/** Holds one trigger and what it opens. Set `defaultOpen`, or `open` with `onOpenChange`. */
export function Collapsible(props: CollapsibleProps): ReactElement {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

export type CollapsibleTriggerProps = ComponentProps<typeof CollapsiblePrimitive.Trigger>

/** Opens and closes the content. It has no look of its own: use `render={<Button variant="ghost" />}`. */
export function CollapsibleTrigger(props: CollapsibleTriggerProps): ReactElement {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
}

export type CollapsibleContentProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Panel>, 'className'> & {
  /** Classes for the box around the content. */
  className?: string | undefined
}

/** What the trigger opens. */
export function CollapsibleContent({ className, children, ...props }: CollapsibleContentProps): ReactElement {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className="-mx-1 h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn('p-1', className)}>{children}</div>
    </CollapsiblePrimitive.Panel>
  )
}
