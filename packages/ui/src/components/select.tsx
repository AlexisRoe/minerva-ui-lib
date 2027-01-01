import { Select as SelectPrimitive } from '@base-ui/react/select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { usePart } from '../lib/direction.ts'
import { nameClass } from '../lib/label.ts'

/*
 * Adapted from shadcn's base-nova Select (shadcn 4.24.1). Changes from shadcn:
 * - The trigger looks like Input and fills its container, so fields in a form line up. One size.
 * - The popup's edge is a shadow ring, so it stands out from a card of the same colour.
 * - The highlighted option keeps the focus ring, inside its edge: the highlight fill alone is too
 *   faint to show where the keyboard is (spec 6.1, rule 5).
 */

/** Every prop of Base UI's `Select.Root`, and these. */
export type SelectProps<Value, Multiple extends boolean | undefined = false> = SelectPrimitive.Root.Props<Value, Multiple> & {
  /**
   * Gives each value its label: a list of `{ value, label }`, or an object. Without it, the trigger shows the
   * raw value.
   */
  items?: SelectPrimitive.Root.Props<Value, Multiple>['items']
  /** The chosen value, when your app decides. Needs `onValueChange`. With `multiple`, a list. */
  value?: SelectPrimitive.Root.Props<Value, Multiple>['value']
  /** Called with the new value when someone chooses. */
  onValueChange?: SelectPrimitive.Root.Props<Value, Multiple>['onValueChange']
  /** The value chosen at first, when the select keeps track itself. */
  defaultValue?: SelectPrimitive.Root.Props<Value, Multiple>['defaultValue']
  /**
   * Lets people choose several options.
   * @default false
   */
  multiple?: Multiple | undefined
  /** Names the value when a form is sent. A `Field` with a `name` does this too. */
  name?: string | undefined
  /**
   * A value must be chosen before the form can be sent.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches it off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * Shows the choice, but it cannot be changed.
   * @default false
   */
  readOnly?: boolean | undefined
}

/**
 * Holds the parts and the choice: one from a list, or several with `multiple`.
 * @renders nothing
 */
export function Select<Value, Multiple extends boolean | undefined = false>(props: SelectProps<Value, Multiple>): ReactElement {
  return <SelectPrimitive.Root {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type SelectTriggerProps = ComponentProps<typeof SelectPrimitive.Trigger>

/**
 * The button that shows the choice and opens the list. Looks like `Input`.
 * @renders `<button>`
 */
export function SelectTrigger({ className, children, ...props }: SelectTriggerProps): ReactElement {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={withClassName(
        cn(
          'flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-1.25 text-start',
          'font-body text-body font-normal text-card-foreground data-placeholder:text-muted-foreground',
          'min-h-6 pointer-coarse:min-h-11',
          'data-disabled:cursor-default data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="shrink-0 text-muted-foreground">
        <ChevronDown aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

/** Every prop of `<span>`, and these. */
export type SelectValueProps = ComponentProps<typeof SelectPrimitive.Value> & {
  /** What to show while nothing is chosen. */
  placeholder?: ReactNode
}

/**
 * The label of the choice, inside the trigger. Pass a function as `children` to format it.
 * @renders `<span>`
 */
export function SelectValue({ className, ...props }: SelectValueProps): ReactElement {
  return <SelectPrimitive.Value data-slot="select-value" className={withClassName('min-w-0 flex-1 truncate', className)} {...props} />
}

const arrow = 'z-10 flex h-6 w-full cursor-default items-center justify-center bg-popover data-[direction=down]:bottom-0 data-[direction=up]:top-0'

/** Every prop of `<div>`, and where the list appears. */
export type SelectContentProps = ComponentProps<typeof SelectPrimitive.Popup> & {
  /** The side of the trigger it opens on. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to the trigger, in pixels. */
  sideOffset?: ComponentProps<typeof SelectPrimitive.Positioner>['sideOffset']
  /** Which edge of the trigger it lines up with, or its middle. */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof SelectPrimitive.Positioner>['alignOffset']
  /**
   * Opens the list over the trigger, with the chosen option on top of it. Only with a mouse, and when there is
   * room. `false` opens it below the trigger.
   */
  alignItemWithTrigger?: boolean | undefined
}

/**
 * The list with the options.
 * @renders portal and list
 */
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
    <SelectPrimitive.Portal {...usePart()}>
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
              'rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-raised ring-1 ring-border',
              'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
              // Lying over the trigger, it must not zoom away from the text it lines up with.
              'data-[side=none]:transition-none data-[side=none]:data-starting-style:scale-100',
            ),
            className,
          )}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow className={arrow}>
            <ChevronUp aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List className="p-1">{children}</SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow className={arrow}>
            <ChevronDown aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

/** Every prop of `<div>`, and these. */
export type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item> & {
  /** What the field gets when this option is chosen. */
  value?: ComponentProps<typeof SelectPrimitive.Item>['value']
  /**
   * Dims the option, and it cannot be chosen.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * One option.
 * @renders `<div>`
 */
export function SelectItem({ className, children, ...props }: SelectItemProps): ReactElement {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={withClassName(
        cn(
          'relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pe-8 ps-2 select-none pointer-coarse:min-h-11',
          'font-body text-body font-normal -outline-offset-2 data-highlighted:bg-accent data-highlighted:[--muted-foreground:var(--accent-foreground)] data-disabled:pointer-events-none data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="min-w-0 flex-1">{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute end-2 flex size-4 items-center justify-center">
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

/** Every prop of `<div>`, and `render`. */
export type SelectGroupProps = ComponentProps<typeof SelectPrimitive.Group>

/**
 * Options that belong together, in a long list. Name them with a `SelectLabel`.
 * @renders `<div>`
 */
export function SelectGroup(props: SelectGroupProps): ReactElement {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type SelectLabelProps = ComponentProps<typeof SelectPrimitive.GroupLabel>

/**
 * The name of a group of options. For the name of the whole select, use `FieldLabel`.
 * @renders `<div>`
 */
export function SelectLabel({ className, ...props }: SelectLabelProps): ReactElement {
  return (
    <SelectPrimitive.GroupLabel data-slot="select-label" className={withClassName(`${nameClass} px-2 py-1.5 text-muted-foreground`, className)} {...props} />
  )
}

/** Every prop of `<div>`, and `render`. */
export type SelectSeparatorProps = ComponentProps<typeof SelectPrimitive.Separator>

/**
 * A line between groups.
 * @renders `<div>`
 */
export function SelectSeparator({ className, ...props }: SelectSeparatorProps): ReactElement {
  return <SelectPrimitive.Separator data-slot="select-separator" className={withClassName('-mx-1 my-1 h-px bg-border', className)} {...props} />
}
