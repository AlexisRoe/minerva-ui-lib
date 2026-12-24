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

/** Every prop of `<div>`, and these. */
export type NumberFieldProps = ComponentProps<typeof NumberFieldPrimitive.Root> & {
  /** The number, when your app decides. `null` when the field is empty. Needs `onValueChange`. */
  value?: number | null | undefined
  /** Called with the new number, or `null` when the field is empty. */
  onValueChange?: ComponentProps<typeof NumberFieldPrimitive.Root>['onValueChange']
  /** The number at first, when the field keeps track itself. */
  defaultValue?: number | undefined
  /** The lowest number. A lower one is changed to it when focus leaves. */
  min?: number | undefined
  /** The highest number. A higher one is changed to it when focus leaves. */
  max?: number | undefined
  /**
   * How far the buttons and the arrow keys go. `any` turns off the check of the steps when the form is sent.
   * @default 1
   */
  step?: number | 'any' | undefined
  /**
   * How far the arrow keys go with Shift.
   * @default 10
   */
  largeStep?: number | undefined
  /**
   * How far the arrow keys go with Alt.
   * @default 0.1
   */
  smallStep?: number | undefined
  /** How the number reads, such as a unit or a percentage. The options of `Intl.NumberFormat`. */
  format?: Intl.NumberFormatOptions | undefined
  /** The language the number is written in. Left out, it is the browser's. */
  locale?: Intl.LocalesArgument | undefined
  /** Names the number when the form is sent. Inside a `Field`, set it there. */
  name?: string | undefined
  /**
   * The form cannot be sent without a number.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches the field off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * An exact number that people type or step to, such as the days an email stays in quarantine.
 * @renders `<div>`
 */
export function NumberField({ className, ...props }: NumberFieldProps): ReactElement {
  return <NumberFieldPrimitive.Root data-slot="number-field" className={withClassName('w-full', className)} {...props} />
}

/** Every prop of `<div>`, and `render`. */
export type NumberFieldGroupProps = ComponentProps<typeof NumberFieldPrimitive.Group>

/**
 * Holds the input and the buttons.
 * @renders `<div>`
 */
export function NumberFieldGroup({ className, ...props }: NumberFieldGroupProps): ReactElement {
  return <NumberFieldPrimitive.Group data-slot="number-field-group" className={withClassName('relative w-full', className)} {...props} />
}

/** Every prop of `<input>`, and `render`. */
export type NumberFieldInputProps = ComponentProps<typeof NumberFieldPrimitive.Input>

/**
 * The text input. People can type a number as well as step to it.
 * @renders `<input>`
 */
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

/** Every prop of `<button>`, and `render`. */
export type NumberFieldDecrementProps = ComponentProps<typeof NumberFieldPrimitive.Decrement>

/**
 * One step down. Disabled at the lowest number.
 * @renders `<button>`
 */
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

/** Every prop of `<button>`, and `render`. */
export type NumberFieldIncrementProps = ComponentProps<typeof NumberFieldPrimitive.Increment>

/**
 * One step up. Disabled at the highest number.
 * @renders `<button>`
 */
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
