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

/** Whether it looks like a card, or has no look of its own. */
export type CollapsibleVariant = 'card' | 'plain'

const VariantContext = createContext<CollapsibleVariant>('card')

/** Every prop of `<div>`, and these. */
export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive.Root> & {
  /**
   * `card` is a card with an arrow in front of the title. `plain` has no look, for a trigger and content that bring
   * their own.
   * @default 'card'
   */
  variant?: CollapsibleVariant | undefined
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when it wants to open or close. */
  onOpenChange?: ComponentProps<typeof CollapsiblePrimitive.Root>['onOpenChange']
  /**
   * Whether it is open at first, when it keeps track itself.
   * @default false
   */
  defaultOpen?: boolean | undefined
  /**
   * Dims the trigger, and it cannot be opened or closed.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * Holds one trigger and what it opens. Set `defaultOpen`, or `open` with `onOpenChange`.
 * @renders `<div>`
 */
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

/** Every prop of `<button>`, and `render`. */
export type CollapsibleTriggerProps = ComponentProps<typeof CollapsiblePrimitive.Trigger>

/**
 * The title, which opens and closes the content. The arrow in front of it turns. In `plain` it has no look and
 * no arrow.
 * @renders `<button>`
 */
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

/** Every prop of `<div>`, and these. */
export type CollapsibleContentProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Panel>, 'className'> & {
  /** Classes for the box around the content. */
  className?: string | undefined
  /**
   * Keeps the content in the page while it is closed.
   * @default false
   */
  keepMounted?: boolean | undefined
  /**
   * Lets the browser's search find and open it while it is closed.
   * @default false
   */
  hiddenUntilFound?: boolean | undefined
}

/**
 * What the trigger opens. In the page only while it is open.
 * @renders `<div>`
 */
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
