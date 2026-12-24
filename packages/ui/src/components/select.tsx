import { Select as SelectPrimitive } from '@base-ui/react/select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Select (shadcn 4.24.1). Changes from shadcn:
 * - The trigger looks like Input and fills its container, so fields in a form line up. One size.
 * - The popup's edge is a hairline shadow ring, so it stands out from a card of the same colour.
 * - The highlighted option keeps the focus ring, inside its edge: the highlight fill alone is too
 *   faint to show where the keyboard is (spec 6.1, rule 5).
 */

export type SelectProps<Value, Multiple extends boolean | undefined = false> = SelectPrimitive.Root.Props<Value, Multiple>

/**
 * One choice from a list, or several with `multiple`. Pass `items`, so the trigger can show the
 * label of the chosen value and not the value itself.
 */
export function Select<Value, Multiple extends boolean | undefined = false>(props: SelectProps<Value, Multiple>): ReactElement {
  return <SelectPrimitive.Root {...props} />
}

export type SelectTriggerProps = ComponentProps<typeof SelectPrimitive.Trigger>

/** The button that shows the choice and opens the list. */
export function SelectTrigger({ className, children, ...props }: SelectTriggerProps): ReactElement {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={withClassName(
        cn(
          'flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1.25 text-left',
          'font-body text-body font-light text-card-foreground data-placeholder:text-muted-foreground',
          'min-h-6 pointer-coarse:min-h-11',
          'data-disabled:cursor-default data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground">
        <ChevronDown aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export type SelectValueProps = ComponentProps<typeof SelectPrimitive.Value>

/** The chosen label, or `placeholder` while nothing is chosen. */
export function SelectValue({ className, ...props }: SelectValueProps): ReactElement {
  return <SelectPrimitive.Value data-slot="select-value" className={withClassName('min-w-0 flex-1 truncate', className)} {...props} />
}

const arrow = 'z-10 flex h-6 w-full cursor-default items-center justify-center bg-popover data-[direction=down]:bottom-0 data-[direction=up]:top-0'

export type SelectContentProps = ComponentProps<typeof SelectPrimitive.Popup> &
  Pick<ComponentProps<typeof SelectPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset' | 'alignItemWithTrigger'>

/** The list, with its portal. With a mouse it opens over the trigger, the chosen option on top of it. */
export function SelectContent({
  className,
  children,
  side = 'bottom',
  sideOffset = 4,
  align = 'center',
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectContentProps): ReactElement {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={withClassName(
            cn(
              'relative max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto',
              'rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-card ring-1 ring-border',
              'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
              // Lying over the trigger, it must not zoom away from the text it lines up with.
              'data-[side=none]:transition-none data-[side=none]:data-starting-style:scale-100',
            ),
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow className={arrow}>
            <ChevronUp aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List className="p-1">{children}</SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow className={arrow}>
            <ChevronDown aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item>

/** One option. The chosen one carries a check mark. */
export function SelectItem({ className, children, ...props }: SelectItemProps): ReactElement {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={withClassName(
        cn(
          'relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 select-none pointer-coarse:min-h-11',
          'font-body text-body font-light -outline-offset-2 data-highlighted:bg-accent data-highlighted:[--muted-foreground:var(--accent-foreground)] data-disabled:pointer-events-none data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="min-w-0 flex-1">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center">
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export type SelectGroupProps = ComponentProps<typeof SelectPrimitive.Group>

/** Options that belong together. Name them with a SelectLabel. */
export function SelectGroup(props: SelectGroupProps): ReactElement {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

export type SelectLabelProps = ComponentProps<typeof SelectPrimitive.GroupLabel>

/** The name of a group of options. For the name of the whole select, use FieldLabel. */
export function SelectLabel({ className, ...props }: SelectLabelProps): ReactElement {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={withClassName('px-2 py-1.5 font-body text-caption font-light text-muted-foreground', className)}
      {...props}
    />
  )
}

export type SelectSeparatorProps = ComponentProps<typeof SelectPrimitive.Separator>

/** A hairline between groups. */
export function SelectSeparator({ className, ...props }: SelectSeparatorProps): ReactElement {
  return <SelectPrimitive.Separator data-slot="select-separator" className={withClassName('-mx-1 my-1 h-px bg-border', className)} {...props} />
}
