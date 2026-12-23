import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { Check, ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import {
  menuCheckClass,
  menuClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
  menuShortcutClass,
  menuSubTriggerClass,
} from '../lib/menu.ts'

/*
 * Adapted from shadcn's base-nova DropdownMenu (shadcn 4.24.1). Base UI moves the highlight with
 * the arrow keys and by typing, returns focus on close, and closes on Escape. Changes from shadcn:
 * - The menu is as wide as its longest item, not as its trigger.
 * - Rows match Select's options, 44px high on touch screens.
 */

export type DropdownMenuProps = ComponentProps<typeof MenuPrimitive.Root>

/** Holds the open state. Controlled with `open` and `onOpenChange`, or uncontrolled. */
export function DropdownMenu(props: DropdownMenuProps): ReactElement {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

export type DropdownMenuTriggerProps = ComponentProps<typeof MenuPrimitive.Trigger>

/** Opens the menu. Use `render={<Button variant="secondary" />}` to make it a Minerva button. */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps): ReactElement {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

export type DropdownMenuPortalProps = ComponentProps<typeof MenuPrimitive.Portal>

/** Renders the menu into document.body. DropdownMenuContent includes one. */
export function DropdownMenuPortal(props: DropdownMenuPortalProps): ReactElement {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

export type DropdownMenuContentProps = ComponentProps<typeof MenuPrimitive.Popup> &
  Pick<ComponentProps<typeof MenuPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset'>

/** The menu, with its portal. */
export function DropdownMenuContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'start',
  alignOffset = 0,
  ...props
}: DropdownMenuContentProps): ReactElement {
  return (
    <DropdownMenuPortal>
      <MenuPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50 outline-none">
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={withClassName(menuClass, className)} {...props} />
      </MenuPrimitive.Positioner>
    </DropdownMenuPortal>
  )
}

export type DropdownMenuGroupProps = ComponentProps<typeof MenuPrimitive.Group>

/** Items that belong together, named by a DropdownMenuLabel inside it. */
export function DropdownMenuGroup(props: DropdownMenuGroupProps): ReactElement {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

interface Inset {
  /** Lines the text up with items that start with an icon. */
  inset?: boolean | undefined
}

export type DropdownMenuLabelProps = ComponentProps<typeof MenuPrimitive.GroupLabel> & Inset

/** The name of a group. Only inside a DropdownMenuGroup or DropdownMenuRadioGroup. */
export function DropdownMenuLabel({ className, inset, ...props }: DropdownMenuLabelProps): ReactElement {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuLabelClass, className)}
      {...props}
    />
  )
}

export type DropdownMenuItemProps = ComponentProps<typeof MenuPrimitive.Item> &
  Inset & {
    /**
     * `destructive` is red, for an action that cannot be undone. Let it open a Dialog with `variant="alert"`.
     * @default 'default'
     */
    variant?: 'default' | 'destructive' | undefined
  }

/** One action. Handle it with `onClick`; the menu closes by itself. */
export function DropdownMenuItem({ className, inset, variant = 'default', ...props }: DropdownMenuItemProps): ReactElement {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      data-inset={inset ? '' : undefined}
      className={withClassName(menuItemClass, className)}
      {...props}
    />
  )
}

export type DropdownMenuCheckboxItemProps = ComponentProps<typeof MenuPrimitive.CheckboxItem> & Inset

/** An option that is on or off. The menu stays open, so several can be changed. */
export function DropdownMenuCheckboxItem({ className, children, inset, ...props }: DropdownMenuCheckboxItemProps): ReactElement {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuCheckClass, className)}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator className={menuIndicatorClass}>
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  )
}

export type DropdownMenuRadioGroupProps = ComponentProps<typeof MenuPrimitive.RadioGroup>

/** Options of which exactly one is chosen: `value` and `onValueChange`. */
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps): ReactElement {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

export type DropdownMenuRadioItemProps = ComponentProps<typeof MenuPrimitive.RadioItem> & Inset

/** One option of a DropdownMenuRadioGroup. */
export function DropdownMenuRadioItem({ className, children, inset, ...props }: DropdownMenuRadioItemProps): ReactElement {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuCheckClass, className)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator className={menuIndicatorClass}>
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

export type DropdownMenuSeparatorProps = ComponentProps<typeof MenuPrimitive.Separator>

/** A hairline between groups. */
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps): ReactElement {
  return <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={withClassName(menuSeparatorClass, className)} {...props} />
}

export type DropdownMenuShortcutProps = ComponentProps<'span'>

/** Shows a keyboard shortcut at the end of an item. The app has to handle the key itself. */
export function DropdownMenuShortcut({ className, ...props }: DropdownMenuShortcutProps): ReactElement {
  return <span data-slot="dropdown-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />
}

export type DropdownMenuSubProps = ComponentProps<typeof MenuPrimitive.SubmenuRoot>

/** Holds a submenu: a DropdownMenuSubTrigger and a DropdownMenuSubContent. */
export function DropdownMenuSub(props: DropdownMenuSubProps): ReactElement {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

export type DropdownMenuSubTriggerProps = ComponentProps<typeof MenuPrimitive.SubmenuTrigger> & Inset

/** The item that opens a submenu, with an arrow at its end. */
export function DropdownMenuSubTrigger({ className, children, inset, ...props }: DropdownMenuSubTriggerProps): ReactElement {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="ml-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export type DropdownMenuSubContentProps = DropdownMenuContentProps

/** The submenu, beside its trigger. */
export function DropdownMenuSubContent({ side = 'inline-end', sideOffset = 0, alignOffset = -4, ...props }: DropdownMenuSubContentProps): ReactElement {
  return <DropdownMenuContent data-slot="dropdown-menu-sub-content" side={side} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />
}
