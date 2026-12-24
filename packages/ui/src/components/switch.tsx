import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Switch (shadcn 4.24.1), with its own look:
 * a grey track (ADR 0032), its inset shadow and 29px radius. On, the track is Ink and the knob white
 * (spec 5.3); on Midnight they swap to white and Night Card, where
 * an Ink track could not be seen. One size only.
 * The ::after box enlarges the target to 44px on a coarse pointer (spec 6.1, rule 5).
 */
const switchClasses = [
  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-toggle-track p-0.5',
  // The rings for focus on Midnight and for invalid are box shadows in the base layer. A shadow
  // utility would replace them, so the track's own shadow gives way.
  'not-focus-visible:not-aria-invalid:shadow-track',
  'transition-colors duration-120 data-checked:bg-foreground',
  'after:absolute after:-inset-x-1 after:-inset-y-1 pointer-coarse:after:-inset-y-3',
  'data-disabled:cursor-default data-disabled:opacity-50',
].join(' ')

/** Every prop of `<span>` except `children`, and these. */
export type SwitchProps = Omit<ComponentProps<typeof SwitchPrimitive.Root>, 'children'> & {
  /** Whether it is on, when your app decides. Needs `onCheckedChange`. */
  checked?: boolean | undefined
  /**
   * Whether it is on at first, when the switch keeps track itself.
   * @default false
   */
  defaultChecked?: boolean | undefined
  /** Called with the new state when people switch it. Save the setting here. */
  onCheckedChange?: ComponentProps<typeof SwitchPrimitive.Root>['onCheckedChange']
  /** Names the choice when the form is sent. Inside a `Field`, set it there. */
  name?: string | undefined
  /**
   * What the form sends when it is on.
   * @default 'on'
   */
  value?: string | undefined
  /**
   * The form cannot be sent while it is off.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches the control off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * People can read the state, but not change it.
   * @default false
   */
  readOnly?: boolean | undefined
}

/**
 * Turns a setting on or off at once. Always write the state beside it: "On" or "Off".
 * @renders `<span role="switch">`
 */
export function Switch({ className, ...props }: SwitchProps): ReactElement {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={withClassName(switchClasses, className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="size-4 rounded-full bg-card transition-[translate] duration-120 data-checked:translate-x-4" />
    </SwitchPrimitive.Root>
  )
}
