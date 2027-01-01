import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { type ComponentProps, createContext, type ReactElement, use } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Collapsible (shadcn 4.24.1). Changes from shadcn:
 * - It has a look: a card with an arrow in front of the title, so people see that it opens.
 *   `variant="plain"` is shadcn's, without any. `raised` looks like `Card`, and its whole head opens it.
 * - `CollapsibleArrow` shows the state in a trigger that has no arrow of its own.
 * - The content opens over 200ms instead of at once, and an inner box leaves room for the focus ring
 *   of what is in it, which the moving box would cut off.
 */

/** Whether it looks like a small or a raised card, or has no look of its own. */
export type CollapsibleVariant = 'card' | 'raised' | 'plain'

const variants: Record<CollapsibleVariant, string | undefined> = {
  card: 'rounded-lg bg-card [--behind:var(--card)] text-card-foreground ring-1 ring-border',
  raised: 'rounded-xl bg-card [--behind:var(--card)] font-body text-body font-normal text-card-foreground ring-1 ring-border has-data-panel-open:shadow-raised',
  plain: undefined,
}

const boxes: Record<CollapsibleVariant, string> = {
  // The content starts below the title, not below the arrow.
  card: 'pt-1 pe-4 pb-4 ps-10 font-body text-label font-normal',
  raised: 'mx-6 border-t border-border py-6',
  plain: 'p-1',
}

const VariantContext = createContext<CollapsibleVariant>('card')

/** Every prop of `<div>`, and these. */
export type CollapsibleProps = ComponentProps<typeof CollapsiblePrimitive.Root> & {
  /**
   * `card` is a card with an arrow in front of the title. `raised` looks like `Card`: the trigger is its whole head, for
   * a title with a summary. `plain` has no look, for a trigger and content that bring their own.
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
        className={variant === 'plain' ? className : withClassName(cn(variants[variant]), className)}
        {...props}
      />
    </VariantContext>
  )
}

/** Every prop of `<button>`, and `render`. */
export type CollapsibleTriggerProps = ComponentProps<typeof CollapsiblePrimitive.Trigger>

/**
 * The title, which opens and closes the content. The arrow in front of it turns. In `raised` and `plain` it has no
 * arrow, so put a `CollapsibleArrow` in it.
 * @renders `<button>`
 */
export function CollapsibleTrigger({ className, children, ...props }: CollapsibleTriggerProps): ReactElement {
  const variant = use(VariantContext)
  // `raised` has no fill on hover: `accent` is the colour of a secondary `Badge`, which would disappear in it.
  if (variant !== 'card') {
    return (
      <CollapsiblePrimitive.Trigger
        data-slot="collapsible-trigger"
        className={
          variant === 'plain'
            ? className
            : withClassName(cn('w-full cursor-pointer rounded-xl p-6 text-start', 'data-disabled:pointer-events-none data-disabled:opacity-50'), className)
        }
        {...props}
      >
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
          'font-body text-label font-bold transition-colors duration-120 hover:bg-accent',
          'data-disabled:pointer-events-none data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      <ChevronRight
        strokeWidth={2}
        absoluteStrokeWidth
        aria-hidden="true"
        className="my-0.5 size-4 shrink-0 transition-[rotate] duration-200 not-group-data-panel-open:[&:dir(rtl)]:rotate-180 group-data-panel-open:rotate-90"
      />
      {children}
    </CollapsiblePrimitive.Trigger>
  )
}

/** Every prop of `<svg>`. */
export type CollapsibleArrowProps = ComponentProps<'svg'>

/**
 * An arrow that turns when the content opens. Put it in the trigger of `raised` and `plain`, usually at the end.
 * @renders `<svg>`
 */
export function CollapsibleArrow({ className, ...props }: CollapsibleArrowProps): ReactElement {
  return (
    <ChevronDown
      data-slot="collapsible-arrow"
      aria-hidden="true"
      className={cn('size-4 shrink-0 transition-[rotate] duration-200 in-data-panel-open:rotate-180', className)}
      {...props}
    />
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
  const variant = use(VariantContext)
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn(
        'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0',
        variant === 'plain' && '-mx-1',
      )}
      {...props}
    >
      <div className={cn(boxes[variant], className)}>{children}</div>
    </CollapsiblePrimitive.Panel>
  )
}
