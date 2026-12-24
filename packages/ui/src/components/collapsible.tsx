import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import { ChevronRight } from 'lucide-react'
import { type ComponentProps, createContext, type ReactElement, use } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Collapsible (shadcn 4.24.1). Changes from shadcn:
 * - It has a look: a card with an arrow in front of the title, so people see that it opens.
 *   `variant="plain"` is shadcn's, without any.
 * - The content opens over 200ms instead of at once, and an inner box leaves room for the focus ring
 *   of what is in it, which the moving box would cut off.
 */

export type CollapsibleVariant = 'card' | 'plain'

const VariantContext = createContext<CollapsibleVariant>('card')

export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive.Root> & {
  /**
   * `plain` has no look, for a trigger and content that bring their own.
   * @default 'card'
   */
  variant?: CollapsibleVariant | undefined
}

/** Holds one trigger and what it opens. Set `defaultOpen`, or `open` with `onOpenChange`. */
export function Collapsible({ variant = 'card', className, ...props }: CollapsibleProps): ReactElement {
  return (
    <VariantContext value={variant}>
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        data-variant={variant}
        className={
          variant === 'card' ? withClassName('rounded-lg bg-card [--behind:var(--card)] text-card-foreground ring-1 ring-border', className) : className
        }
        {...props}
      />
    </VariantContext>
  )
}

export type CollapsibleTriggerProps = ComponentProps<typeof CollapsiblePrimitive.Trigger>

/** The title, which opens and closes the content. In a plain Collapsible it has no look and no arrow. */
export function CollapsibleTrigger({ className, children, ...props }: CollapsibleTriggerProps): ReactElement {
  if (use(VariantContext) === 'plain') {
    return (
      <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" className={className} {...props}>
        {children}
      </CollapsiblePrimitive.Trigger>
    )
  }
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={withClassName(
        cn(
          'group flex w-full cursor-pointer items-start gap-2 rounded-lg px-4 py-3 text-start pointer-coarse:min-h-11',
          'font-body text-label font-medium transition-colors duration-120 hover:bg-accent',
          'data-disabled:pointer-events-none data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      <ChevronRight aria-hidden="true" className="my-0.5 size-4 shrink-0 transition-[rotate] duration-200 group-data-panel-open:rotate-90" />
      {children}
    </CollapsiblePrimitive.Trigger>
  )
}

export type CollapsibleContentProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Panel>, 'className'> & {
  /** Classes for the box around the content. */
  className?: string | undefined
}

/** What the trigger opens. */
export function CollapsibleContent({ className, children, ...props }: CollapsibleContentProps): ReactElement {
  const card = use(VariantContext) === 'card'
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn(
        'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0',
        !card && '-mx-1',
      )}
      {...props}
    >
      {/* In the card the content starts below the title, not below the arrow. */}
      <div className={cn(card ? 'pt-1 pr-4 pb-4 pl-10 font-body text-label font-light' : 'p-1', className)}>{children}</div>
    </CollapsiblePrimitive.Panel>
  )
}
