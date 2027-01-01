import { type ComponentProps, type ReactElement, type Ref, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMediaQuery } from '../hooks/use-media-query.ts'
import { cn } from '../lib/cn.ts'
import { CalendarPopup, checkText, Problem, TextField, useAfterPress, useDateWords, useFormReset, useTexts, useToday } from '../lib/date-field.tsx'
import {
  checkDay,
  type DatePeriod,
  type DayLimits,
  type DayProblem,
  formatDay,
  lastDays,
  lastMonth,
  type PeriodEnd,
  pickPeriod,
  validDay,
} from '../lib/dates.ts'
import { localeOf } from '../lib/locale.ts'
import { Calendar } from './calendar.tsx'
import { Field, FieldLabel } from './field.tsx'
import { ToggleGroup, ToggleGroupItem } from './toggle-group.tsx'

/*
 * Adapted from shadcn's base-nova Date Picker, the variants for a range and with presets (shadcn
 * 4.24.1). Changes from shadcn, besides those of DatePicker:
 * - Two fields, one for each end, because shadcn's single button cannot be typed in. Each has a
 *   button that opens the calendar for its end.
 * - The quick choices are a part of it. One that breaks the limits is left out.
 */

export type { DatePeriod } from '../lib/dates.ts'

/** What is wrong with a typed period: a `DateProblem` of one of the fields, or `order`, when the last day is before the first. */
export type DateRangeProblem = DayProblem | 'order'

/** What `onValueChange` tells besides the period. */
export interface DateRangeChangeDetails {
  /** Why a day is missing although something is typed. `null` when both fields are right or empty. Don't send the form while there is a problem. */
  problem: DateRangeProblem | null
}

/** A quick choice. */
export interface DatePreset {
  /** The words on the button: "This year". */
  label: string
  /** The days it stands for, or a function that works them out from today. */
  period: DatePeriod | ((today: string) => DatePeriod)
}

/** Every prop of `<div>`, except `children`, and these. A name is required. */
export type DateRangePickerProps = Omit<
  ComponentProps<'div'>,
  'children' | 'dangerouslySetInnerHTML' | 'defaultValue' | 'onChange' | 'ref' | 'aria-label' | 'aria-labelledby'
> & {
  /** The period, when your app decides, as `{ start: '2026-10-01', end: '2026-10-31' }`. Needs `onValueChange`. */
  value?: DatePeriod | undefined
  /** The period at first, when the fields keep track themselves. */
  defaultValue?: DatePeriod | undefined
  /** Called with the period on every change. A day is `null` while it is missing or wrong, and `details.problem` says which. */
  onValueChange?: ((value: DatePeriod, details: DateRangeChangeDetails) => void) | undefined
  /** The earliest day, as `2026-10-01`. Holds for typing as well. */
  min?: string | undefined
  /** The latest day, as `2026-10-31`. Holds for typing as well. */
  max?: string | undefined
  /** Days that cannot be the first or the last one: a list, or a function that says `true` for such a day. They may lie in between. */
  blocked?: DayLimits['blocked']
  /**
   * The quick choices above the calendar. An empty list leaves them out.
   * @default the last 7 days, the last 30 days, last month
   */
  presets?: readonly DatePreset[] | undefined
  /** What your app or the server found wrong, such as "Choose 90 days at most." Shown below the fields and read with both. */
  error?: string | undefined
  /** Names the first day when the form is sent, as `2026-10-01`. */
  startName?: string | undefined
  /** Names the last day when the form is sent, as `2026-10-31`. */
  endName?: string | undefined
  /**
   * The form cannot be sent without both days.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches both fields off. Write the reason beside them.
   * @default false
   */
  disabled?: boolean | undefined
  /**
   * The day that is marked as today, as `2026-10-01`. Set it if your app works in another time zone than the device.
   * @default today on the device
   */
  today?: string | undefined
  /** A ref to the first input, to move the focus there. */
  ref?: Ref<HTMLInputElement> | undefined
} & (
    | {
        /** What the period is for: "Period of the report". Required, unless `aria-labelledby` is set. */
        'aria-label': string
        'aria-labelledby'?: undefined
      }
    | {
        /** The id of the heading that names the period, instead of `aria-label`. */
        'aria-labelledby': string
        'aria-label'?: undefined
      }
  )

const EMPTY: DatePeriod = { start: null, end: null }

/**
 * A first and a last day, typed, chosen in a calendar or taken from the quick choices. It has its own labels, so it stands outside a `Field`.
 * @renders `<div role="group">` with two fields
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  min,
  max,
  blocked,
  presets,
  error,
  startName,
  endName,
  required,
  disabled,
  today: todayProp,
  className,
  ref,
  ...props
}: DateRangePickerProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  const words = useDateWords()
  const today = useToday(todayProp)
  const wide = useMediaQuery('(min-width: 48rem)')
  const errorId = useId()
  const [kept, setKept] = useState(defaultValue)
  const [showing, setShowing] = useState({ start: false, end: false })
  const afterPress = useAfterPress()
  // Which button opened the calendar, and which end the next day is for.
  const [opened, setOpened] = useState<PeriodEnd | null>(null)
  const [active, setActive] = useState<PeriodEnd>('start')

  const given = valueProp ?? kept
  const value: DatePeriod = { start: validDay(given.start, 'DateRangePicker'), end: validDay(given.end, 'DateRangePicker') }
  const [texts, setTexts, forget] = useTexts(value, ({ start, end }) => ({
    start: start === null ? '' : formatDay(start, language),
    end: end === null ? '' : formatDay(end, language),
  }))
  const limits = { min, max, blocked }

  /** What the two texts stand for. */
  function read({ start, end }: { start: string; end: string }): { period: DatePeriod; problems: Record<PeriodEnd, DateRangeProblem | null> } {
    const [first, last] = [checkText(start, language, limits), checkText(end, language, limits)]
    const order = first.day !== null && last.day !== null && last.day < first.day
    return { period: { start: first.day, end: order ? null : last.day }, problems: { start: first.problem, end: order ? 'order' : last.problem } }
  }
  const { problems } = read(texts)
  const messageFor = (end: PeriodEnd): string | undefined => {
    // What the app sets counts, also outside the limits. They are for what people choose.
    const problem = value[end] === null ? problems[end] : null
    if (problem === null) return undefined
    return problem === 'order' ? t('dateRangePicker.order') : words.explain(texts[end], problem, limits, today)
  }
  const messages = { start: messageFor('start'), end: messageFor('end') }

  function change(next: DatePeriod, problem: DateRangeProblem | null): void {
    setKept(next)
    onValueChange?.(next, { problem })
  }
  function type(end: PeriodEnd, text: string): void {
    const next = { ...texts, [end]: text }
    const result = read(next)
    // A day that the app set and nobody touched stays, whatever the limits say.
    const other = end === 'start' ? 'end' : 'start'
    if (value[other] !== null && result.problems[other] !== null && result.problems[other] !== 'order') {
      result.period[other] = value[other]
      result.problems[other] = null
    }
    setTexts(next, result.period)
    setShowing((before) => ({ ...before, [end]: false }))
    change(result.period, result.problems.start ?? result.problems.end)
  }
  function take(period: DatePeriod): void {
    forget()
    setShowing({ start: false, end: false })
    change(period, null)
  }
  const box = useFormReset(() => {
    forget()
    setShowing({ start: false, end: false })
    setKept(defaultValue)
  })

  const choices = (
    presets ?? [
      ...[7, 30].map((days) => ({ label: t('dateRangePicker.lastDays', { days }), period: lastDays(days, today) })),
      { label: t('dateRangePicker.lastMonth'), period: lastMonth(today) },
    ]
  )
    .map(({ label, period }) => ({ label, period: typeof period === 'function' ? period(today) : period }))
    .filter(({ period }) => [period.start, period.end].every((day) => day === null || checkDay(day, limits) === undefined))
  const chosen = choices.find(({ period }) => value.start !== null && period.start === value.start && period.end === value.end)

  const field = (end: PeriodEnd): ReactElement => (
    <Field className="min-w-40 flex-1 gap-2">
      <FieldLabel>{t(`dateRangePicker.${end}`)}</FieldLabel>
      <TextField
        ref={end === 'start' ? ref : undefined}
        passed={{ required, 'aria-describedby': error === undefined ? undefined : errorId }}
        invalid={error !== undefined}
        name={end === 'start' ? startName : endName}
        sends={value[end]}
        text={texts[end]}
        onText={(text) => type(end, text)}
        onLeave={() => {
          afterPress(() => setShowing((before) => ({ ...before, [end]: true })))
          if (value.start !== null && value.end !== null) forget()
        }}
        message={messages[end]}
        showing={showing[end]}
        placeholder={words.placeholder}
        disabled={disabled}
        after={(state) => (
          <CalendarPopup
            {...state}
            // The label of the field says the same.
            labelId={undefined}
            label={t(end === 'start' ? 'dateRangePicker.chooseStart' : 'dateRangePicker.chooseEnd')}
            title={t('dateRangePicker.title')}
            open={opened === end}
            onOpenChange={(open) => {
              setOpened(open ? end : null)
              setActive(end)
            }}
          >
            {(calendar) => (
              <>
                {choices.length > 0 && (
                  <ToggleGroup
                    variant="outline"
                    aria-label={t('dateRangePicker.presets')}
                    value={chosen === undefined ? [] : [chosen.label]}
                    onValueChange={([label]) => {
                      // Pressing the chosen one again keeps it.
                      const next = choices.find((choice) => choice.label === (label ?? chosen?.label))
                      if (next) take(next.period)
                      setOpened(null)
                    }}
                  >
                    {choices.map(({ label }) => (
                      <ToggleGroupItem key={label} value={label}>
                        {label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                )}
                <p role="status" className="font-body text-label font-normal">
                  {t(active === 'start' ? 'dateRangePicker.chooseStart' : 'dateRangePicker.chooseEnd')}
                </p>
                <Calendar
                  {...limits}
                  mode="range"
                  months={wide ? 2 : 1}
                  className={calendar}
                  today={today}
                  value={value}
                  onValueChange={(pressed) => {
                    // The calendar starts over after two days. Here the button says which end is meant.
                    const day = pressed.end ?? pressed.start
                    if (day === null) return
                    const { period, next } = pickPeriod(value, active, day)
                    take(period)
                    if (next === 'done') setOpened(null)
                    else setActive(next)
                  }}
                />
              </>
            )}
          </CalendarPopup>
        )}
      />
    </Field>
  )

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset takes its name from a legend only, and the name may be a heading elsewhere.
    <div ref={box} role="group" data-slot="date-range-picker" className={cn('w-full', className)} {...props}>
      <div className="flex flex-wrap items-start gap-4">
        {field('start')}
        {field('end')}
      </div>
      <Problem id={errorId}>{error}</Problem>
    </div>
  )
}
