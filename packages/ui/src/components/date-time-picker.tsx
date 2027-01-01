import { type ComponentProps, type FocusEvent, type ReactElement, type Ref, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { CalendarPopup, checkText, Problem, TextField, useAfterPress, useDateWords, useFormReset, useTexts, useToday } from '../lib/date-field.tsx'
import { type DayLimits, type DayProblem, formatDay, longDay } from '../lib/dates.ts'
import { commaOf, localeOf } from '../lib/locale.ts'
import { formatTime, readTime, readZoned, type TimeProblem, wallClock, zoneDistance, zonedTimes, zoneName } from '../lib/zoned.ts'
import { Calendar } from './calendar.tsx'
import { Field, FieldLabel } from './field.tsx'
import { ToggleGroup, ToggleGroupItem } from './toggle-group.tsx'

/*
 * Adapted from shadcn's base-nova Date Picker, the variant with a time (shadcn 4.24.1). Changes from
 * shadcn, besides those of DatePicker:
 * - The value names its time zone and its distance to UTC, and so does the screen. shadcn's `Date`
 *   silently takes the zone of the device.
 * - The time is a text in the way of the language. The browser's own field follows the language of
 *   the browser, not of the page.
 * - An hour that does not exist is explained, and one that exists twice is asked for.
 */

/** What is wrong: a `DateProblem` of the date, `time` for a text that is no time, `halfDay` without AM or PM, `noDay` or `noTime` when one half is missing, `skipped` for an hour that does not exist because the clocks go forward, `repeated` for one that comes twice until people choose which. */
export type DateTimeProblem = DayProblem | TimeProblem | 'noDay' | 'noTime' | 'skipped' | 'repeated'

/** What `onValueChange` tells besides the value. */
export interface DateTimeChangeDetails {
  /** Why there is no value although something is typed. `null` when the value is right, and when both fields are empty. Don't send the form while there is a problem. */
  problem: DateTimeProblem | null
}

/** Every prop of `<div>`, except `children`, and these. A name is required. */
export type DateTimePickerProps = Omit<
  ComponentProps<'div'>,
  'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'onChange' | 'ref' | 'aria-label' | 'aria-labelledby'
> & {
  /** The time zone that the date and the time are meant in, as `Europe/Berlin`. It is shown below the fields. */
  timeZone: string
  /**
   * The date with its time, when your app decides, as `2026-10-25T02:30:00+01:00[Europe/Berlin]`. `null` when there is none. A moment
   * in another zone is shown in `timeZone`. Needs `onValueChange`.
   */
  value?: string | null | undefined
  /** The date with its time at first, when the fields keep track themselves. */
  defaultValue?: string | null | undefined
  /** Called with the value on every change, or `null` while it is not complete. `details.problem` says why. */
  onValueChange?: ((value: string | null, details: DateTimeChangeDetails) => void) | undefined
  /** The earliest day in that zone, as `2026-10-01`. Holds for typing as well. */
  min?: string | undefined
  /** The latest day in that zone, as `2026-10-31`. Holds for typing as well. */
  max?: string | undefined
  /** Days between them that cannot be chosen: a list, or a function that says `true` for such a day. */
  blocked?: DayLimits['blocked']
  /** What your app or the server found wrong, such as "Choose a time in the future." Shown below the fields and read with both. */
  error?: string | undefined
  /** Names the value when the form is sent. */
  name?: string | undefined
  /**
   * The form cannot be sent without a date and a time.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches both fields off. Write the reason beside them.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * The day that is marked as today, as `2026-10-01`.
   * @default today in `timeZone`
   */
  today?: string | undefined
  /** A ref to the input for the date, to move the focus there. */
  ref?: Ref<HTMLInputElement> | undefined
} & (
    | {
        /** What the date is for: "Send the report". Required, unless `aria-labelledby` is set. */
        'aria-label': string
        'aria-labelledby'?: undefined
      }
    | {
        /** The id of the heading that names it, instead of `aria-label`. */
        'aria-labelledby': string
        'aria-label'?: undefined
      }
  )

interface Texts {
  day: string
  time: string
  /** Which of two equal times is meant. */
  choice: string | null
}

/** The moment an app passed, or `undefined`. A mistake in the app is reported while it is developed. */
function validMoment(value: string | null): number | undefined {
  if (value === null || value === '') return undefined
  const moment = readZoned(value)
  if (moment === undefined && process.env.NODE_ENV !== 'production')
    console.error(`DateTimePicker: "${value}" is not a date with a time and a zone. Write it as "2026-10-25T02:30:00+01:00[Europe/Berlin]".`)
  return moment
}

/**
 * A date and a time in a time zone that everybody can see. It has its own labels, so it stands outside a `Field`.
 * @renders `<div role="group">` with two fields
 */
export function DateTimePicker({
  timeZone,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  blocked,
  error,
  name,
  required,
  disabled,
  today: todayProp,
  className,
  onBlur,
  ref,
  ...props
}: DateTimePickerProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  const words = useDateWords()
  const today = useToday(todayProp, timeZone)
  const [errorId, zoneId, twiceId] = [useId(), useId(), useId()]
  const [kept, setKept] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [showing, setShowing] = useState({ day: false, time: false, group: false })

  const afterPress = useAfterPress()
  const given = valueProp === undefined ? kept : valueProp
  const moment = validMoment(given)
  const value = moment === undefined ? null : given
  const [texts, setTexts, forget] = useTexts<string | null, Texts>(value, () => {
    if (moment === undefined) return { day: '', time: '', choice: null }
    const { day, time } = wallClock(timeZone, moment)
    const choice = zonedTimes(day, time, timeZone).find((option) => Math.abs((readZoned(option) ?? 0) - moment) < 60_000) ?? null
    return { day: formatDay(day, language), time: formatTime(time, language), choice }
  })
  const limits = { min, max, blocked }

  /** What the two texts stand for. */
  function read({ day: dayText, time: timeText, choice }: Texts) {
    const { day, problem: dayProblem } = checkText(dayText, language, limits)
    const typed = timeText.trim() === '' ? { time: null } : readTime(timeText, language)
    const time = 'time' in typed ? typed.time : null
    const options = day !== null && time !== null ? zonedTimes(day, time, timeZone) : []
    const result = options.length === 2 ? (options.find((option) => option === choice) ?? null) : (options[0] ?? null)
    const [noDay, noTime] = [dayText.trim() === '', timeText.trim() === '']
    const wrongDay: DateTimeProblem | null = dayProblem ?? (noDay && !noTime ? 'noDay' : null)
    let wrongTime: DateTimeProblem | null = 'problem' in typed ? typed.problem : noTime && !noDay ? 'noTime' : null
    if (day !== null && time !== null && options.length === 0) wrongTime = 'skipped'
    if (options.length === 2 && result === null) wrongTime = 'repeated'
    return { day, time, options, result, wrongDay, wrongTime }
  }
  const { day, time, options, wrongDay, wrongTime } = read(texts)

  function change(next: string | null, problem: DateTimeProblem | null): void {
    setKept(next)
    onValueChange?.(next, { problem })
  }
  function update(next: Texts): void {
    const { result, wrongDay: dayProblem, wrongTime: timeProblem } = read(next)
    setTexts(next, result)
    change(result, dayProblem ?? timeProblem)
  }
  const box = useFormReset(() => {
    forget()
    setShowing({ day: false, time: false, group: false })
    setKept(defaultValue)
  })

  const shownTime = time === null ? texts.time : formatTime(time, language)
  const dayMessage =
    value !== null || wrongDay === null
      ? undefined
      : wrongDay === 'noDay'
        ? t('dateTimePicker.problems.noDay')
        : words.explain(texts.day, wrongDay as DayProblem, limits, today)
  const timeMessage =
    value !== null || wrongTime === null
      ? undefined
      : t(`dateTimePicker.problems.${wrongTime as TimeProblem | 'noTime' | 'skipped' | 'repeated'}`, {
          time: shownTime,
          example: formatTime('14:30', language),
        })
  // Whoever is still on the way to the other field has not forgotten it.
  const waits = (problem: DateTimeProblem | null): boolean => problem === 'noDay' || problem === 'noTime' || problem === 'repeated'
  const describedBy = [zoneId, error !== undefined && errorId].filter(Boolean).join(' ')
  const zone =
    moment === undefined ? zoneName(timeZone, language) : `${zoneName(timeZone, language)}${commaOf(language)}${zoneDistance(timeZone, language, moment)}`

  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: it only notices that the focus has left both fields. Nothing here can be pressed.
    // biome-ignore lint/a11y/useSemanticElements: a fieldset takes its name from a legend only, and the name may be a heading elsewhere.
    <div
      ref={box}
      role="group"
      data-slot="date-time-picker"
      className={cn('w-full', className)}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        onBlur?.(event)
        const inside = event.currentTarget.contains(event.relatedTarget)
        // The calendar belongs to the fields, also when it is a panel somewhere else in the page.
        if (!inside && !open && event.currentTarget.contains(event.target)) afterPress(() => setShowing({ day: true, time: true, group: true }))
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start gap-4">
        <Field className="min-w-40 flex-1 gap-2">
          <FieldLabel>{t('dateTimePicker.date')}</FieldLabel>
          <TextField
            ref={ref}
            passed={{ required, 'aria-describedby': describedBy }}
            invalid={error !== undefined}
            name={name}
            sends={value}
            text={texts.day}
            onText={(text) => {
              setShowing((before) => ({ ...before, day: false, group: false }))
              update({ ...texts, day: text })
            }}
            onLeave={() => {
              afterPress(() => setShowing((before) => ({ ...before, day: true })))
              if (day !== null) setTexts({ ...texts, day: formatDay(day, language) }, value)
            }}
            message={dayMessage}
            showing={waits(wrongDay) ? showing.group : showing.day}
            placeholder={words.placeholder}
            disabled={disabled}
            after={(field) => (
              <CalendarPopup
                {...field}
                // The name of the button says "date" already.
                labelId={undefined}
                label={day === null ? t('datePicker.open') : t('datePicker.change', { date: longDay(day, language) })}
                title={t('datePicker.open')}
                open={open}
                onOpenChange={setOpen}
              >
                {(calendar) => (
                  <Calendar
                    {...limits}
                    className={calendar}
                    today={today}
                    value={day}
                    onValueChange={(next) => {
                      setShowing((before) => ({ ...before, day: false, group: false }))
                      update({ ...texts, day: formatDay(next, language) })
                      setOpen(false)
                    }}
                  />
                )}
              </CalendarPopup>
            )}
          />
        </Field>
        <Field className="min-w-28 flex-1 gap-2">
          <FieldLabel>{t('dateTimePicker.time')}</FieldLabel>
          <TextField
            passed={{ required, 'aria-describedby': describedBy }}
            invalid={error !== undefined}
            text={texts.time}
            onText={(text) => {
              setShowing((before) => ({ ...before, time: false, group: false }))
              update({ ...texts, time: text })
            }}
            onLeave={() => {
              afterPress(() => setShowing((before) => ({ ...before, time: true })))
              if (time !== null) setTexts({ ...texts, time: formatTime(time, language) }, value)
            }}
            message={timeMessage}
            showing={waits(wrongTime) ? showing.group : showing.time}
            placeholder={formatTime('14:30', language)}
            disabled={disabled}
          />
        </Field>
      </div>
      <div aria-live="polite">
        {options.length === 2 && (
          <div className="flex flex-col gap-2 pt-3">
            <p id={twiceId} className="font-body text-label font-normal">
              {t('dateTimePicker.twice', { time: shownTime })}
            </p>
            <ToggleGroup
              variant="outline"
              aria-labelledby={twiceId}
              disabled={disabled === true}
              value={value !== null && texts.choice !== null ? [texts.choice] : []}
              // Pressing the chosen one again keeps it.
              onValueChange={([choice]) => choice !== undefined && update({ ...texts, choice })}
            >
              {options.map((option, index) => (
                <ToggleGroupItem key={option} value={option}>
                  {t(index === 0 ? 'dateTimePicker.first' : 'dateTimePicker.second', { distance: zoneDistance(timeZone, language, readZoned(option) ?? 0) })}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
      </div>
      <p id={zoneId} data-slot="date-time-zone" className="pt-2 font-body text-label font-normal text-muted-foreground">
        {t('dateTimePicker.zone', { zone })}
      </p>
      <Problem id={errorId}>{error}</Problem>
    </div>
  )
}
