import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { Separator, type SeparatorProps } from './separator.tsx'

/*
 * Adapted from shadcn's base-nova ButtonGroup (shadcn 4.24.1). Changes from shadcn: Minerva's
 * buttons have no border, so ButtonGroupSeparator draws every line between them, and there is no
 * ButtonGroupText, because words that look like a button invite people to press them. A `<fieldset>`
 * is a group by itself, so it needs no `role`.
 */

export type ButtonGroupProps = ComponentProps<'fieldset'> & {
  /** @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical' | undefined
}

const joined = {
  horizontal: '[&>[data-slot]:has(~[data-slot])]:rounded-e-none [&>[data-slot]~[data-slot]]:rounded-s-none',
  vertical: 'flex-col [&>[data-slot]:has(~[data-slot])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none',
}

/** Buttons that belong together, joined into one shape. Name it with `aria-label`. */
export function ButtonGroup({ className, orientation = 'horizontal', ...props }: ButtonGroupProps): ReactElement {
  return (
    <fieldset
      data-slot="button-group"
      data-orientation={orientation}
      className={cn('flex w-fit min-w-0 items-stretch *:focus-visible:relative *:focus-visible:z-10', joined[orientation], className)}
      {...props}
    />
  )
}

export type ButtonGroupSeparatorProps = SeparatorProps

/** The line between two buttons. It stands upright in a horizontal group. */
export function ButtonGroupSeparator({ orientation = 'vertical', ...props }: ButtonGroupSeparatorProps): ReactElement {
  return <Separator data-slot="button-group-separator" aria-hidden="true" orientation={orientation} {...props} />
}
