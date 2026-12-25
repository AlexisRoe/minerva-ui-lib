import { Field as FieldPrimitive } from '@base-ui/react/field'
import { CircleAlert } from 'lucide-react'
import { type ComponentProps, createContext, type ReactElement, use } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, withClassName } from '../lib/cn.ts'
import { fieldNameClass } from '../lib/label.ts'

/*
 * Built on Base UI's Field rather than shadcn's plain <div> version, so the label, description and
 * error are linked to the control by id and aria-describedby without the app doing anything
 * (spec 6.2, principle 3). State shows as data attributes: data-invalid, data-disabled, data-touched.
 */

/** Whether the app marked the field invalid, so `FieldError` shows without its own `match`. */
const InvalidContext = createContext(false)

/** Every prop of `<div>`, and these. */
export type FieldProps = ComponentProps<typeof FieldPrimitive.Root> & {
  /** Marks the field as wrong, for errors from the server or a form library. Shows `FieldError`. */
  invalid?: boolean | undefined
  /** Checks the value in the field. Return an error message, or `null` when the value is right. */
  validate?: ComponentProps<typeof FieldPrimitive.Root>['validate']
  /**
   * When `validate` runs: when the form is sent, when focus leaves the field, or on every change.
   * @default 'onSubmit'
   */
  validationMode?: 'onSubmit' | 'onBlur' | 'onChange' | undefined
  /**
   * Switches the control off. Write the reason in a `FieldDescription`.
   * @default false
   */
  disabled?: boolean | undefined
  /** Names the value when the form is sent. */
  name?: string | undefined
}

/**
 * One form field: a label, a control such as `Input`, and an optional description and error. Links
 * them, so screen readers read them together.
 * @renders `<div>`
 */
export function Field({ className, ...props }: FieldProps): ReactElement {
  return (
    <InvalidContext value={props.invalid === true}>
      <FieldPrimitive.Root data-slot="field" className={withClassName('flex flex-col gap-2', className)} {...props} />
    </InvalidContext>
  )
}

/** Every prop of `<div>`. */
export type FieldItemProps = ComponentProps<typeof FieldPrimitive.Item>

/**
 * One option of a group, such as a `RadioGroupItem` with its own `FieldLabel`.
 * @renders `<div>`
 */
export function FieldItem({ className, ...props }: FieldItemProps): ReactElement {
  return <FieldPrimitive.Item data-slot="field-item" className={withClassName('flex flex-col gap-2', className)} {...props} />
}

/** Every prop of `<label>`, and `render`. */
export type FieldLabelProps = ComponentProps<typeof FieldPrimitive.Label>

/**
 * The field's visible name. Required.
 * @renders `<label>`
 */
export function FieldLabel({ className, ...props }: FieldLabelProps): ReactElement {
  return <FieldPrimitive.Label data-slot="field-label" className={withClassName(cn(fieldNameClass, 'w-fit text-foreground'), className)} {...props} />
}

/** Every prop of `<p>`, and `render`. */
export type FieldDescriptionProps = ComponentProps<typeof FieldPrimitive.Description>

/**
 * A hint that helps people fill in the field. Linked to the control with `aria-describedby`.
 * @renders `<p>`
 */
export function FieldDescription({ className, ...props }: FieldDescriptionProps): ReactElement {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={withClassName('font-body text-label font-normal text-muted-foreground', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and this one. */
export type FieldErrorProps = ComponentProps<typeof FieldPrimitive.Error> & {
  /**
   * Shows the message only for one kind of error, named as in the browser's `ValidityState`, such as `"valueMissing"`. `true` always shows it.
   */
  match?: ComponentProps<typeof FieldPrimitive.Error>['match']
}

/**
 * Says what to change, such as "Enter an email address". Shown while the field is invalid. Starts
 * with an icon and "Check this:".
 * @renders `<div>`
 */
export function FieldError({ className, children, match, ...props }: FieldErrorProps): ReactElement {
  const { t } = useTranslation('ui')
  const invalid = use(InvalidContext)
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      match={match ?? (invalid || undefined)}
      className={withClassName('flex items-start gap-2 font-body text-label font-normal text-destructive', className)}
      {...props}
    >
      <CircleAlert aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="mt-0.5 size-4 shrink-0" />
      <span>
        {t('field.errorPrefix')} {children}
      </span>
    </FieldPrimitive.Error>
  )
}
