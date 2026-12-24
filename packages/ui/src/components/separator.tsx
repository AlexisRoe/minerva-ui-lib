import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Separator (shadcn 4.24.1): a 1px fill in the hairline colour, as
 * DESIGN.md draws its rules. No changes in behaviour.
 */

/** Every prop of `<div>`, and these. */
export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive> & {
  /**
   * `horizontal` separates what stands under each other, `vertical` what stands side by side. A
   * vertical one is as high as the flex row it stands in.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical' | undefined
}

/**
 * A hairline between two groups that belong to the same thing.
 * @renders `<div>`
 */
export function Separator({ className, orientation = 'horizontal', ...props }: SeparatorProps): ReactElement {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={withClassName(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        className,
      )}
      {...props}
    />
  )
}
