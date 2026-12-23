import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { ChevronLeftIcon, ChevronRightIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Examples/Month picker', parameters: { layout: 'centered', grounds: ['paper'] } })

type State = 'free' | 'full' | 'none'

/** Weekdays from 19 October 2026 take bookings. Three of them are full. */
function stateOf(date: Date): State {
  const day = date.getUTCDate()
  if (date.getUTCFullYear() !== 2026 || date.getUTCMonth() !== 9 || day < 19 || date.getUTCDay() % 6 === 0) return 'none'
  return [20, 27, 29].includes(day) ? 'full' : 'free'
}

const format = (options: Intl.DateTimeFormatOptions, date: Date): string => new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(date)
const box = 'flex size-9 items-center justify-center rounded-md font-interface text-label font-medium pointer-coarse:size-10'

function MonthPicker(): ReactElement {
  const [month, setMonth] = useState(9)
  const [selected, setSelected] = useState('2026-10-22')
  const first = new Date(Date.UTC(2026, month, 1))
  const length = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate()
  const cells = [
    ...Array.from({ length: first.getUTCDay() }, () => undefined),
    ...Array.from({ length }, (_, index) => new Date(Date.UTC(2026, month, index + 1))),
  ]
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => cells.slice(week * 7, week * 7 + 7))

  function cell(date: Date): ReactElement {
    const id = date.toISOString().slice(0, 10)
    const state = stateOf(date)
    const name = format({ weekday: 'long', day: 'numeric', month: 'long' }, date)
    if (state === 'free') {
      return (
        <button
          type="button"
          aria-label={name}
          aria-pressed={id === selected}
          onClick={() => setSelected(id)}
          className={`${box} cursor-pointer bg-(--secondary-on-card) aria-pressed:bg-foreground aria-pressed:text-background`}
        >
          {date.getUTCDate()}
        </button>
      )
    }
    // A full day has stripes as well as a lighter number, so it does not depend on the colour.
    return (
      <span
        className={`${box} text-muted-foreground ${state === 'full' ? 'bg-[repeating-linear-gradient(135deg,var(--border)_0_1px,transparent_1px_6px)] ring-1 ring-border ring-inset' : ''}`}
      >
        {date.getUTCDate()}
        {state === 'full' && <span className="sr-only">, full</span>}
      </span>
    )
  }

  return (
    <div className="rounded-xl bg-card p-4 text-card-foreground shadow-card ring-1 ring-border">
      <div className="flex items-center gap-1 pb-2 pl-2">
        <Heading level={2} size="lead" className="mr-auto" aria-live="polite">
          <span className="font-semibold">{format({ month: 'long' }, first)}</span> {first.getUTCFullYear()}
        </Heading>
        <IconButton aria-label="Previous month" onClick={() => setMonth(month - 1)}>
          <ChevronLeftIcon />
        </IconButton>
        <IconButton aria-label="Next month" onClick={() => setMonth(month + 1)}>
          <ChevronRightIcon />
        </IconButton>
      </div>
      <table className="border-separate border-spacing-0.5">
        <caption className="sr-only">Days with a free time</caption>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, index) => new Date(Date.UTC(2026, 9, 4 + index))).map((day) => (
              <th key={day.getTime()} scope="col" className="h-9 font-interface text-label font-light text-weekday-ink">
                <span aria-hidden="true">{format({ weekday: 'narrow' }, day)}</span>
                <span className="sr-only">{format({ weekday: 'long' }, day)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.find((day) => day !== undefined)?.getTime()}>
              {week[0] === undefined && <td colSpan={week.lastIndexOf(undefined) + 1} />}
              {week.map((day) => day && <td key={day.getTime()}>{cell(day)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const OnPaper = meta.story({
  name: 'On Paper',
  render: () => <MonthPicker />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Thursday, October 22' })).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.queryByRole('button', { name: 'Tuesday, October 20' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Friday, October 23' }))
    await expect(canvas.getByRole('button', { name: 'Thursday, October 22' })).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }))
    await expect(canvas.getByRole('heading', { name: 'November 2026' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Previous month' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Thursday, October 22' }))
  },
})
