import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import { Check, ChevronDown, X } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Combobox (shadcn 4.24.1). Changes from shadcn:
 * - The input looks like Input, and its buttons lie on top of it, so the focus and invalid rings
 *   from the base layer go around the whole field.
 * - The buttons' names come from the `ui` namespace.
 * - The highlighted option has an outline. Focus stays in the input, so this is the only sign of
 *   where the keyboard is (spec 6.1, rule 5).
 * - No chips for several choices yet.
 */

export type ComboboxProps<Value, Multiple extends boolean | undefined = false, Item = Value> = ComboboxPrimitive.Root.Props<Value, Multiple, Item>

/** One choice from a long list, found by typing. The value is always one of `items`, never free text. */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(props: ComboboxProps<Value, Multiple, Item>): ReactElement {
  return <ComboboxPrimitive.Root {...props} />
}

const iconButton = [
  'flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:size-11',
  'data-disabled:pointer-events-none data-disabled:opacity-50',
].join(' ')

export type ComboboxInputProps = Omit<ComponentProps<typeof ComboboxPrimitive.Input>, 'className'> & {
  /** Layout classes for the outer box, which holds the input and its buttons. */
  className?: string | undefined
  /**
   * Shows a button that empties the field while something is chosen.
   * @default false
   */
  showClear?: boolean | undefined
}

/** The text field, with the button that opens the list. Place it inside a Field with a FieldLabel. */
export function ComboboxInput({ className, showClear = false, ...props }: ComboboxInputProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <ComboboxPrimitive.InputGroup data-slot="combobox-input-group" className={cn('relative w-full', className)}>
      <ComboboxPrimitive.Input
        data-slot="combobox-input"
        className={cn(
          'w-full min-w-0 rounded-lg border border-input bg-card py-1.25 pl-3',
          showClear ? 'pr-18 pointer-coarse:pr-24' : 'pr-10 pointer-coarse:pr-12',
          'font-body text-body font-light text-card-foreground placeholder:text-muted-foreground',
          'min-h-6 pointer-coarse:min-h-11 data-disabled:opacity-50',
        )}
        {...props}
      />
      <span className="absolute inset-y-0 right-1 flex items-center">
        {showClear ? (
          <ComboboxPrimitive.Clear data-slot="combobox-clear" aria-label={t('combobox.clear')} className={iconButton}>
            <X aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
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
          <ChevronDown aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
        </ComboboxPrimitive.Trigger>
      </span>
    </ComboboxPrimitive.InputGroup>
  )
}

export type ComboboxContentProps = ComponentProps<typeof ComboboxPrimitive.Popup> &
  Pick<ComponentProps<typeof ComboboxPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset'>

/** The popup, with its portal. Holds a ComboboxEmpty and a ComboboxList. */
export function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  ...props
}: ComboboxContentProps): ReactElement {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          className={withClassName(
            cn(
              'w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden',
              'rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-card ring-1 ring-border',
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

export type ComboboxListProps = ComponentProps<typeof ComboboxPrimitive.List>

/** The options. Pass a function to render each match. */
export function ComboboxList({ className, ...props }: ComboboxListProps): ReactElement {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={withClassName('max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0', className)}
      {...props}
    />
  )
}

export type ComboboxItemProps = ComponentProps<typeof ComboboxPrimitive.Item>

/** One option. The chosen one carries a check mark. */
export function ComboboxItem({ className, children, ...props }: ComboboxItemProps): ReactElement {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={withClassName(
        cn(
          'relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 select-none pointer-coarse:min-h-11',
          'font-body text-body font-light data-disabled:pointer-events-none data-disabled:opacity-50',
          'outline-ring data-highlighted:bg-accent data-highlighted:[--muted-foreground:var(--accent-foreground)] data-highlighted:outline-2 data-highlighted:-outline-offset-2',
        ),
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <ComboboxPrimitive.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center">
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

export type ComboboxEmptyProps = ComponentProps<typeof ComboboxPrimitive.Empty>

/** What to say when nothing matches. It stays in the page, so screen readers announce the change. */
export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps): ReactElement {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={withClassName('px-3 py-2 font-body text-label font-light text-muted-foreground empty:p-0', className)}
      {...props}
    />
  )
}

export type ComboboxGroupProps = ComponentProps<typeof ComboboxPrimitive.Group>

/** Options that belong together. Name them with a ComboboxLabel. */
export function ComboboxGroup(props: ComboboxGroupProps): ReactElement {
  return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />
}

export type ComboboxLabelProps = ComponentProps<typeof ComboboxPrimitive.GroupLabel>

/** The name of a group of options. For the name of the whole field, use FieldLabel. */
export function ComboboxLabel({ className, ...props }: ComboboxLabelProps): ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={withClassName('px-2 py-1.5 font-body text-caption font-light text-muted-foreground', className)}
      {...props}
    />
  )
}

export type ComboboxCollectionProps = ComponentProps<typeof ComboboxPrimitive.Collection>

/** The matches inside one ComboboxGroup. */
export function ComboboxCollection(props: ComboboxCollectionProps): ReactElement {
  return <ComboboxPrimitive.Collection {...props} />
}
