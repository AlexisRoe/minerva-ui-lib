import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu'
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
 * Adapted from shadcn's base-nova ContextMenu (shadcn 4.24.1). Base UI opens it on right-click, on a
 * long press, and with the keyboard's menu key or Shift+F10, at the pointer or the focused element.
 * The parts and styles are DropdownMenu's.
 */

export type ContextMenuProps = ComponentProps<typeof ContextMenuPrimitive.Root>

/** Holds the open state. Controlled with `open` and `onOpenChange`, or uncontrolled. */
export function ContextMenu(props: ContextMenuProps): ReactElement {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

export type ContextMenuTriggerProps = ComponentProps<typeof ContextMenuPrimitive.Trigger>

/** The area that opens the menu. Text inside it cannot be selected, so keep the area small. */
export function ContextMenuTrigger({ className, ...props }: ContextMenuTriggerProps): ReactElement {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" className={withClassName('select-none', className)} {...props} />
}

export type ContextMenuPortalProps = ComponentProps<typeof ContextMenuPrimitive.Portal>

/** Renders the menu into document.body. ContextMenuContent includes one. */
export function ContextMenuPortal(props: ContextMenuPortalProps): ReactElement {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
}

export type ContextMenuContentProps = ComponentProps<typeof ContextMenuPrimitive.Popup> &
  Pick<ComponentProps<typeof ContextMenuPrimitive.Positioner>, 'side' | 'sideOffset' | 'align' | 'alignOffset'>

/** The menu, with its portal. */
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

export type ContextMenuGroupProps = ComponentProps<typeof ContextMenuPrimitive.Group>

/** Items that belong together, named by a ContextMenuLabel inside it. */
export function ContextMenuGroup(props: ContextMenuGroupProps): ReactElement {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
}

interface Inset {
  /** Lines the text up with items that start with an icon. */
  inset?: boolean | undefined
}

export type ContextMenuLabelProps = ComponentProps<typeof ContextMenuPrimitive.GroupLabel> & Inset

/** The name of a group. Only inside a ContextMenuGroup or ContextMenuRadioGroup. */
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

export type ContextMenuItemProps = ComponentProps<typeof ContextMenuPrimitive.Item> &
  Inset & {
    /**
     * `destructive` is red, for an action that cannot be undone. Let it open a Dialog with `variant="alert"`.
     * @default 'default'
     */
    variant?: 'default' | 'destructive' | undefined
  }

/** One action. Handle it with `onClick`; the menu closes by itself. */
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

export type ContextMenuCheckboxItemProps = ComponentProps<typeof ContextMenuPrimitive.CheckboxItem> & Inset

/** An option that is on or off. The menu stays open, so several can be changed. */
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
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
      </ContextMenuPrimitive.CheckboxItemIndicator>
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export type ContextMenuRadioGroupProps = ComponentProps<typeof ContextMenuPrimitive.RadioGroup>

/** Options of which exactly one is chosen: `value` and `onValueChange`. */
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps): ReactElement {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
}

export type ContextMenuRadioItemProps = ComponentProps<typeof ContextMenuPrimitive.RadioItem> & Inset

/** One option of a ContextMenuRadioGroup. */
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
        <Check aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
      </ContextMenuPrimitive.RadioItemIndicator>
    </ContextMenuPrimitive.RadioItem>
  )
}

export type ContextMenuSeparatorProps = ComponentProps<typeof ContextMenuPrimitive.Separator>

/** A hairline between groups. */
export function ContextMenuSeparator({ className, ...props }: ContextMenuSeparatorProps): ReactElement {
  return <ContextMenuPrimitive.Separator data-slot="context-menu-separator" className={withClassName(menuSeparatorClass, className)} {...props} />
}

export type ContextMenuShortcutProps = ComponentProps<'span'>

/** Shows a keyboard shortcut at the end of an item. The app has to handle the key itself. */
export function ContextMenuShortcut({ className, ...props }: ContextMenuShortcutProps): ReactElement {
  return <span data-slot="context-menu-shortcut" className={cn(menuShortcutClass, className)} {...props} />
}

export type ContextMenuSubProps = ComponentProps<typeof ContextMenuPrimitive.SubmenuRoot>

/** Holds a submenu: a ContextMenuSubTrigger and a ContextMenuSubContent. */
export function ContextMenuSub(props: ContextMenuSubProps): ReactElement {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />
}

export type ContextMenuSubTriggerProps = ComponentProps<typeof ContextMenuPrimitive.SubmenuTrigger> & Inset

/** The item that opens a submenu, with an arrow at its end. */
export function ContextMenuSubTrigger({ className, children, inset, ...props }: ContextMenuSubTriggerProps): ReactElement {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset ? '' : undefined}
      className={withClassName(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="ml-auto rtl:rotate-180" />
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

export type ContextMenuSubContentProps = ContextMenuContentProps

/** The submenu, beside its trigger. */
export function ContextMenuSubContent({ side = 'inline-end', sideOffset = 0, alignOffset = -4, ...props }: ContextMenuSubContentProps): ReactElement {
  return <ContextMenuContent data-slot="context-menu-sub-content" side={side} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />
}
