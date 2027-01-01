import { Input as InputPrimitive } from '@base-ui/react/input'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'
import { isComposing } from '../lib/composing.ts'

/*
 * Adapted from shadcn's base-nova Input (shadcn 4.24.1). It takes
 * the button's measurements: 36px high, 12px at the sides and square, so both line up in a row. 16px
 * text keeps mobile browsers from zooming. The invalid ring comes from the base layer in styles.css.
 */
const inputClasses = [
  'w-full min-w-0 rounded-lg border border-input bg-card px-3 py-1.25',
  'font-body text-body font-normal text-card-foreground placeholder:text-muted-foreground',
  'min-h-6 pointer-coarse:min-h-11',
  'data-disabled:opacity-50',
].join(' ')

/** Addresses and phone numbers read from left to right in every language. */
const leftToRight: ReadonlySet<string> = new Set(['email', 'url', 'tel'])

/** Every prop of `<input>`, and these. */
export type InputProps = ComponentProps<typeof InputPrimitive> & {
  /** Layout only, such as `max-w-xs`. A function gets the state of the field. */
  className?: ComponentProps<typeof InputPrimitive>['className']
}

/**
 * A single line of text, such as an email address or a name. Place it inside a `Field`, so it gets a label and an error message.
 * @renders `<input>`
 */
export function Input({ className, onKeyDown, ...props }: InputProps): ReactElement {
  return (
    <InputPrimitive
      data-slot="input"
      dir={leftToRight.has(props.type ?? '') ? 'ltr' : undefined}
      className={withClassName(inputClasses, className)}
      {...props}
      onKeyDown={(event) => {
        // Base UI would check the field for an Enter that only chooses Chinese characters.
        if (isComposing(event)) event.preventBaseUIHandler()
        onKeyDown?.(event)
      }}
    />
  )
}
