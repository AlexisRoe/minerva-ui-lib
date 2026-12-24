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

export type SwitchProps = Omit<ComponentProps<typeof SwitchPrimitive.Root>, 'children'>

/** Turns a setting on or off at once. Always write the state beside it: "On" or "Off". */
export function Switch({ className, ...props }: SwitchProps): ReactElement {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={withClassName(switchClasses, className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="size-4 rounded-full bg-card transition-[translate] duration-120 data-checked:translate-x-4" />
    </SwitchPrimitive.Root>
  )
}
