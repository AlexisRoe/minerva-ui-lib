import { type ComponentProps, type ReactElement, type Ref, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { CalendarPopup, checkText, TextField, type TextFieldPassed, useAfterPress, useDateWords, useFormReset, useTexts, useToday } from '../lib/date-field.tsx'
import { type DayLimits, type DayProblem, formatDay, longDay, validDay } from '../lib/dates.ts'
import { localeOf } from '../lib/locale.ts'
import { Calendar } from './calendar.tsx'

/*
 * Adapted from shadcn's base-nova Date Picker, the variant with an input (shadcn 4.24.1). There it is
 * a recipe that each app copies; here it is a component. Changes from shadcn:
 * - The value is a `YYYY-MM-DD` string, never a `Date`.
 * - People type in the order of their language, and a wrong entry is explained and left as it is.
 *   shadcn hands the text to `new Date()`, which turns 31 February into 3 March.
 * - On a phone the calendar is a Drawer.
 * - No typed sentences such as "in two days": they need another package.
 */

/** What is wrong with a typed date. `format`: not a date in this language. `year`: fewer than four digits. `impossible`: a day that does not exist, such as 31 February. `early`, `late`, `blocked`: not allowed here. */
export type DateProblem = DayProblem

/** What `onValueChange` tells besides the date. */
export interface DateChangeDetails {
  /** Why there is no date although something is typed. `null` when the date is right, and when the field is empty. Don't send the form while there is a problem. */
  problem: DateProblem | null
}

/** Every prop of `<div>` for the box, and these. A name, `id` and descriptions go to the input. */
export type DatePickerProps = Omit<
  ComponentProps<'div'>,
  'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'onChange' | 'ref' | keyof TextFieldPassed
> &
  TextFieldPassed & {
    /** The date, when your app decides, as `2026-10-01`. `null` when there is none. Needs `onValueChange`. */
    value?: string | null | undefined
    /** The date at first, when the field keeps track itself. */
    defaultValue?: string | null | undefined
    /**
     * Called with the date on every change, or `null` while there is none. `details.problem` says whether the field is empty or wrong.
     */
    onValueChange?: ((value: string | null, details: DateChangeDetails) => void) | undefined
    /** The earliest date, as `2026-10-01`. Holds for typing as well. */
    min?: string | undefined
    /** The latest date, as `2026-10-31`. Holds for typing as well. */
    max?: string | undefined
    /** Dates between them that cannot be chosen: a list, or a function that says `true` for such a date. */
    blocked?: DayLimits['blocked']
    /** Names the date when the form is sent, as `2026-10-01`. Inside a `Field`, set it there. */
    name?: string | undefined
    /**
     * The form cannot be sent without a date.
     * @default false
     */
    required?: boolean | undefined
    /**
     * Switches the field off. Write the reason beside it. Inside a `Field`, set it there.
     * @default false
     */
    disabled?: boolean | undefined
    /**
     * The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device.
     * @default today on the device
     */
    today?: string | undefined
    /** A ref to the input, to move the focus there. */
    ref?: Ref<HTMLInputElement> | undefined
  }

/**
 * One date, typed or chosen in a calendar. Place it inside a `Field`, so it gets a label.
 * @renders `<div>` with an `<input>` and a button
 */
export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  blocked,
  name,
  disabled,
  today: todayProp,
  className,
  ref,
  id,
  required,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...props
}: DatePickerProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  const words = useDateWords()
  const today = useToday(todayProp)
  const [kept, setKept] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [showing, setShowing] = useState(false)
  const afterPress = useAfterPress()
  const value = validDay(valueProp === undefined ? kept : valueProp, 'DatePicker')
  const [text, setText, forget] = useTexts(value, (day) => (day === null ? '' : formatDay(day, language)))
  const limits = { min, max, blocked }
  // What the app sets counts, also outside the limits. They are for what people choose.
  const problem = value === null ? checkText(text, language, limits).problem : null

  function change(next: string | null, details: DateChangeDetails): void {
    setShowing(false)
    setKept(next)
    onValueChange?.(next, details)
  }
  const box = useFormReset(() => {
    forget()
    setShowing(false)
    setKept(defaultValue)
  })

  return (
    <div ref={box} data-slot="date-picker" className={cn('w-full', className)} {...props}>
      <TextField
        ref={ref}
        passed={{ id, required, 'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy }}
        name={name}
        sends={value}
        text={text}
        onText={(typed) => {
          const { day, problem: found } = checkText(typed, language, limits)
          setText(typed, day)
          change(day, { problem: found })
        }}
        onLeave={() => {
          afterPress(() => setShowing(true))
          // The same date, written in full.
          if (value !== null) forget()
        }}
        message={problem === null ? undefined : words.explain(text, problem, limits, today)}
        showing={showing}
        placeholder={words.placeholder}
        disabled={disabled}
        after={(field) => (
          <CalendarPopup
            {...field}
            label={value === null ? t('datePicker.open') : t('datePicker.change', { date: longDay(value, language) })}
            title={t('datePicker.open')}
            open={open}
            onOpenChange={setOpen}
          >
            {(calendar) => (
              <Calendar
                {...limits}
                className={calendar}
                today={today}
                value={value}
                onValueChange={(day) => {
                  forget()
                  change(day, { problem: null })
                  setOpen(false)
                }}
              />
            )}
          </CalendarPopup>
        )}
      />
    </div>
  )
}
