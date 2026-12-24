import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { type ComponentProps, type Context, createContext, type ReactElement, use } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Tabs (shadcn 4.24.1). Base UI handles the keyboard and links each
 * tab to its panel. Changes from shadcn:
 * - The track is the darker chip fill, because `muted` cannot be seen on Paper.
 * - All labels keep the full ink; the raised fill or the line marks the active tab.
 * - Tabs wrap on narrow screens, and the panel keeps its focus ring.
 */

/** How the active tab is marked: a raised fill on a track, or a line under it. */
export type TabsVariant = 'default' | 'line'

const VariantContext: Context<TabsVariant> = createContext<TabsVariant>('default')

/*
 * Base UI types the value of its tabs as `any`. Here it is the app's own type, as in RadioGroup.
 */
type ChangeEventDetails = TabsPrimitive.Root.ChangeEventDetails

/** Every prop of `<div>`, and these. */
export type TabsProps<Value = unknown> = Omit<ComponentProps<typeof TabsPrimitive.Root>, 'defaultValue' | 'value' | 'onValueChange'> & {
  /** The `value` of the tab that is open at first, when the tabs keep track themselves. */
  defaultValue?: Value | null | undefined
  /** The `value` of the open tab, when your app decides. `null` opens none. Needs `onValueChange`. */
  value?: Value | null | undefined
  /**
   * Called with the new value when someone opens another tab. Without `value`, it can also be `null`:
   * when the open tab is disabled or removed and no other is left.
   */
  onValueChange?: ((value: Value, eventDetails: ChangeEventDetails) => void) | undefined
  /**
   * `vertical` puts the tabs under each other, beside the view.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical' | undefined
}

/**
 * Holds the tabs and their views, and which one is open. Set `defaultValue`, or `value` with `onValueChange`.
 * @renders `<div>`
 */
export function Tabs<Value>({ className, ...props }: TabsProps<Value>): ReactElement {
  return <TabsPrimitive.Root data-slot="tabs" className={withClassName('flex flex-col gap-4 data-[orientation=vertical]:flex-row', className)} {...props} />
}

/** Every prop of `<div>`, and these. */
export type TabsListProps = ComponentProps<typeof TabsPrimitive.List> & {
  /**
   * `default` is a track with a raised active tab. `line` underlines the active tab.
   * @default 'default'
   */
  variant?: TabsVariant | undefined
  /**
   * Takes the whole width, and gives every tab the same share. For a few short labels.
   * @default false
   */
  fullWidth?: boolean | undefined
  /**
   * Opens a tab as soon as the arrow keys reach it. Otherwise Enter or Space opens it.
   * @default false
   */
  activateOnFocus?: boolean | undefined
}

/**
 * The row of tabs. Give it an `aria-label` that says what they switch.
 * @renders `<div>`
 */
export function TabsList({ className, variant = 'default', fullWidth = false, ...props }: TabsListProps): ReactElement {
  return (
    <VariantContext value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={withClassName(
          cn(
            'flex w-fit max-w-full flex-wrap items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
            fullWidth && 'w-full *:data-[slot=tabs-trigger]:flex-1',
            variant === 'default' ? 'rounded-lg bg-(--secondary-on-card) p-1' : 'gap-1',
          ),
          className,
        )}
        {...props}
      />
    </VariantContext>
  )
}

const tab = cn(
  'relative inline-flex min-h-7 cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-1 whitespace-nowrap select-none pointer-coarse:min-h-11',
  'font-body text-label font-light text-foreground transition-[background-color,box-shadow] duration-120 data-[orientation=vertical]:justify-start',
  'data-disabled:pointer-events-none data-disabled:opacity-50',
  '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
)

const variants: Record<TabsVariant, string> = {
  // White on the track; on Midnight a second 10% of white. The focus ring there is a shadow too.
  default:
    'data-active:bg-card data-active:shadow-card in-data-[ground=night]:data-active:bg-(--secondary-on-card) in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
  line: cn(
    "hover:bg-accent after:absolute after:bg-foreground after:opacity-0 after:transition-opacity after:duration-120 after:content-[''] data-active:after:opacity-100",
    'data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:-bottom-1 data-[orientation=horizontal]:after:h-0.5',
    'data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:-right-1 data-[orientation=vertical]:after:w-0.5',
  ),
}

/** Every prop of `<button>`, and these. */
export type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Tab> & {
  /** The same as on the `TabsContent` it opens. */
  value: ComponentProps<typeof TabsPrimitive.Tab>['value']
  /**
   * Dims the tab, and it cannot be opened.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * One tab.
 * @renders `<button>`
 */
export function TabsTrigger({ className, ...props }: TabsTriggerProps): ReactElement {
  return <TabsPrimitive.Tab data-slot="tabs-trigger" className={withClassName(cn(tab, variants[use(VariantContext)]), className)} {...props} />
}

/** Every prop of `<div>`, and these. */
export type TabsContentProps = ComponentProps<typeof TabsPrimitive.Panel> & {
  /** The same as on the `TabsTrigger` that opens it. */
  value: ComponentProps<typeof TabsPrimitive.Panel>['value']
  /**
   * Keeps the view in the page while it is hidden.
   * @default false
   */
  keepMounted?: boolean | undefined
}

/**
 * What a tab shows.
 * @renders `<div>`
 */
export function TabsContent({ className, ...props }: TabsContentProps): ReactElement {
  return (
    <TabsPrimitive.Panel data-slot="tabs-content" className={withClassName('min-w-0 flex-1 rounded-md font-body text-body font-light', className)} {...props} />
  )
}
