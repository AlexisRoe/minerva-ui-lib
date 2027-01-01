/*
 * The date pickers with real keys and a real mouse: by typing, with the calendar, and in a form.
 */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { Calendar } from 'minerva-ui-lib/components/calendar'
import { DatePicker, type DateProblem } from 'minerva-ui-lib/components/date-picker'
import { type DatePeriod, DateRangePicker } from 'minerva-ui-lib/components/date-range-picker'
import { DateTimePicker } from 'minerva-ui-lib/components/date-time-picker'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { type ReactNode, StrictMode, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const TODAY = '2026-10-14'
const render = (node: ReactNode, language = 'en') =>
  renderNode(
    <StrictMode>
      <MinervaProviders i18n={testI18n(language)}>{node}</MinervaProviders>
    </StrictMode>,
  )
/** A message starts with "Check this:". */
const said = (words: string) => page.getByText(words, { exact: false })
const focused = (): string => document.activeElement?.getAttribute('aria-label') ?? ''

beforeEach(async () => {
  await page.viewport(1280, 800)
})

const changed = vi.fn<(value: string | null, details: { problem: DateProblem | null }) => void>()
afterEach(() => changed.mockReset())

function One(props: { initial?: string | null; min?: string; max?: string; blocked?: readonly string[]; disabled?: boolean }) {
  const { initial = null, disabled, ...rest } = props
  const [value, setValue] = useState(initial)
  return (
    <form aria-label="Report">
      <Field name="day" disabled={disabled}>
        <FieldLabel>First day</FieldLabel>
        <DatePicker
          {...rest}
          today={TODAY}
          value={value}
          onValueChange={(next, details) => {
            setValue(next)
            changed(next, details)
          }}
        />
        <FieldDescription>The report starts here.</FieldDescription>
      </Field>
      <button type="button">Next</button>
    </form>
  )
}
const input = () => page.getByRole('textbox', { name: 'First day' })
const button = (name: string | RegExp = 'Choose a date') => page.getByRole('button', { name })
const sent = (): Record<string, unknown> => Object.fromEntries(new FormData(document.querySelector('form') as HTMLFormElement))
const last = () => changed.mock.lastCall

describe('typing', () => {
  it('gives the day while somebody types, and writes it in full afterwards', async () => {
    render(<One />)
    await userEvent.type(input(), '10/1/2026')
    expect(last()).toEqual(['2026-10-01', { problem: null }])
    await userEvent.tab()
    await expect.element(input()).toHaveValue('10/01/2026')
    expect(sent()).toEqual({ day: '2026-10-01' })
  })

  it('has the order of the language', async () => {
    render(<One />, 'de')
    await expect.element(input()).toHaveAttribute('placeholder', 'TT.MM.JJJJ')
    await userEvent.type(input(), '1.10.2026')
    expect(last()?.[0]).toBe('2026-10-01')
  })

  it.each([
    ['fr', 'JJ/MM/AAAA', '31/02/2026', /À vérifier\s: février 2026 n’a que 28 jours\./],
    ['nl', 'DD-MM-JJJJ', '31-02-2026', /Controleer dit: februari 2026 heeft maar 28 dagen\./],
    ['pt', 'DD/MM/AAAA', '31/02/2026', /Verifique isto: fevereiro de 2026 só tem 28 dias\./],
  ])('speaks %s', async (language, pattern, text, words) => {
    render(<One />, language)
    await expect.element(input()).toHaveAttribute('placeholder', pattern)
    await userEvent.type(input(), text)
    await userEvent.tab()
    await expect.element(input()).toHaveAccessibleDescription(words)
  })

  it('speaks Chinese, and reads the full-width signs of its input methods', async () => {
    render(<One />, 'zh')
    await expect.element(input()).toHaveAttribute('placeholder', 'YYYY/MM/DD')
    await userEvent.fill(input(), '2026/2/31')
    await userEvent.tab()
    await expect.element(input()).toHaveAccessibleDescription(/请检查： 2026年2月只有28天。/)
    await userEvent.fill(input(), '2026／10／1')
    expect(last()?.[0]).toBe('2026-10-01')
    await userEvent.tab()
    await expect.element(input()).toHaveValue('2026/10/01')
  })

  it('explains an impossible date after typing, and leaves it alone', async () => {
    render(<One initial="2026-02-01" />, 'de')
    await userEvent.fill(input(), '31.02.2026')
    expect(last()).toEqual([null, { problem: 'impossible' }])
    expect(page.getByText(/hat nur/).elements()).toHaveLength(0)
    await userEvent.tab()
    await expect.element(input()).toHaveValue('31.02.2026')
    await expect.element(input()).toHaveAttribute('aria-invalid', 'true')
    await expect.element(input()).toHaveAccessibleDescription(/The report starts here\..*Februar 2026 hat nur 28 Tage\./)
    expect(sent()).toEqual({ day: '' })
    // It goes as soon as the text changes.
    await userEvent.fill(input(), '28.02.2026')
    await expect.element(input()).not.toHaveAttribute('aria-invalid')
    expect(sent()).toEqual({ day: '2026-02-28' })
  })

  it.each([
    ['31.12.2026', 'Write the date as MM/DD/YYYY, such as 10/14/2026.'],
    ['12/31/26', 'Write the year with four digits, such as 10/14/2026.'],
    ['10/01/2026', 'Choose October 5, 2026 or a later day.'],
    ['10/31/2026', 'Choose October 30, 2026 or an earlier day.'],
    ['10/07/2026', 'This day cannot be chosen.'],
  ])('explains %s', async (text, message) => {
    render(<One min="2026-10-05" max="2026-10-30" blocked={['2026-10-07']} />)
    await userEvent.type(input(), text)
    expect(last()?.[0]).toBeNull()
    await userEvent.keyboard('{Enter}')
    await expect.element(said(message)).toBeVisible()
    await expect.element(input()).toHaveValue(text)
  })

  it('stops a form that the browser checks', async () => {
    render(<One />)
    await userEvent.type(input(), '02/31/2026')
    const form = document.querySelector('form') as HTMLFormElement
    expect(form.checkValidity()).toBe(false)
    await userEvent.fill(input(), '')
    expect(form.checkValidity()).toBe(true)
    expect(last()).toEqual([null, { problem: null }])
  })

  it('does not move a button away while somebody presses it', async () => {
    const pressed = vi.fn()
    render(
      <div>
        <DatePicker aria-label="First day" />
        <button type="button" onClick={pressed}>
          Save
        </button>
      </div>,
    )
    await userEvent.type(input(), 'soon')
    // The message appears above the button. Shown on the press, it would take the click away.
    await userEvent.click(button('Save'))
    expect(pressed).toHaveBeenCalledOnce()
    await expect.element(said('Write the date as')).toBeVisible()
  })

  it('goes back to the first value with the form', async () => {
    render(
      <form>
        <DatePicker aria-label="First day" defaultValue="2026-10-01" name="day" />
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.fill(input(), 'soon')
    await userEvent.click(button('Reset'))
    await expect.element(input()).toHaveValue('10/01/2026')
    expect(sent()).toEqual({ day: '2026-10-01' })
  })
})

describe('the calendar', () => {
  it('is used with the keyboard alone', async () => {
    render(<One initial="2026-10-14" />)
    await userEvent.click(input())
    await userEvent.tab()
    expect(focused()).toBe('Change the date, Wednesday, October 14, 2026')
    await userEvent.keyboard('{Enter}')
    await expect.poll(focused).toBe('Wednesday, October 14, 2026, today')
    for (const [key, day] of [
      ['ArrowRight', 'Thursday, October 15, 2026'],
      ['ArrowDown', 'Thursday, October 22, 2026'],
      ['ArrowUp', 'Thursday, October 15, 2026'],
      ['ArrowLeft', 'Wednesday, October 14, 2026, today'],
      ['Home', 'Sunday, October 11, 2026'],
      ['End', 'Saturday, October 17, 2026'],
      ['PageDown', 'Tuesday, November 17, 2026'],
      ['PageUp', 'Saturday, October 17, 2026'],
    ]) {
      await userEvent.keyboard(`{${key}}`)
      await expect.poll(focused).toBe(day)
    }
    await userEvent.keyboard('{Enter}')
    await expect.poll(focused).toBe('Change the date, Saturday, October 17, 2026')
    await expect.element(input()).toHaveValue('10/17/2026')
    expect(sent()).toEqual({ day: '2026-10-17' })
  })

  it('closes with Escape, gives the focus back and changes nothing', async () => {
    render(<One />)
    await userEvent.click(button())
    await expect.poll(focused).toBe('Wednesday, October 14, 2026, today')
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{Escape}')
    await expect.poll(focused).toBe('Choose a date')
    expect(page.getByRole('dialog').elements()).toHaveLength(0)
    expect(changed).not.toHaveBeenCalled()
  })

  it('keeps to the limits, and End finds the last day of a week with a blocked end', async () => {
    render(<One min="2026-10-13" max="2026-10-23" blocked={['2026-10-17']} />)
    await userEvent.click(button())
    await expect.poll(focused).toBe('Wednesday, October 14, 2026, today')
    await userEvent.keyboard('{End}')
    await expect.poll(focused).toBe('Friday, October 16, 2026')
    await userEvent.keyboard('{Home}')
    await expect.poll(focused).toBe('Tuesday, October 13, 2026')
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('Tuesday, October 13, 2026')
    await expect.element(page.getByRole('button', { name: 'Saturday, October 17, 2026' })).toBeDisabled()
  })

  it('takes the place of a wrong entry', async () => {
    render(<One />)
    await userEvent.type(input(), 'soon')
    await userEvent.tab()
    await expect.element(page.getByText(/Write the date as/)).toBeVisible()
    await userEvent.click(button())
    await userEvent.click(page.getByRole('button', { name: 'Tuesday, October 20, 2026' }))
    await expect.element(input()).toHaveValue('10/20/2026')
    expect(page.getByText(/Write the date as/).elements()).toHaveLength(0)
  })

  it('is a drawer with large days on a phone', async () => {
    await page.viewport(320, 640)
    render(<One />)
    await userEvent.click(button())
    await expect.element(page.getByRole('dialog', { name: 'Choose a date' })).toHaveAttribute('data-slot', 'drawer-content')
    const day = page.getByRole('button', { name: 'Tuesday, October 20, 2026' })
    // 44px. A browser may report 43.99997, because it calculates sizes in fractions.
    expect(day.element().getBoundingClientRect().height).toBeGreaterThan(43.99)
    expect(document.documentElement.scrollWidth).toBe(320)
    const dialog = page.getByRole('dialog').element()
    expect(dialog.scrollWidth).toBe(dialog.clientWidth)
    await userEvent.click(day)
    await expect.element(input()).toHaveValue('10/20/2026')
  })

  it('cannot be opened when the field is off', async () => {
    render(<One initial="2026-10-01" disabled />)
    await expect.element(input()).toBeDisabled()
    await expect.element(button(/Change the date/)).toBeDisabled()
    expect(sent()).toEqual({})
  })
})

describe('the time zone of the device', () => {
  const emulate = (timezoneId: string): Promise<unknown> =>
    (cdp() as unknown as { send: (method: string, params: unknown) => Promise<unknown> }).send('Emulation.setTimezoneOverride', { timezoneId })
  afterEach(async () => {
    await emulate('')
  })

  it.each(['Europe/Berlin', 'America/New_York', 'Pacific/Auckland'])('does not move the day: %s', async (zone) => {
    await emulate(zone)
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone)
    render(<One initial="2026-03-28" />)
    await userEvent.click(button(/Change the date/))
    await userEvent.click(page.getByRole('button', { name: 'Sunday, March 29, 2026' }))
    expect(last()?.[0]).toBe('2026-03-29')
    await expect.element(input()).toHaveValue('03/29/2026')
  })
})

describe('with an error of the app', () => {
  it('shows the message of the app, linked to the input', async () => {
    render(
      <Field invalid>
        <FieldLabel>First day</FieldLabel>
        <DatePicker />
        <FieldError>Choose the first day.</FieldError>
      </Field>,
    )
    await expect.element(input()).toHaveAttribute('aria-invalid', 'true')
    await expect.element(input()).toHaveAccessibleDescription(/Choose the first day/)
  })
})

const period = vi.fn<(value: DatePeriod, details: { problem: string | null }) => void>()
afterEach(() => period.mockReset())

function Period({ initial = { start: null, end: null }, max }: { initial?: DatePeriod; max?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <form>
      <DateRangePicker
        aria-label="Period of the report"
        startName="from"
        endName="to"
        max={max}
        today={TODAY}
        value={value}
        onValueChange={(next, details) => {
          setValue(next)
          period(next, details)
        }}
      />
    </form>
  )
}
const first = () => page.getByRole('textbox', { name: 'First day' })
const end = () => page.getByRole('textbox', { name: 'Last day' })

describe('DateRangePicker', () => {
  it('takes two typed days', async () => {
    render(<Period />)
    await expect.element(page.getByRole('group', { name: 'Period of the report' })).toBeVisible()
    await userEvent.type(first(), '10/01/2026')
    await userEvent.type(end(), '10/31/2026')
    expect(period.mock.lastCall).toEqual([{ start: '2026-10-01', end: '2026-10-31' }, { problem: null }])
    expect(sent()).toEqual({ from: '2026-10-01', to: '2026-10-31' })
  })

  it('explains a last day before the first, and does not swap them', async () => {
    render(<Period />)
    await userEvent.type(first(), '10/31/2026')
    await userEvent.type(end(), '10/01/2026')
    await userEvent.tab()
    expect(period.mock.lastCall).toEqual([{ start: '2026-10-31', end: null }, { problem: 'order' }])
    await expect.element(said('The last day is before the first day.')).toBeVisible()
    await expect.element(end()).toHaveValue('10/01/2026')
    // The other field can solve it as well.
    await userEvent.fill(first(), '09/01/2026')
    expect(period.mock.lastCall).toEqual([{ start: '2026-09-01', end: '2026-10-01' }, { problem: null }])
    expect(said('The last day is before the first day.').elements()).toHaveLength(0)
  })

  it('keeps one field when the other is wrong', async () => {
    render(<Period initial={{ start: '2026-10-01', end: '2026-10-31' }} />)
    await userEvent.fill(end(), '10/32/2026')
    await userEvent.tab()
    expect(period.mock.lastCall).toEqual([{ start: '2026-10-01', end: null }, { problem: 'impossible' }])
    await expect.element(first()).toHaveValue('10/01/2026')
    await expect.element(end()).toHaveValue('10/32/2026')
  })

  it('takes both days from the calendar, with the keyboard alone', async () => {
    render(<Period />)
    await userEvent.click(first())
    await userEvent.tab()
    expect(focused()).toBe('Choose the first day')
    await userEvent.keyboard('{Enter}')
    await expect.poll(focused).toBe('Wednesday, October 14, 2026, today')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('dialog').getByText('Choose the last day')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect.poll(focused).toBe('Choose the first day')
    expect(period.mock.lastCall?.[0]).toEqual({ start: '2026-10-14', end: '2026-10-21' })
    await expect.element(end()).toHaveValue('10/21/2026')
  })

  it('changes only the last day from its own button', async () => {
    render(<Period initial={{ start: '2026-10-01', end: '2026-10-09' }} />)
    await userEvent.click(button('Choose the last day'))
    await expect.element(page.getByRole('button', { name: 'Friday, October 9, 2026, last day' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(page.getByRole('button', { name: 'Tuesday, October 20, 2026' }))
    expect(period.mock.lastCall?.[0]).toEqual({ start: '2026-10-01', end: '2026-10-20' })
    await expect.poll(() => page.getByRole('dialog').elements().length).toBe(0)
  })

  it('has quick choices, without those outside the limits', async () => {
    render(<Period max="2026-10-10" />)
    await userEvent.click(button('Choose the first day'))
    await expect.element(button('Last month')).toBeVisible()
    expect(button('Last 7 days').elements()).toHaveLength(0)
    await userEvent.click(button('Last month'))
    expect(period.mock.lastCall?.[0]).toEqual({ start: '2026-09-01', end: '2026-09-30' })
    await expect.element(first()).toHaveValue('09/01/2026')
  })

  it('reads an error of the app with both fields', async () => {
    render(<DateRangePicker aria-label="Period" error="Choose a period of 90 days at most." />)
    for (const field of [first(), end()]) {
      await expect.element(field).toHaveAttribute('aria-invalid', 'true')
      await expect.element(field).toHaveAccessibleDescription(/Choose a period of 90 days at most/)
    }
  })
})

const moment = vi.fn<(value: string | null, details: { problem: string | null }) => void>()
afterEach(() => moment.mockReset())

function Moment({ initial = null, zone = 'Europe/Berlin' }: { initial?: string | null; zone?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <form>
      <DateTimePicker
        aria-label="Send the report"
        name="at"
        timeZone={zone}
        today={TODAY}
        value={value}
        onValueChange={(next, details) => {
          setValue(next)
          moment(next, details)
        }}
      />
      <button type="button">Next</button>
    </form>
  )
}
const date = () => page.getByRole('textbox', { name: 'Date' })
const time = () => page.getByRole('textbox', { name: 'Time' })

describe('DateTimePicker', () => {
  it('names the time zone in the value and on the screen', async () => {
    render(<Moment />)
    await expect.element(page.getByText(/Central European Time \(Europe\/Berlin\)/)).toBeVisible()
    await userEvent.type(date(), '10/20/2026')
    expect(moment.mock.lastCall).toEqual([null, { problem: 'noTime' }])
    await userEvent.type(time(), '2:30 PM')
    expect(moment.mock.lastCall).toEqual(['2026-10-20T14:30:00+02:00[Europe/Berlin]', { problem: null }])
    expect(sent()).toEqual({ at: '2026-10-20T14:30:00+02:00[Europe/Berlin]' })
    await expect.element(page.getByText(/GMT\+2/)).toBeVisible()
  })

  it('shows the same moment in its own zone', async () => {
    render(<Moment initial="2026-10-20T14:30:00+02:00[Europe/Berlin]" zone="Pacific/Auckland" />)
    await expect.element(date()).toHaveValue('10/21/2026')
    await expect.element(time()).toHaveValue('1:30 AM')
  })

  it('explains the hour that does not exist', async () => {
    render(<Moment />, 'de')
    await userEvent.type(page.getByRole('textbox', { name: 'Datum' }), '29.03.2026')
    await userEvent.type(page.getByRole('textbox', { name: 'Uhrzeit' }), '02:30')
    await userEvent.tab()
    expect(moment.mock.lastCall).toEqual([null, { problem: 'skipped' }])
    await expect.element(page.getByText(/02:30 gibt es an diesem Tag nicht/)).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'Uhrzeit' })).toHaveValue('02:30')
  })

  it('asks which one when an hour comes twice', async () => {
    render(<Moment />)
    await userEvent.type(date(), '10/25/2026')
    await userEvent.type(time(), '2:30 AM')
    expect(moment.mock.lastCall).toEqual([null, { problem: 'repeated' }])
    await userEvent.click(button('The second, GMT+1'))
    expect(moment.mock.lastCall).toEqual(['2026-10-25T02:30:00+01:00[Europe/Berlin]', { problem: null }])
    await expect.element(button('The second, GMT+1')).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(button('The first, GMT+2'))
    expect(moment.mock.lastCall?.[0]).toBe('2026-10-25T02:30:00+02:00[Europe/Berlin]')
    await expect.element(time()).toHaveValue('2:30 AM')
  })

  it('knows which of the two it was given', async () => {
    render(<Moment initial="2026-10-25T02:30:00+01:00[Europe/Berlin]" />)
    await expect.element(button('The second, GMT+1')).toHaveAttribute('aria-pressed', 'true')
  })

  it('explains what is missing only after people have left both fields', async () => {
    render(<Moment />)
    await userEvent.click(button('Choose a date'))
    await userEvent.click(page.getByRole('button', { name: 'Tuesday, October 20, 2026' }))
    await expect.poll(focused).toBe('Change the date, Tuesday, October 20, 2026')
    expect(said('Add a time.').elements()).toHaveLength(0)
    await userEvent.click(time())
    expect(said('Add a time.').elements()).toHaveLength(0)
    await userEvent.click(button('Next'))
    await expect.element(said('Add a time.')).toBeVisible()
    await expect.element(time()).toHaveAttribute('aria-invalid', 'true')
    await userEvent.fill(time(), '2:30')
    await userEvent.tab()
    await expect.element(said('Add AM or PM.')).toBeVisible()
  })
})

it('has square days, and is as high as the field beside it', async () => {
  render(
    <>
      <Calendar today={TODAY} />
      <DateTimePicker aria-label="Start" timeZone="Europe/Berlin" />
    </>,
  )
  const day = page.getByRole('button', { name: 'Friday, October 9, 2026', exact: true })
  await expect.element(day).toBeVisible()
  const { width, height } = day.element().getBoundingClientRect()
  expect(Math.abs(width - height)).toBeLessThanOrEqual(1)
  const [date, time] = [...document.querySelectorAll('[data-slot="input-group"]')].map((group) => group.getBoundingClientRect().height)
  expect(date).toBe(time)
})
