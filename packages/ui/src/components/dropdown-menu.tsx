import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { Check, ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { turned, usePart } from '../lib/direction.ts'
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

/** Every prop of Base UI's `Menu.Root`, and these. */
export type DropdownMenuProps = ComponentProps<typeof MenuPrimitive.Root> & {
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the menu wants to open or close. */
  onOpenChange?: ComponentProps<typeof MenuPrimitive.Root>['onOpenChange']
  /**
   * Whether it is open at first, when the menu keeps track itself.
   * @default false
   */
  defaultOpen?: boolean | undefined
}

/**
 * Holds the parts, and whether the menu is open. Controlled with `open` and `onOpenChange`, or not.
 * @renders nothing
 */
export function DropdownMenu(props: DropdownMenuProps): ReactElement {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

/** Every prop of `<button>`, and `render`. */
export type DropdownMenuTriggerProps = ComponentProps<typeof MenuPrimitive.Trigger>

/**
 * Opens the menu. Use `render={<Button />}` to make it a Minerva button.
 * @renders `<button>`
 */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps): ReactElement {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

/** The props of Base UI's portal. */
export type DropdownMenuPortalProps = ComponentProps<typeof MenuPrimitive.Portal>

/** Puts its content above the page. Only for custom layouts: `DropdownMenuContent` already includes one. */
export function DropdownMenuPortal(props: DropdownMenuPortalProps): ReactElement {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...usePart()} {...props} />
}

/** Every prop of `<div>`, and where the menu appears. */
export type DropdownMenuContentProps = ComponentProps<typeof MenuPrimitive.Popup> & {
  /** The side of the trigger it opens on. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to the trigger, in pixels. */
  sideOffset?: ComponentProps<typeof MenuPrimitive.Positioner>['sideOffset']
  /**
   * Which edge of the trigger it lines up with, or its middle.
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof MenuPrimitive.Positioner>['alignOffset']
}

/**
 * The menu. As wide as its longest item.
 * @renders portal and menu
 */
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

/** Every prop of `<div>`, and `render`. */
export type DropdownMenuGroupProps = ComponentProps<typeof MenuPrimitive.Group>

/**
 * Items that belong together. Name them with a `DropdownMenuLabel`.
 * @renders `<div>`
 */
export function DropdownMenuGroup(props: DropdownMenuGroupProps): ReactElement {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

/** What items and labels of a menu have in common. */
interface Inset {
  /**
   * Lines the text up with items that start with an icon.
   * @default false
   */
  inset?: boolean | undefined
}

/** Every prop of `<div>`, and `inset`. */
export type DropdownMenuLabelProps = ComponentProps<typeof MenuPrimitive.GroupLabel> & Inset

/**
 * The name of the group it stands in. Only inside a `DropdownMenuGroup` or `DropdownMenuRadioGroup`.
 * @renders `<div>`
 */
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

/** Every prop of `<div>`, and these. */
export type DropdownMenuItemProps = ComponentProps<typeof MenuPrimitive.Item> &
  Inset & {
    /** Runs the action, by pointer or keyboard. The menu closes by itself. */
    onClick?: ComponentProps<typeof MenuPrimitive.Item>['onClick']
    /**
     * Dims the item, and it cannot be chosen.
     * @default false
     */
    disabled?: boolean | undefined
    /**
     * `destructive` is red, for an action that cannot be undone. Let it open a Dialog with `variant="alert"`.
     * @default 'default'
     */
    variant?: 'default' | 'destructive' | undefined
  }

/**
 * One action. Name it with a verb.
 * @renders `<div>`
 */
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

/** Every prop of `<div>`, and these. */
export type DropdownMenuCheckboxItemProps = ComponentProps<typeof MenuPrimitive.CheckboxItem> &
  Inset & {
    /** Whether it is on, when your app decides. Needs `onCheckedChange`. */
    checked?: boolean | undefined
    /** Called with the new state when someone turns it on or off. */
    onCheckedChange?: ComponentProps<typeof MenuPrimitive.CheckboxItem>['onCheckedChange']
  }

/**
 * An option that is on or off. The menu stays open, so several can be changed.
 * @renders `<div>`
 */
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
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  )
}

/** Every prop of `<div>`, and these. */
export type DropdownMenuRadioGroupProps<Value = unknown> = MenuPrimitive.RadioGroup.Props<Value> & {
  /** The `value` of the chosen item, when your app decides. Needs `onValueChange`. */
  value?: Value | undefined
  /** Called with the new value when someone chooses another item. */
  onValueChange?: MenuPrimitive.RadioGroup.Props<Value>['onValueChange']
}

/**
 * Options of which one is chosen. The menu stays open.
 * @renders `<div>`
 */
export function DropdownMenuRadioGroup<Value>(props: DropdownMenuRadioGroupProps<Value>): ReactElement {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

/** Every prop of `<div>`, and these. */
export type DropdownMenuRadioItemProps = ComponentProps<typeof MenuPrimitive.RadioItem> &
  Inset & {
    /** What the group gets when this option is chosen. */
    value: ComponentProps<typeof MenuPrimitive.RadioItem>['value']
  }

/**
 * One option of a `DropdownMenuRadioGroup`.
 * @renders `<div>`
 */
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
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

/** Every prop of `<div>`, and `render`. */
export type DropdownMenuSeparatorProps = ComponentProps<typeof MenuPrimitive.Separator>

/**
 * A line between groups.
 * @renders `<div>`
 */
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps): ReactElement {
  return <MenuPrimitive.Separator data-slot="dropdown-menu-separator" className={withClassName(menuSeparatorClass, className)} {...props} />
}

/** Every prop of `<span>`. */
export type DropdownMenuShortcutProps = ComponentProps<'span'>

/**
 * Shows a key at the end of an item. The app has to handle the key itself.
 * @renders `<span>`
 */
export function DropdownMenuShortcut({ className, ...props }: DropdownMenuShortcutProps): ReactElement {
  return <span data-slot="dropdown-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />
}

/** Every prop of Base UI's submenu. */
export type DropdownMenuSubProps = ComponentProps<typeof MenuPrimitive.SubmenuRoot>

/**
 * Holds a submenu: a `DropdownMenuSubTrigger` and a `DropdownMenuSubContent`.
 * @renders nothing
 */
export function DropdownMenuSub(props: DropdownMenuSubProps): ReactElement {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

/** Every prop of `<div>`, and `inset`. */
export type DropdownMenuSubTriggerProps = ComponentProps<typeof MenuPrimitive.SubmenuTrigger> & Inset

/**
 * The item that opens a submenu.
 * @renders `<div>`
 */
export function DropdownMenuSubTrigger({ className, children, inset, ...props }: DropdownMenuSubTriggerProps): ReactElement {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className={cn('ms-auto', turned)} />
    </MenuPrimitive.SubmenuTrigger>
  )
}

/** The same props as `DropdownMenuContent`. */
export type DropdownMenuSubContentProps = DropdownMenuContentProps

/**
 * The submenu, beside its trigger.
 * @renders portal and menu
 */
export function DropdownMenuSubContent({ side = 'inline-end', sideOffset = 0, alignOffset = -4, ...props }: DropdownMenuSubContentProps): ReactElement {
  return <DropdownMenuContent data-slot="dropdown-menu-sub-content" side={side} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />
}
