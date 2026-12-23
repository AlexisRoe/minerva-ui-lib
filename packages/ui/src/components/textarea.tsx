import { Field as FieldPrimitive } from '@base-ui/react/field'
import type { ComponentProps, ReactElement } from 'react'
import { type StatefulClassName, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Textarea (shadcn 4.24.1). It renders through Base UI's
 * Field.Control rather than a plain <textarea>, so inside a Field the label, description and error
 * are linked to it, as with Input. The look is Input's (DESIGN.md, Text Field). It grows with its
 * text where the browser supports field-sizing.
 */
const textareaClasses = [
  'field-sizing-content min-h-16 w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2',
  'font-body text-body font-light text-card-foreground placeholder:text-muted-foreground',
  'data-disabled:opacity-50',
].join(' ')

type ControlProps = ComponentProps<typeof FieldPrimitive.Control>

export type TextareaProps = Omit<ComponentProps<'textarea'>, 'className'> & {
  className?: StatefulClassName<FieldPrimitive.Control.State>
  /** Called with the new text on every change. */
  onValueChange?: ControlProps['onValueChange']
}

/** A text input with several lines. Place it inside a Field, so it gets a label and error message. */
export function Textarea({ className, ...props }: TextareaProps): ReactElement {
  return (
    <FieldPrimitive.Control
      data-slot="textarea"
      render={<textarea />}
      className={withClassName(textareaClasses, className)}
      // Base UI types the control as an <input>. The props go to the <textarea> above unchanged.
      {...(props as unknown as ControlProps)}
    />
  )
}
