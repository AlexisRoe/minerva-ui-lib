import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import { Check, ChevronDown, X } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'
import { isComposing } from '../lib/composing.ts'
import { usePart } from '../lib/direction.ts'
import { nameClass } from '../lib/label.ts'

/*
 * Adapted from shadcn's base-nova Combobox (shadcn 4.24.1). Changes from shadcn:
 * - The input looks like Input, and its buttons lie on top of it, so the focus and invalid rings
 *   from the base layer go around the whole field.
 * - The buttons' names come from the `ui` namespace.
 * - The highlighted option has an outline. Focus stays in the input, so this is the only sign of
 *   where the keyboard is (spec 6.1, rule 5).
 * - No chips for several choices yet.
 */

/** Every prop of Base UI's `Combobox.Root`, and these. */
export type ComboboxProps<Value, Multiple extends boolean | undefined = false, Item = Value> = ComboboxPrimitive.Root.Props<Value, Multiple, Item> & {
  /**
   * What people can choose from: strings, or objects with `value` and `label`. For groups, a list of objects
   * with `items`.
   */
  items?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['items']
  /** The chosen value, when your app decides. Needs `onValueChange`. With `multiple`, a list. */
  value?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['value']
  /** Called with the new value when someone chooses. */
  onValueChange?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['onValueChange']
  /** The value chosen at first, when the combobox keeps track itself. */
  defaultValue?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['defaultValue']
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
  /** Decides which items match what was typed. `null` switches filtering off. */
  filter?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['filter']
  /** The items that match, when your app or a server filters. */
  filteredItems?: ComboboxPrimitive.Root.Props<Value, Multiple, Item>['filteredItems']
}

/**
 * Holds the parts and the choice. The value is always one of `items`, never free text.
 * @renders nothing
 */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(props: ComboboxProps<Value, Multiple, Item>): ReactElement {
  return <ComboboxPrimitive.Root {...props} />
}

const iconButton = [
  'flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:size-11',
  'data-disabled:pointer-events-none data-disabled:opacity-50',
].join(' ')

/** Every prop of `<input>`, and these. They go to the input, except `className`. */
export type ComboboxInputProps = Omit<ComponentProps<typeof ComboboxPrimitive.Input>, 'className'> & {
  /** Layout only, such as `max-w-xs`. Goes to the outer box, which holds the input and its buttons. */
  className?: string | undefined
  /**
   * Shows a button that empties the field while something is chosen.
   * @default false
   */
  showClear?: boolean | undefined
}

/**
 * The text field, with the button that opens the list. Place it in a `Field` with a `FieldLabel`. Props other
 * than `className` go to the input.
 * @renders `<div>` with an `<input>`
 */
export function ComboboxInput({ className, showClear = false, onKeyDown, ...props }: ComboboxInputProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <ComboboxPrimitive.InputGroup data-slot="combobox-input-group" className={cn('relative w-full', className)}>
      <ComboboxPrimitive.Input
        data-slot="combobox-input"
        className={cn(
          'w-full min-w-0 rounded-lg border border-input bg-card py-1.25 ps-3',
          showClear ? 'pe-18 pointer-coarse:pe-24' : 'pe-10 pointer-coarse:pe-12',
          'font-body text-body font-normal text-card-foreground placeholder:text-muted-foreground',
          'min-h-6 pointer-coarse:min-h-11 data-disabled:opacity-50',
        )}
        {...props}
        onKeyDown={(event) => {
          // Base UI leaves most keys to an input method, but Escape would empty the field while the list is closed.
          if (isComposing(event)) event.preventBaseUIHandler()
          onKeyDown?.(event)
        }}
      />
      <span className="absolute inset-y-0 end-1 flex items-center">
        {showClear ? (
          <ComboboxPrimitive.Clear data-slot="combobox-clear" aria-label={t('combobox.clear')} className={iconButton}>
            <X aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
          </ComboboxPrimitive.Clear>
        ) : null}
        {/* Inside a Field, Base UI gives this button the field's label and invalid state. It has its own
            name, and the ring belongs around the input only. */}
        <ComboboxPrimitive.Trigger
          data-slot="combobox-trigger"
          aria-label={t('combobox.open')}
          aria-labelledby={undefined}
          className={cn(iconButton, 'not-focus-visible:shadow-none')}
        >
          <ChevronDown aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
        </ComboboxPrimitive.Trigger>
      </span>
    </ComboboxPrimitive.InputGroup>
  )
}

/** Every prop of `<div>`, and where the popup appears. */
export type ComboboxContentProps = ComponentProps<typeof ComboboxPrimitive.Popup> & {
  /** The side of the field it opens on. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to the field, in pixels. */
  sideOffset?: ComponentProps<typeof ComboboxPrimitive.Positioner>['sideOffset']
  /** Which edge of the field it lines up with, or its middle. */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof ComboboxPrimitive.Positioner>['alignOffset']
}

/**
 * The popup. Holds a `ComboboxEmpty` and a `ComboboxList`.
 * @renders portal and popup
 */
export function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  ...props
}: ComboboxContentProps): ReactElement {
  return (
    <ComboboxPrimitive.Portal {...usePart()}>
      <ComboboxPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          className={withClassName(
            cn(
              'w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden',
              'rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-raised ring-1 ring-border',
              'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0',
            ),
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

/** Every prop of `<div>`. `children` can be a function. */
export type ComboboxListProps = ComponentProps<typeof ComboboxPrimitive.List>

/**
 * The options that match. Takes a function that renders one option or group.
 * @renders `<div>`
 */
export function ComboboxList({ className, ...props }: ComboboxListProps): ReactElement {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={withClassName('max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type ComboboxItemProps = ComponentProps<typeof ComboboxPrimitive.Item> & {
  /** What the field gets when this option is chosen. */
  value?: ComponentProps<typeof ComboboxPrimitive.Item>['value']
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
export function ComboboxItem({ className, children, ...props }: ComboboxItemProps): ReactElement {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={withClassName(
        cn(
          'relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pe-8 ps-2 select-none pointer-coarse:min-h-11',
          'font-body text-body font-normal data-disabled:pointer-events-none data-disabled:opacity-50',
          'outline-ring data-highlighted:bg-accent data-highlighted:[--muted-foreground:var(--accent-foreground)] data-highlighted:outline-2 data-highlighted:-outline-offset-2',
        ),
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="absolute end-2 flex size-4 items-center justify-center">
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

/** Every prop of `<div>`, and `render`. */
export type ComboboxEmptyProps = ComponentProps<typeof ComboboxPrimitive.Empty>

/**
 * What to say when nothing matches.
 * @renders `<div>`
 */
export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps): ReactElement {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={withClassName('px-3 py-2 font-body text-label font-normal text-muted-foreground empty:p-0', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type ComboboxGroupProps = ComponentProps<typeof ComboboxPrimitive.Group> & {
  /** The group's own items, for the `ComboboxCollection` inside. */
  items?: ComponentProps<typeof ComboboxPrimitive.Group>['items']
}

/**
 * Options that belong together. Name them with a `ComboboxLabel`.
 * @renders `<div>`
 */
export function ComboboxGroup(props: ComboboxGroupProps): ReactElement {
  return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type ComboboxLabelProps = ComponentProps<typeof ComboboxPrimitive.GroupLabel>

/**
 * The name of a group of options. For the name of the whole field, use `FieldLabel`.
 * @renders `<div>`
 */
export function ComboboxLabel({ className, ...props }: ComboboxLabelProps): ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={withClassName(`${nameClass} px-2 py-1.5 text-muted-foreground`, className)}
      {...props}
    />
  )
}

/** A function as `children` that renders one option. */
export type ComboboxCollectionProps = ComponentProps<typeof ComboboxPrimitive.Collection>

/**
 * The matches inside one `ComboboxGroup`. Takes a function that renders one option.
 * @renders nothing
 */
export function ComboboxCollection(props: ComboboxCollectionProps): ReactElement {
  return <ComboboxPrimitive.Collection {...props} />
}
