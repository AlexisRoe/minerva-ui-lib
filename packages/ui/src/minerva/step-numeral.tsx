import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

export type StepNumeralProps = ComponentProps<'span'>

/** The number of a step, in Roboto Mono. In an `<ol>`, which counts by itself, add `aria-hidden="true"`. */
export function StepNumeral({ className, ...props }: StepNumeralProps): ReactElement {
  return <span data-slot="step-numeral" className={cn('font-mono text-mono font-semibold text-step-numeral', className)} {...props} />
}
