import { cn } from './cn.ts'
import { nameClass } from './label.ts'
import { popupClass } from './overlay.tsx'

/* Shared by DropdownMenu and ContextMenu. Rows match Select's options. */

/** The panel of a menu. */
export const menuClass: string = cn(
  popupClass,
  'max-h-(--available-height) w-max min-w-36 max-w-(--available-width) overflow-x-hidden overflow-y-auto p-1 outline-none',
)

const row = cn(
  'relative flex cursor-default items-center gap-2 rounded-md py-1.5 select-none pointer-coarse:min-h-11',
  'font-body text-label font-normal -outline-offset-2 data-highlighted:bg-accent data-highlighted:[--muted-foreground:var(--accent-foreground)] data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-8',
  '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
)

/** A row that does something when chosen. */
export const menuItemClass: string = cn(row, 'px-2 data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10')
/** The trigger of a submenu stays highlighted while its menu is open. */
export const menuSubTriggerClass: string = cn(row, 'px-2 data-popup-open:bg-accent data-popup-open:[--muted-foreground:var(--accent-foreground)]')
/** A checkbox or radio row, with room for the check mark on the right. */
export const menuCheckClass: string = cn(row, 'pr-8 pl-2')
/** The place of the check mark in a chosen row. */
export const menuIndicatorClass = 'absolute right-2 flex size-4 items-center justify-center'
/** The name of a group of rows. */
export const menuLabelClass: string = `${nameClass} px-2 py-1.5 text-muted-foreground data-inset:pl-8`
/** The line between two groups. */
export const menuSeparatorClass = '-mx-1 my-1 h-px bg-border'
/** The key at the end of a row. */
export const menuShortcutClass = 'ml-auto pl-4 font-mono text-caption text-muted-foreground'
