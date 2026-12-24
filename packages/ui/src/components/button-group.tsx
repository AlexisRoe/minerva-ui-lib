import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { Separator, type SeparatorProps } from './separator.tsx'

/*
 * Adapted from shadcn's base-nova ButtonGroup (shadcn 4.24.1). Changes from shadcn: Minerva's
 * buttons have no border, so ButtonGroupSeparator draws every line between them, and there is no
 * ButtonGroupText, because words that look like a button invite people to press them. A `<fieldset>`
 * is a group by itself, so it needs no `role`.
 */

/** Every prop of `<fieldset>`, and these. */
export type ButtonGroupProps = ComponentProps<'fieldset'> & {
  /** Names the group for screen readers, such as "Email". */
  'aria-label'?: string | undefined
  /**
   * Whether the buttons stand side by side or on top of each other.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical' | undefined
  /**
   * Switches off every button in the group.
   * @default false
   */
  disabled?: boolean | undefined
}

const joined = {
  horizontal: '[&>[data-slot]:has(~[data-slot])]:rounded-e-none [&>[data-slot]~[data-slot]]:rounded-s-none',
  vertical: 'flex-col [&>[data-slot]:has(~[data-slot])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none',
}

/**
 * Joins two or three actions on the same thing. Name it with `aria-label`.
 * @renders `<fieldset>`, a group for screen readers
 */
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

/** Every prop of `Separator`. */
export type ButtonGroupSeparatorProps = {
  /**
   * The direction of the line. In a vertical group, set `horizontal`.
   * @default 'vertical'
   */
  orientation?: 'horizontal' | 'vertical' | undefined
} & SeparatorProps

/**
 * The line between two buttons. Screen readers skip it.
 * @renders `<div>`
 */
export function ButtonGroupSeparator({ orientation = 'vertical', ...props }: ButtonGroupSeparatorProps): ReactElement {
  return <Separator data-slot="button-group-separator" aria-hidden="true" orientation={orientation} {...props} />
}
