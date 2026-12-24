import type { ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'
import { Button, type ButtonProps, type ButtonVariant } from './button.tsx'

/*
 * shadcn's Button has `size="icon"` for this and lets the name be forgotten. Here the name is
 * required by the types (spec 6.3).
 */

/** Every prop of `Button`, but with a name for screen readers that you cannot forget. */
export type IconButtonProps = (
  | {
      /** What the button does, in words: "Close", not "Cross". Required, unless `aria-labelledby` names the button. */
      'aria-label': string
      'aria-labelledby'?: undefined
    }
  | {
      /** The id of the element that names the button, instead of `aria-label`. */
      'aria-labelledby': string
      'aria-label'?: undefined
    }
) & {
  /**
   * How much the button stands out, as in `Button`. `destructive` only in a Dialog with `variant="alert"`.
   * @default 'ghost'
   */
  variant?: ButtonVariant | undefined
} & Omit<ButtonProps, 'aria-label' | 'aria-labelledby'>

/**
 * An action shown only as an icon, where the icon is well known and there is no room for words.
 * @renders `<button>`
 */
export function IconButton({ className, variant = 'ghost', ...props }: IconButtonProps): ReactElement {
  return <Button data-slot="icon-button" variant={variant} className={withClassName('size-9 p-0 pointer-coarse:size-11', className)} {...props} />
}
