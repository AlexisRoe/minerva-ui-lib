import { CircleAlert } from 'lucide-react'
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '../components/drawer.tsx'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '../components/input-group.tsx'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover.tsx'
import { useMediaQuery } from '../hooks/use-media-query.ts'
import { CalendarIcon } from '../icons/index.tsx'
import { isComposing } from './composing.ts'
import { checkDay, type DayLimits, type DayProblem, dayInSentence, formatDay, inOrder, longMonth, readDay, todayIn } from './dates.ts'
import { localeOf } from './locale.ts'

/*
 * Shared by DatePicker, DateRangePicker and DateTimePicker: a text that people type, its
 * explanation, and the calendar that opens beside it.
 */

/**
 * What stands in the fields. It follows the value, except for what somebody has typed since: a
 * wrong text has no value, and must stay as it is.
 * @param value - the value of the app
 * @param write - the texts for a value
 */
export function useTexts<Value, Texts>(value: Value, write: (value: Value) => Texts): [Texts, (texts: Texts, value: Value) => void, () => void] {
  const [typed, setTyped] = useState<{ texts: Texts; value: string } | null>(null)
  const texts = typed !== null && typed.value === JSON.stringify(value) ? typed.texts : write(value)
  return [texts, (next, result) => setTyped({ texts: next, value: JSON.stringify(result) }), () => setTyped(null)]
}

/**
 * Runs when the form around an element is reset.
 * @param reset - goes back to the first value
 */
export function useFormReset(reset: () => void): (element: HTMLElement | null) => (() => void) | undefined {
  const latest = useRef(reset)
  useEffect(() => {
    latest.current = reset
  })
  // One function for the life of the component, so React does not take the ref off and on again.
  const [attach] = useState(() => (element: HTMLElement | null) => {
    const form = element?.closest('form')
    if (!form) return undefined
    const listen = (): void => latest.current()
    form.addEventListener('reset', listen)
    return () => form.removeEventListener('reset', listen)
  })
  return attach
}

/**
 * Waits until nobody presses anything. A message that appears when focus leaves moves what is below
 * it. If that happens between the press and the release, the button is gone and the click is lost.
 */
export function useAfterPress(): (action: () => void) => void {
  const pressed = useRef(false)
  const waiting = useRef<(() => void)[]>([])
  useEffect(() => {
    const press = (): void => {
      pressed.current = true
    }
    const release = (): void => {
      pressed.current = false
      const actions = waiting.current
      waiting.current = []
      // After the click, which comes after the release.
      if (actions.length > 0) setTimeout(() => actions.forEach((action) => void action()))
    }
    window.addEventListener('pointerdown', press, true)
    window.addEventListener('pointerup', release, true)
    window.addEventListener('pointercancel', release, true)
    return () => {
      window.removeEventListener('pointerdown', press, true)
      window.removeEventListener('pointerup', release, true)
      window.removeEventListener('pointercancel', release, true)
    }
  }, [])
  return (action) => {
    if (pressed.current) waiting.current.push(action)
    else action()
  }
}

/** The day a text stands for, and what is wrong with it. An empty text has neither. */
export function checkText(text: string, language: string, limits: DayLimits): { day: string | null; problem: DayProblem | null } {
  if (text.trim() === '') return { day: null, problem: null }
  const read = readDay(text, language)
  if ('problem' in read) return { day: null, problem: read.problem }
  const problem = checkDay(read.day, limits)
  return problem === undefined ? { day: read.day, problem: null } : { day: null, problem }
}

/** Says in words what is wrong with a typed date, and how to write it. */
export function useDateWords(): { placeholder: string; explain: (text: string, problem: DayProblem, limits: DayLimits, today: string) => string } {
  const { t, i18n } = useTranslation('ui')
  const language = localeOf(i18n.language)
  const placeholder = inOrder({ day: t('datePicker.day'), month: t('datePicker.month'), year: t('datePicker.year') }, language)
  return {
    placeholder,
    explain: (text, problem, { min, max }, today) => {
      const read = readDay(text, language)
      if ('problem' in read && read.problem === 'impossible')
        return t('datePicker.problems.impossible', { month: longMonth(read.month, language), count: read.days })
      const limit = problem === 'early' ? min : max
      return t(`datePicker.problems.${problem}`, {
        pattern: placeholder,
        example: formatDay(today, language),
        date: limit === undefined ? '' : dayInSentence(limit, language),
      })
    },
  }
}

/** The day that is marked as today. */
export const useToday = (today: string | undefined, timeZone?: string): string => today ?? todayIn(timeZone)

/** What is wrong, in the look of `FieldError`. It is read aloud when it appears. */
export function Problem({ id, children }: { id: string; children: ReactNode }): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <div aria-live="polite">
      {children ? (
        <p id={id} data-slot="date-problem" className="flex items-start gap-2 pt-2 font-body text-label font-normal text-destructive">
          <CircleAlert aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0">
            {t('field.errorPrefix')} {children}
          </span>
        </p>
      ) : null}
    </div>
  )
}

const join = (...ids: (string | false | undefined)[]): string | undefined => ids.filter(Boolean).join(' ') || undefined

/** The props an app may pass on to the input. */
export interface TextFieldPassed {
  /** The id of the input. Inside a `Field` it gets one by itself. */
  id?: string | undefined
  /** Names the input where there is no `FieldLabel`. */
  'aria-label'?: string | undefined
  /** The id of the element that names the input, instead of `aria-label`. */
  'aria-labelledby'?: string | undefined
  /** The id of a hint outside the `Field`. It is read with the input. */
  'aria-describedby'?: string | undefined
  /** The form cannot be sent without a value. */
  required?: boolean | undefined
}

/** A text with its explanation. The text itself has no name in the form; a hidden input sends the value. */
export function TextField({
  text,
  onText,
  onLeave,
  message,
  invalid = false,
  showing,
  name,
  sends,
  placeholder,
  disabled,
  passed = {},
  ref,
  after,
}: {
  text: string
  onText: (text: string) => void
  /** Focus has left the input, or Enter was pressed. */
  onLeave: (event: FocusEvent | KeyboardEvent) => void
  /** What is wrong, also while it is not shown yet. */
  message?: string | undefined
  /** Whether the app says that something is wrong. */
  invalid?: boolean | undefined
  /** Whether people see the message. */
  showing: boolean
  name?: string | undefined
  /** The value for the form. */
  sends?: string | null | undefined
  placeholder: string
  disabled: boolean | undefined
  passed?: TextFieldPassed | undefined
  ref?: Ref<HTMLInputElement> | undefined
  /** The button inside the field. `labelId` names the field. */
  after?: ((field: { disabled: boolean; labelId: string | undefined }) => ReactNode) | undefined
}): ReactElement {
  const id = useId()
  const own = useRef<HTMLInputElement>(null)
  const wrong = message !== undefined
  // The field around it links its hint and its error. What the app adds joins them.
  const { 'aria-describedby': describedBy, ...rest } = passed
  const attach = useCallback(
    (element: HTMLInputElement | null) => {
      own.current = element
      if (typeof ref === 'function') return ref(element)
      if (ref) ref.current = element
      return undefined
    },
    [ref],
  )
  // A form without `noValidate` is stopped by the browser, as with a native date field.
  useEffect(() => own.current?.setCustomValidity(message ?? ''), [message])

  return (
    <div data-slot="date-field" className="min-w-0">
      <InputGroup>
        <InputGroupInput
          {...rest}
          ref={attach}
          name={name}
          value={text}
          onValueChange={onText}
          onBlur={onLeave}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || isComposing(event)) return
            // Otherwise the field around it would also show the message of the app.
            if (wrong) event.preventBaseUIHandler()
            onLeave(event)
          }}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          className="tabular-nums"
          render={(all, state) => {
            const { name: sentAs, 'aria-describedby': described, 'aria-invalid': marked, ...input } = all as ComponentProps<'input'>
            return (
              <>
                <input
                  {...input}
                  aria-describedby={join(described, describedBy, wrong && showing && id)}
                  aria-invalid={(wrong && showing) || invalid || marked}
                />
                {sentAs !== undefined && sends !== undefined && <input type="hidden" name={sentAs} value={sends ?? ''} disabled={state.disabled} />}
                {after && (
                  <InputGroupAddon align="inline-end" className="py-0">
                    {after({ disabled: state.disabled, labelId: input['aria-labelledby'] })}
                  </InputGroupAddon>
                )}
              </>
            )
          }}
        />
      </InputGroup>
      <Problem id={id}>{wrong && showing ? message : null}</Problem>
    </div>
  )
}

/** The button with the calendar. It opens beside the field, and as a drawer on a phone. */
export function CalendarPopup({
  label,
  title,
  labelId,
  disabled,
  open,
  onOpenChange,
  children,
}: {
  /** The name of the button. */
  label: string
  /** The name of what opens. */
  title: string
  /** The name of the field, read after the name of the button. */
  labelId: string | undefined
  disabled: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Gets the class for the calendar. */
  children: (className: string) => ReactNode
}): ReactElement {
  const phone = !useMediaQuery('(min-width: 40rem)')
  const content = useRef<HTMLDivElement>(null)
  const button = (
    <InputGroupButton size="icon-sm" aria-label={label} aria-describedby={labelId} disabled={disabled}>
      <CalendarIcon />
    </InputGroupButton>
  )
  // The day that Tab would reach: the chosen one, today, or the first that can be chosen.
  const initialFocus = (): HTMLElement | true =>
    [...(content.current?.querySelectorAll<HTMLElement>('[data-slot="calendar-day"]') ?? [])].find((day) => day.tabIndex === 0) ?? true

  if (phone)
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerTrigger render={button} />
        <DrawerContent ref={content} initialFocus={initialFocus}>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
          </DrawerHeader>
          {children('w-full [--cell-size:--spacing(11)]')}
        </DrawerContent>
      </Drawer>
    )
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={button} />
      <PopoverContent ref={content} aria-label={title} align="end" className="w-auto gap-4 p-4" initialFocus={initialFocus}>
        {children('')}
      </PopoverContent>
    </Popover>
  )
}
