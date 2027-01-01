import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu'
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
 * Adapted from shadcn's base-nova ContextMenu (shadcn 4.24.1). Base UI opens it on right-click, on a
 * long press, and with the keyboard's menu key or Shift+F10, at the pointer or the focused element.
 * The parts and styles are DropdownMenu's.
 */

/** Every prop of Base UI's `ContextMenu.Root`, and these. */
export type ContextMenuProps = ComponentProps<typeof ContextMenuPrimitive.Root> & {
  /** Whether it is open, when your app decides. Needs `onOpenChange`. */
  open?: boolean | undefined
  /** Called when the menu wants to open or close. */
  onOpenChange?: ComponentProps<typeof ContextMenuPrimitive.Root>['onOpenChange']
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
export function ContextMenu(props: ContextMenuProps): ReactElement {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

/** Every prop of `<div>`, and these. */
export type ContextMenuTriggerProps = ComponentProps<typeof ContextMenuPrimitive.Trigger> & {
  /** Makes another element the area, such as a table row. */
  render?: ComponentProps<typeof ContextMenuPrimitive.Trigger>['render']
}

/**
 * The area that opens the menu. Text inside it cannot be selected, so keep the area small.
 * @renders `<div>`
 */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps): ReactElement {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" className={withClassName('select-none', className)} {...props} />
}

/** The props of Base UI's portal. */
export type ContextMenuPortalProps = ComponentProps<typeof ContextMenuPrimitive.Portal>

/** Puts its content above the page. Only for custom layouts: `ContextMenuContent` already includes one. */
export function ContextMenuPortal(props: ContextMenuPortalProps): ReactElement {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...usePart()} {...props} />
}

/** Every prop of `<div>`, and where the menu appears. */
export type ContextMenuContentProps = ComponentProps<typeof ContextMenuPrimitive.Popup> & {
  /** The side of the pointer, or of the focused element, it opens on. In a submenu: of its trigger. It flips by itself when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end' | undefined
  /** The gap to that point or element, in pixels. */
  sideOffset?: ComponentProps<typeof ContextMenuPrimitive.Positioner>['sideOffset']
  /**
   * Which edge of it the menu lines up with, or its middle.
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end' | undefined
  /** Moves it along that side, in pixels. */
  alignOffset?: ComponentProps<typeof ContextMenuPrimitive.Positioner>['alignOffset']
}

/**
 * The menu. As wide as its longest item.
 * @renders portal and menu
 */
export function ContextMenuContent({
  className,
  side = 'inline-end',
  sideOffset = 0,
  align = 'start',
  alignOffset = 4,
  ...props
}: ContextMenuContentProps): ReactElement {
  return (
    <ContextMenuPortal>
      <ContextMenuPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50 outline-none">
        <ContextMenuPrimitive.Popup data-slot="context-menu-content" className={withClassName(menuClass, className)} {...props} />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPortal>
  )
}

/** Every prop of `<div>`, and `render`. */
export type ContextMenuGroupProps = ComponentProps<typeof ContextMenuPrimitive.Group>

/**
 * Items that belong together. Name them with a `ContextMenuLabel`.
 * @renders `<div>`
 */
export function ContextMenuGroup(props: ContextMenuGroupProps): ReactElement {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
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
export type ContextMenuLabelProps = ComponentProps<typeof ContextMenuPrimitive.GroupLabel> & Inset

/**
 * The name of the group it stands in. Only inside a `ContextMenuGroup` or `ContextMenuRadioGroup`.
 * @renders `<div>`
 */
export function ContextMenuLabel({ className, inset, ...props }: ContextMenuLabelProps): ReactElement {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuLabelClass, className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type ContextMenuItemProps = ComponentProps<typeof ContextMenuPrimitive.Item> &
  Inset & {
    /** Runs the action, by pointer or keyboard. The menu closes by itself. */
    onClick?: ComponentProps<typeof ContextMenuPrimitive.Item>['onClick']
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
export function ContextMenuItem({ className, inset, variant = 'default', ...props }: ContextMenuItemProps): ReactElement {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-variant={variant}
      data-inset={inset ? '' : undefined}
      className={withClassName(menuItemClass, className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type ContextMenuCheckboxItemProps = ComponentProps<typeof ContextMenuPrimitive.CheckboxItem> &
  Inset & {
    /** Whether it is on, when your app decides. Needs `onCheckedChange`. */
    checked?: boolean | undefined
    /** Called with the new state when someone turns it on or off. */
    onCheckedChange?: ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>['onCheckedChange']
  }

/**
 * An option that is on or off. The menu stays open, so several can be changed.
 * @renders `<div>`
 */
export function ContextMenuCheckboxItem({ className, children, inset, ...props }: ContextMenuCheckboxItemProps): ReactElement {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuCheckClass, className)}
      {...props}
    >
      {children}
      <ContextMenuPrimitive.CheckboxItemIndicator className={menuIndicatorClass}>
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </ContextMenuPrimitive.CheckboxItemIndicator>
    </ContextMenuPrimitive.CheckboxItem>
  )
}

/** Every prop of `<div>`, and these. */
export type ContextMenuRadioGroupProps<Value = unknown> = ContextMenuPrimitive.RadioGroup.Props<Value> & {
  /** The `value` of the chosen item, when your app decides. Needs `onValueChange`. */
  value?: Value | undefined
  /** Called with the new value when someone chooses another item. */
  onValueChange?: ContextMenuPrimitive.RadioGroup.Props<Value>['onValueChange']
}

/**
 * Options of which one is chosen. The menu stays open.
 * @renders `<div>`
 */
export function ContextMenuRadioGroup<Value>(props: ContextMenuRadioGroupProps<Value>): ReactElement {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
}

/** Every prop of `<div>`, and these. */
export type ContextMenuRadioItemProps = ComponentProps<typeof ContextMenuPrimitive.RadioItem> &
  Inset & {
    /** What the group gets when this option is chosen. */
    value: ComponentProps<typeof ContextMenuPrimitive.RadioItem>['value']
  }

/**
 * One option of a `ContextMenuRadioGroup`.
 * @renders `<div>`
 */
export function ContextMenuRadioItem({ className, children, inset, ...props }: ContextMenuRadioItemProps): ReactElement {
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuCheckClass, className)}
      {...props}
    >
      {children}
      <ContextMenuPrimitive.RadioItemIndicator className={menuIndicatorClass}>
        <Check aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
      </ContextMenuPrimitive.RadioItemIndicator>
    </ContextMenuPrimitive.RadioItem>
  )
}

/** Every prop of `<div>`, and `render`. */
export type ContextMenuSeparatorProps = ComponentProps<typeof ContextMenuPrimitive.Separator>

/**
 * A line between groups.
 * @renders `<div>`
 */
export function ContextMenuSeparator({ className, ...props }: ContextMenuSeparatorProps): ReactElement {
  return <ContextMenuPrimitive.Separator data-slot="context-menu-separator" className={withClassName(menuSeparatorClass, className)} {...props} />
}

/** Every prop of `<span>`. */
export type ContextMenuShortcutProps = ComponentProps<'span'>

/**
 * Shows a key at the end of an item. The app has to handle the key itself.
 * @renders `<span>`
 */
export function ContextMenuShortcut({ className, ...props }: ContextMenuShortcutProps): ReactElement {
  return <span data-slot="context-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />
}

/** Every prop of Base UI's submenu. */
export type ContextMenuSubProps = ComponentProps<typeof ContextMenuPrimitive.SubmenuRoot>

/**
 * Holds a submenu: a `ContextMenuSubTrigger` and a `ContextMenuSubContent`.
 * @renders nothing
 */
export function ContextMenuSub(props: ContextMenuSubProps): ReactElement {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />
}

/** Every prop of `<div>`, and `inset`. */
export type ContextMenuSubTriggerProps = ComponentProps<typeof ContextMenuPrimitive.SubmenuTrigger> & Inset

/**
 * The item that opens a submenu.
 * @renders `<div>`
 */
export function ContextMenuSubTrigger({ className, children, inset, ...props }: ContextMenuSubTriggerProps): ReactElement {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className={cn('ms-auto', turned)} />
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

/** The same props as `ContextMenuContent`. */
export type ContextMenuSubContentProps = ContextMenuContentProps

/**
 * The submenu, beside its trigger.
 * @renders portal and menu
 */
export function ContextMenuSubContent({ side = 'inline-end', sideOffset = 0, alignOffset = -4, ...props }: ContextMenuSubContentProps): ReactElement {
  return <ContextMenuContent data-slot="context-menu-sub-content" side={side} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />
}
