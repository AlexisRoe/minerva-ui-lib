import type { ComponentProps, MouseEvent, ReactElement } from 'react'
import { cn, withClassName } from '../lib/cn.ts'
import { Button, type ButtonProps, type ButtonVariant } from './button.tsx'
import { Input, type InputProps } from './input.tsx'
import { Textarea, type TextareaProps } from './textarea.tsx'

/*
 * Adapted from shadcn's base-nova InputGroup (shadcn 4.24.1). Changes from shadcn:
 * - A click beside the words focuses the textarea as well. shadcn finds only an input.
 * - The group shows the focus ring and the invalid ring of Input, once, around everything.
 * - No `role="group"`: a group without a name tells a screen reader nothing. The field has the name.
 * - When disabled, only the control dims. What stands beside it stays readable (spec 5.3).
 * - A button that is only an icon needs an `aria-label`, as in IconButton.
 */

const CONTROL = '[data-slot="input-group-control"]'

/** Every prop of `<div>`. */
export type InputGroupProps = ComponentProps<'div'>

/**
 * One field made of a text and what belongs to it: an icon, a unit, buttons. Holds one control.
 * @renders `<div>`
 */
export function InputGroup({ className, ...props }: InputGroupProps): ReactElement {
  return (
    <div
      data-slot="input-group"
      className={cn(
        'group/input-group relative flex w-full min-w-0 items-center rounded-lg border border-input bg-card font-body text-body font-normal text-card-foreground',
        'has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:flex-col has-[>textarea]:items-end',
        // The rings of the base layer, drawn around the group while its control has them.
        'has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-2 has-[[data-slot=input-group-control]:focus-visible]:outline-ring',
        'in-data-[ground=night]:has-[[data-slot=input-group-control]:focus-visible]:outline-transparent in-data-[ground=night]:has-[[data-slot=input-group-control]:focus-visible]:[box-shadow:var(--focus-ring-night)]',
        'has-[[data-slot=input-group-control][aria-invalid=true]]:[box-shadow:inset_0_0_0_2px_var(--destructive)]',
        'in-data-[ground=night]:has-[[data-slot=input-group-control][aria-invalid=true]:focus-visible]:[box-shadow:var(--focus-ring-night),inset_0_0_0_2px_var(--destructive)]',
        className,
      )}
      {...props}
    />
  )
}

/** `inline` is on the line of the text, `block` is a row above or below it. */
export type InputGroupAlign = 'inline-start' | 'inline-end' | 'block-start' | 'block-end'

/** Every prop of `<div>`, and this one. */
export type InputGroupAddonProps = ComponentProps<'div'> & {
  /**
   * Where it stands. `inline-start` is before the text and `inline-end` after it. `block-start` is a
   * row above the text and `block-end` a row below it.
   * @default 'inline-start'
   */
  align?: InputGroupAlign | undefined
}

const aligns: Record<InputGroupAlign, string> = {
  'inline-start': 'order-first pl-3 has-[>button]:pl-1',
  'inline-end': 'order-last pr-3 has-[>button]:pr-1',
  'block-start': 'order-first w-full justify-start px-3 pt-2 has-[>button]:px-2 has-[>button]:[&>span:first-child]:ml-1',
  'block-end': 'order-last w-full justify-start px-3 pb-2 has-[>button]:px-2 has-[>button]:[&>span:first-child]:ml-1',
}

/**
 * Holds what stands beside the text: an icon, words or buttons. Put it after the control in the code.
 * @renders `<div>`
 */
export function InputGroupAddon({ className, align = 'inline-start', onClick, ...props }: InputGroupAddonProps): ReactElement {
  function focusControl(event: MouseEvent<HTMLDivElement>): void {
    onClick?.(event)
    if (event.defaultPrevented || !(event.target instanceof Element)) return
    // A control in the addon keeps its own click.
    if (event.target.closest('button, a, input, select, textarea, [tabindex]')) return
    event.currentTarget.closest('[data-slot="input-group"]')?.querySelector<HTMLElement>(CONTROL)?.focus()
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the click is a shortcut for the mouse to a control that Tab reaches.
    <div
      role="presentation"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        'flex shrink-0 cursor-text items-center justify-center gap-2 py-1 font-body text-label font-normal text-card-foreground select-none [&>svg]:shrink-0 [&>svg:not([class*=size-])]:size-4',
        aligns[align],
        className,
      )}
      onClick={focusControl}
      {...props}
    />
  )
}

/** `xs` and `sm` have words. `icon-xs` and `icon-sm` have only an icon. */
export type InputGroupButtonSize = 'xs' | 'sm' | 'icon-xs' | 'icon-sm'

/** A button with only an icon needs one of these. */
type Named =
  | {
      /** What the button does, in words. */
      'aria-label': string
      'aria-labelledby'?: undefined
    }
  | {
      /** The id of the element that names the button. */
      'aria-labelledby': string
      'aria-label'?: undefined
    }

/** Every prop of `Button`, and these. */
export type InputGroupButtonProps = {
  /**
   * `xs` and `sm` have words, and `sm` is the larger one. `icon-xs` and `icon-sm` have only an icon,
   * and need an `aria-label`.
   * @default 'xs'
   */
  size?: InputGroupButtonSize | undefined
  /**
   * How much the button stands out, as in `Button`.
   * @default 'ghost'
   */
  variant?: ButtonVariant | undefined
} & Omit<ButtonProps, 'aria-label' | 'aria-labelledby'> &
  (
    | {
        /** A button with words. */
        size?: 'xs' | 'sm' | undefined
        /** The name for screen readers. Required for `icon-xs` and `icon-sm`, unless `aria-labelledby` names the button. */
        'aria-label'?: string | undefined
        /** The id of the element that names the button, instead of `aria-label`. */
        'aria-labelledby'?: string | undefined
      }
    | ({
        /** A button with only an icon. */
        size: 'icon-xs' | 'icon-sm'
      } & Named)
  )

const sizes: Record<InputGroupButtonSize, string> = {
  xs: 'gap-1 rounded-md px-2 py-0.5',
  sm: 'rounded-md px-3 py-1.5',
  'icon-xs': 'size-6 rounded-md p-0 pointer-coarse:size-11',
  'icon-sm': 'size-8 rounded-md p-0 pointer-coarse:size-11',
}

/**
 * A small button inside the field. It does not send the form, unless its `type` is `submit`.
 * @renders `<button>`
 */
export function InputGroupButton({ className, variant = 'ghost', size = 'xs', ...props }: InputGroupButtonProps): ReactElement {
  return <Button data-slot="input-group-button" data-size={size} variant={variant} className={withClassName(sizes[size], className)} {...props} />
}

/** Every prop of `<span>`. */
export type InputGroupTextProps = ComponentProps<'span'>

/**
 * Words beside the text: a unit, a domain, how many characters are left.
 * @renders `<span>`
 */
export function InputGroupText({ className, ...props }: InputGroupTextProps): ReactElement {
  return (
    <span
      data-slot="input-group-text"
      className={cn('flex items-center gap-2 font-body text-label font-normal [&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4', className)}
      {...props}
    />
  )
}

// The group has the edge, the fill and the rings.
const control = 'flex-1 rounded-none border-0 bg-transparent shadow-none outline-none focus-visible:shadow-none'

/** The props of `Input`. */
export type InputGroupInputProps = InputProps

/**
 * The text on one line. A `FieldLabel` names it, or an `aria-label`.
 * @renders `<input>`
 */
export function InputGroupInput({ className, ...props }: InputGroupInputProps): ReactElement {
  return <Input data-slot="input-group-control" className={withClassName(control, className)} {...props} />
}

/** The props of `Textarea`. */
export type InputGroupTextareaProps = TextareaProps

/**
 * The text on several lines. It grows with its words. A `FieldLabel` names it, or an `aria-label`.
 * @renders `<textarea>`
 */
export function InputGroupTextarea({ className, ...props }: InputGroupTextareaProps): ReactElement {
  return <Textarea data-slot="input-group-control" className={withClassName(`${control} resize-none`, className)} {...props} />
}
