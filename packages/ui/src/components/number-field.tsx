import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * shadcn has no number field, so this is built on Base UI's NumberField directly, with Input's
 * look. The buttons lie on top of the input, so the focus and invalid rings from the base layer go
 * around the whole field. Base UI's English names for the buttons and the input's role are replaced
 * from the `ui` namespace.
 */

export type NumberFieldProps = ComponentProps<typeof NumberFieldPrimitive.Root>

/** A number with steps. `min`, `max` and `step` set the limits, `format` how it reads. */
export function NumberField({ className, ...props }: NumberFieldProps): ReactElement {
  return <NumberFieldPrimitive.Root data-slot="number-field" className={withClassName('w-full', className)} {...props} />
}

export type NumberFieldGroupProps = ComponentProps<typeof NumberFieldPrimitive.Group>

/** Holds the input and its two buttons. */
export function NumberFieldGroup({ className, ...props }: NumberFieldGroupProps): ReactElement {
  return <NumberFieldPrimitive.Group data-slot="number-field-group" className={withClassName('relative w-full', className)} {...props} />
}

export type NumberFieldInputProps = ComponentProps<typeof NumberFieldPrimitive.Input>

/** The text input. People can type a number as well as step to it. */
export function NumberFieldInput({ className, ...props }: NumberFieldInputProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <NumberFieldPrimitive.Input
      data-slot="number-field-input"
      aria-roledescription={t('numberField.role')}
      className={withClassName(
        cn(
          'w-full min-w-0 rounded-lg border border-input bg-card px-11 py-1.25 text-center tabular-nums pointer-coarse:px-12',
          'font-body text-body font-light text-card-foreground placeholder:text-muted-foreground',
          'min-h-6 pointer-coarse:min-h-11 data-disabled:opacity-50',
        ),
        className,
      )}
      {...props}
    />
  )
}

const step = [
  'absolute top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-accent pointer-coarse:size-11',
  'data-disabled:pointer-events-none data-disabled:opacity-50',
].join(' ')

export type NumberFieldDecrementProps = ComponentProps<typeof NumberFieldPrimitive.Decrement>

/** One step down. */
export function NumberFieldDecrement({ className, ...props }: NumberFieldDecrementProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-field-decrement"
      aria-label={t('numberField.decrease')}
      className={withClassName(cn(step, 'left-1'), className)}
      {...props}
    >
      <Minus aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
    </NumberFieldPrimitive.Decrement>
  )
}

export type NumberFieldIncrementProps = ComponentProps<typeof NumberFieldPrimitive.Increment>

/** One step up. */
export function NumberFieldIncrement({ className, ...props }: NumberFieldIncrementProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-field-increment"
      aria-label={t('numberField.increase')}
      className={withClassName(cn(step, 'right-1'), className)}
      {...props}
    >
      <Plus aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="size-4" />
    </NumberFieldPrimitive.Increment>
  )
}
