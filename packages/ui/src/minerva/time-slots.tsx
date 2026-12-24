import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { withClassName } from '../lib/cn.ts'

/*
 * Exactly one time out of a few. shadcn has no such component; it would be a ToggleGroup. A radio
 * group says what this is: one choice that cannot be taken back to none, with a value in a form. It
 * looks like the outline Toggle.
 *
 * A full time is crossed out and named "full", so it does not depend on the paler ink (spec 6.1, rule 6).
 */
const slotClasses = [
  'inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-card px-2.5 py-2 whitespace-nowrap select-none',
  'font-body text-label font-light text-card-foreground ring-1 ring-input ring-inset transition-colors duration-120 pointer-coarse:min-h-11 pointer-coarse:min-w-11',
  'not-data-checked:hover:bg-accent data-checked:bg-foreground data-checked:text-background data-checked:ring-foreground',
  'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
  'data-disabled:pointer-events-none data-disabled:line-through data-disabled:opacity-50',
].join(' ')

export interface TimeSlot {
  /** What the form and `onValueChange` get, such as `2026-10-22T10:00`. */
  value: string
  /** The time as people read it, in their language: "10:00am". */
  label: string
  /** Full, or no longer free. */
  disabled?: boolean | undefined
}

export type TimeSlotsProps = Omit<RadioGroupPrimitive.Props<string>, 'children' | 'dangerouslySetInnerHTML' | 'aria-label' | 'aria-labelledby'> & {
  /** In order. */
  slots: readonly TimeSlot[]
} & (
    | {
        /** What the times are for: "Thursday, October 22". */
        'aria-label': string
        'aria-labelledby'?: undefined
      }
    | {
        /** The id of the element that names the times, such as the day above them. */
        'aria-labelledby': string
        'aria-label'?: undefined
      }
  )

/** Picks exactly one time. The arrow keys move between the free ones. */
export function TimeSlots({ slots, className, ...props }: TimeSlotsProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <RadioGroupPrimitive data-slot="time-slots" className={withClassName('flex flex-wrap gap-2 shadow-none', className)} {...props}>
      {slots.map(({ value, label, disabled }) => (
        <RadioPrimitive.Root key={value} value={value} disabled={disabled} data-slot="time-slot" className={slotClasses}>
          {label}
          {disabled && <span className="sr-only"> {t('timeSlots.full')}</span>}
        </RadioPrimitive.Root>
      ))}
    </RadioGroupPrimitive>
  )
}
