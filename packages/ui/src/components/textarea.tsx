import { Field as FieldPrimitive } from '@base-ui/react/field'
import type { ComponentProps, ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Textarea (shadcn 4.24.1). It renders through Base UI's
 * Field.Control rather than a plain <textarea>, so inside a Field the label, description and error
 * are linked to it, as with Input. The look is Input's. It grows with its
 * text where the browser supports field-sizing.
 */
const textareaClasses = [
  'field-sizing-content min-h-16 w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2',
  'font-body text-body font-normal text-card-foreground placeholder:text-muted-foreground',
  'data-disabled:opacity-50',
  // While it is empty there is no letter to follow, so it follows the page, as Input does.
  'placeholder-shown:[direction:inherit] placeholder-shown:[unicode-bidi:normal]',
].join(' ')

/** The props of Base UI's control, which renders the text area. */
type ControlProps = ComponentProps<typeof FieldPrimitive.Control>

/** Every prop of `<textarea>`, and these. */
export type TextareaProps = Omit<ComponentProps<'textarea'>, 'className'> & {
  /** Layout only, such as `max-h-60`. A function gets the state of the field. */
  className?: ControlProps['className']
  /** Called with the new text on every change. */
  onValueChange?: ControlProps['onValueChange']
}

/**
 * Text with several lines, such as a note for the reporter. Place it inside a `Field`, so it gets a label and an error message.
 * @renders `<textarea>`
 */
export function Textarea({ className, placeholder = ' ', ...props }: TextareaProps): ReactElement {
  return (
    <FieldPrimitive.Control
      data-slot="textarea"
      // Each text decides by its own first letter: a note in Arabic in an English app, and the other way round.
      dir="auto"
      // The space makes `:placeholder-shown` work without a placeholder.
      placeholder={placeholder}
      render={<textarea />}
      className={withClassName(textareaClasses, className)}
      // Base UI types the control as an <input>. The props go to the <textarea> above unchanged.
      {...(props as unknown as ControlProps)}
    />
  )
}
