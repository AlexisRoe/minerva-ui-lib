import { TimeSlots } from 'minerva-ui-lib/minerva/time-slots'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/TimeSlots',
  component: TimeSlots,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const slots = [
  { value: '09:00', label: '9:00am' },
  { value: '09:30', label: '9:30am', disabled: true },
  { value: '10:00', label: '10:00am' },
  { value: '10:30', label: '10:30am' },
]

const Times = () => (
  <form className="flex max-w-72 flex-col gap-2">
    <p id="times-day" className="font-body text-label font-medium">
      Thu 22
    </p>
    <TimeSlots aria-labelledby="times-day" name="time" defaultValue="10:00" slots={slots} />
  </form>
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Times />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'Thu 22' })).toBeVisible()
    const look = { radius: '12px', padding: '8px 10px', type: '14px / 300 / 20px / -0.2px' }
    await expectMeasures(canvas.getByRole('radio', { name: '10:00am' }), { ...look, fill: '#242424', ink: '#F4F4F4' })
    await expectMeasures(canvas.getByRole('radio', { name: '9:00am' }), { ...look, fill: '#FFFFFF', ink: '#242424' })
    const full = canvas.getByRole('radio', { name: '9:30am full' })
    await expect(full).toHaveAttribute('aria-disabled', 'true')
    await expect(getComputedStyle(full).textDecorationLine).toBe('line-through')

    const chosen = () => new FormData(canvasElement.querySelector('form') ?? undefined).get('time')
    await expect(chosen()).toBe('10:00')
    await userEvent.tab()
    await expect(canvas.getByRole('radio', { name: '10:00am' })).toHaveFocus()
    // Past the full one, which cannot be chosen.
    await userEvent.keyboard('{ArrowLeft}')
    await expect(canvas.getByRole('radio', { name: '9:00am' })).toHaveFocus()
    await expect(chosen()).toBe('09:00')
    await userEvent.click(canvas.getByRole('radio', { name: '10:30am' }))
    await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1)
    await expect(chosen()).toBe('10:30')
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Times /> })

export const Narrow = meta.story({
  name: 'At 320px',
  parameters: { layout: 'padded' },
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => <Times />,
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
