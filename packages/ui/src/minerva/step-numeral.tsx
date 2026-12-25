import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/** Every prop of `<span>`. */
export type StepNumeralProps = ComponentProps<'span'>

/**
 * The number of a step, one or two digits. In an `<ol>`, which counts by itself, add `aria-hidden="true"`.
 * @renders `<span>`
 */
export function StepNumeral({ className, ...props }: StepNumeralProps): ReactElement {
  return <span data-slot="step-numeral" className={cn('font-display text-h3 font-black text-step-numeral tabular-nums', className)} {...props} />
}
