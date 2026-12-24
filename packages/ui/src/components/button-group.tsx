import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { Separator, type SeparatorProps } from './separator.tsx'

/*
 * Adapted from shadcn's base-nova ButtonGroup (shadcn 4.24.1). Changes from shadcn: a secondary
 * button's border is an inset ring, whose sides cannot be removed one by one. So neighbours overlap
 * by that 1px and share the line, and a separator between them takes no room. There is no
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
   * Switches off and dims every button in the group. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
}

const joined = {
  horizontal: '[&>[data-slot]:has(~[data-slot])]:rounded-e-none [&>[data-slot]~[data-slot]]:rounded-s-none',
  vertical: 'flex-col [&>[data-slot]:has(~[data-slot])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none',
}

const sharedBorder = {
  horizontal:
    '[&>[data-variant=secondary]+[data-variant=secondary]]:-ms-px [&>[data-variant=secondary]+[data-slot=button-group-separator]:has(+[data-variant=secondary])]:-mx-px',
  vertical:
    '[&>[data-variant=secondary]+[data-variant=secondary]]:-mt-px [&>[data-variant=secondary]+[data-slot=button-group-separator]:has(+[data-variant=secondary])]:-my-px',
}

/*
 * A disabled fieldset disables its buttons in the browser, but gives them no `data-disabled`. The
 * group is dimmed as a whole, so the shared line does not show through twice.
 */
const dimmed = 'disabled:opacity-50 disabled:*:pointer-events-none disabled:*:data-disabled:opacity-100'

/**
 * Joins two or three actions on the same thing. Name it with `aria-label`.
 * @renders `<fieldset>`, a group for screen readers
 */
export function ButtonGroup({ className, orientation = 'horizontal', ...props }: ButtonGroupProps): ReactElement {
  return (
    <fieldset
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        'flex w-fit min-w-0 items-stretch *:focus-visible:relative *:focus-visible:z-10',
        dimmed,
        joined[orientation],
        sharedBorder[orientation],
        className,
      )}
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
