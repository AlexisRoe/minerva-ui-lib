import { TimeSlots } from 'minerva-ui-lib/minerva/time-slots'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows, expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/TimeSlots',
  component: TimeSlots,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** In a form, below the day the times belong to. A time that is full stays in view, crossed out. */
export const OnPaper = meta.story({
  name: 'Below a day, light',
  globals: { ground: 'light' },
  render: () => (
    <form className="flex max-w-72 flex-col gap-2">
      <p id="times-day" className="font-body text-label font-bold">
        Thu 22
      </p>
      <TimeSlots
        aria-labelledby="times-day"
        name="time"
        defaultValue="10:00"
        slots={[
          { value: '09:00', label: '9:00am' },
          { value: '09:30', label: '9:30am', disabled: true },
          { value: '10:00', label: '10:00am' },
          { value: '10:30', label: '10:30am' },
        ]}
      />
    </form>
  ),
  play: async ({ canvas, canvasElement, globals }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'Thu 22' })).toBeVisible()
    const look = { radius: '0px', padding: '8px 10px', type: '14px / 700 / 20px / normal' }
    await expectMeasures(canvas.getByRole('radio', { name: '10:00am' }), { ...look, fill: '#000000', ink: '#FFFFFF' })
    await expectMeasures(canvas.getByRole('radio', { name: '9:00am' }), { ...look, fill: '#FFFFFF', ink: '#000000' })
    const full = canvas.getByRole('radio', { name: '9:30am full' })
    await expect(full).toHaveAttribute('aria-disabled', 'true')
    await expect(getComputedStyle(full).textDecorationLine).toBe('line-through')

    const chosen = () => new FormData(canvasElement.querySelector('form') ?? undefined).get('time')
    await expect(chosen()).toBe('10:00')
    await userEvent.tab()
    await expect(canvas.getByRole('radio', { name: '10:00am' })).toHaveFocus()
    // Past the full one, which cannot be chosen.
    await userEvent.keyboard(arrows(globals).previous)
    await expect(canvas.getByRole('radio', { name: '9:00am' })).toHaveFocus()
    await expect(chosen()).toBe('09:00')
    await userEvent.click(canvas.getByRole('radio', { name: '10:30am' }))
    await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1)
    await expect(chosen()).toBe('10:30')
  },
})

/** When your app acts on the choice at once, without a form. It keeps the time in its own state. */
export const Controlled = meta.story({
  name: 'Kept by your app',
  render: function CallTimes() {
    const [time, setTime] = useState<string>()
    return (
      <div className="flex max-w-72 flex-col gap-3">
        <TimeSlots
          aria-label="Thursday, October 22"
          value={time ?? ''}
          onValueChange={setTime}
          slots={[
            { value: '09:00', label: '9:00am' },
            { value: '10:00', label: '10:00am' },
            { value: '10:30', label: '10:30am' },
          ]}
        />
        <p role="status" className="font-body text-label">
          {time ? `Your call is at ${time}.` : 'Choose a time for your call.'}
        </p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'Thursday, October 22' })).toBeVisible()
    await expect(canvas.queryAllByRole('radio', { checked: true })).toHaveLength(0)
    await userEvent.click(canvas.getByRole('radio', { name: '10:00am' }))
    await expect(canvas.getByRole('radio', { name: '10:00am' })).toBeChecked()
    await expect(canvas.getByRole('status')).toHaveTextContent('Your call is at 10:00.')
  },
})

/** While nobody can choose, such as while the booking is sent. */
export const Disabled = meta.story({
  name: 'Switched off',
  render: () => (
    <TimeSlots
      disabled
      aria-label="Friday, October 23"
      defaultValue="14:00"
      slots={[
        { value: '14:00', label: '2:00pm' },
        { value: '14:30', label: '2:30pm' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    for (const time of canvas.getAllByRole('radio')) await expect(time).toHaveAttribute('aria-disabled', 'true')
  },
})

/** The same times on the dark ground. */
export const OnMidnight = OnPaper.extend({
  name: 'Below a day, dark',
  globals: { ground: 'dark' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: '10:00am' })).toBeChecked()
  },
})

export const Narrow = OnPaper.extend({
  name: 'At 320px',
  tags: ['test-only'],
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'w320', isRotated: false } },
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same on a page from right to left. */
export const RightToLeft = OnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
