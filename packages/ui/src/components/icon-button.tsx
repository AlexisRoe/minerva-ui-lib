import type { ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'
import { Button, type ButtonProps } from './button.tsx'

/*
 * shadcn's Button has `size="icon"` for this and lets the name be forgotten. Here the name is
 * required by the types (spec 6.3).
 */

export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'aria-labelledby'> &
  (
    | {
        /** What the button does, in words: "Close", not "Cross". */
        'aria-label': string
        'aria-labelledby'?: undefined
      }
    | {
        /** The id of the element that names the button. */
        'aria-labelledby': string
        'aria-label'?: undefined
      }
  )

/** A square button with only an icon. It needs an `aria-label`. */
export function IconButton({ className, variant = 'ghost', ...props }: IconButtonProps): ReactElement {
  return <Button data-slot="icon-button" variant={variant} className={withClassName('size-9 p-0 pointer-coarse:size-11', className)} {...props} />
}
