import { Input as InputPrimitive } from '@base-ui/react/input'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Input (shadcn 4.24.1). It takes
 * the button's measurements: 36px high, 12px at the sides and a 12px radius, so both line up in a row. 16px
 * text keeps mobile browsers from zooming. The invalid ring comes from the base layer in styles.css.
 */
const inputClasses = [
  'w-full min-w-0 rounded-lg border border-input bg-card px-3 py-1.25',
  'font-body text-body font-light text-card-foreground placeholder:text-muted-foreground',
  'min-h-6 pointer-coarse:min-h-11',
  'data-disabled:opacity-50',
].join(' ')

export type InputProps = ComponentProps<typeof InputPrimitive>

/** A single-line text input. Place it inside a Field, so it gets a label and error message. */
export function Input({ className, ...props }: InputProps): ReactElement {
  return <InputPrimitive data-slot="input" className={withClassName(inputClasses, className)} {...props} />
}
