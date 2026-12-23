import { Field as FieldPrimitive } from '@base-ui/react/field'
import { CircleAlert } from 'lucide-react'
import { type ComponentProps, createContext, type ReactElement, use } from 'react'
import { useTranslation } from 'react-i18next'
import { withClassName } from '../lib/cn.ts'

/*
 * Built on Base UI's Field rather than shadcn's plain <div> version, so the label, description and
 * error are linked to the control by id and aria-describedby without the app doing anything
 * (spec 6.2, principle 3). State shows as data attributes: data-invalid, data-disabled, data-touched.
 */

/** Whether the app marked the field invalid, so FieldError shows without its own `match`. */
const InvalidContext = createContext(false)

export type FieldProps = ComponentProps<typeof FieldPrimitive.Root>

/**
 * One form field: a label, a control such as Input, and optional description and error. Set
 * `invalid` for errors from the server or a form library, or `validate` for checks in the field.
 * When disabled, only the control dims: the label and the written reason stay readable.
 */
export function Field({ className, ...props }: FieldProps): ReactElement {
  return (
    <InvalidContext value={props.invalid === true}>
      <FieldPrimitive.Root data-slot="field" className={withClassName('flex flex-col gap-2', className)} {...props} />
    </InvalidContext>
  )
}

export type FieldItemProps = ComponentProps<typeof FieldPrimitive.Item>

/** One option of a group inside the field, such as a radio button with its own FieldLabel. */
export function FieldItem({ className, ...props }: FieldItemProps): ReactElement {
  return <FieldPrimitive.Item data-slot="field-item" className={withClassName('flex flex-col gap-2', className)} {...props} />
}

export type FieldLabelProps = ComponentProps<typeof FieldPrimitive.Label>

/** The field's visible name. Every field needs one. */
export function FieldLabel({ className, ...props }: FieldLabelProps): ReactElement {
  return (
    <FieldPrimitive.Label data-slot="field-label" className={withClassName('w-fit font-body text-label font-light text-foreground', className)} {...props} />
  )
}

export type FieldDescriptionProps = ComponentProps<typeof FieldPrimitive.Description>

/** A hint that helps people fill in the field. Linked to the control by aria-describedby. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps): ReactElement {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={withClassName('font-body text-label font-light text-muted-foreground', className)}
      {...props}
    />
  )
}

export type FieldErrorProps = ComponentProps<typeof FieldPrimitive.Error>

/**
 * The error message, shown while the field is invalid. In the error colour (ADR 0023), and it
 * starts with "Check this:" and an icon, so the state never depends on colour alone (spec 5.3).
 * Say what to change: "Enter an email address".
 */
export function FieldError({ className, children, match, ...props }: FieldErrorProps): ReactElement {
  const { t } = useTranslation('ui')
  const invalid = use(InvalidContext)
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      match={match ?? (invalid || undefined)}
      className={withClassName('flex items-start gap-2 font-body text-label font-light text-destructive', className)}
      {...props}
    >
      <CircleAlert aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="mt-0.5 size-4 shrink-0" />
      <span>
        {t('field.errorPrefix')} {children}
      </span>
    </FieldPrimitive.Error>
  )
}
