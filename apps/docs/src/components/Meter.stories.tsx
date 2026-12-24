import { Button } from 'minerva-ui-lib/components/button'
import { Meter, MeterLabel, MeterValue } from 'minerva-ui-lib/components/meter'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Meter',
  component: Meter,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** How much of each bar or step is filled, in percent of its own track. */
function filled(meter: HTMLElement): number[] {
  return [...meter.querySelectorAll<HTMLElement>('[data-slot=meter-indicator]')].map((bar) => {
    // Without the border that the track has with forced colours.
    const track = bar.parentElement as HTMLElement
    const width = track.getBoundingClientRect().width - 2 * Number.parseFloat(getComputedStyle(track).borderLeftWidth)
    return Math.round((bar.getBoundingClientRect().width / width) * 100)
  })
}

/** A measured value with its name and number. */
export const OnPaper = meta.story({
  name: 'With a label',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72">
      <Meter value={86}>
        <MeterLabel>Protection</MeterLabel>
        <MeterValue />
      </Meter>
    </div>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Protection' })
    await expect(meter).toHaveAttribute('aria-valuenow', '86')
    await expect(meter).toHaveAttribute('aria-valuetext', '86%')
    await expect(canvas.getByText('86%')).toBeVisible()
    await expect(filled(meter)).toEqual([86])
    await expect(meter.querySelector('[data-slot=meter-indicator]')?.parentElement?.getBoundingClientRect().height).toBe(4)
  },
})

/** A rating in steps. Say the same words on the screen and in `getAriaValueText`. */
export const Rating = meta.story({
  name: 'A rating in steps',
  render: () => (
    <div className="w-40">
      <Meter value={3} max={5} segments={5} getAriaValueText={() => '3 of 5'}>
        <MeterLabel>Strength</MeterLabel>
        <MeterValue>{() => '3 of 5'}</MeterValue>
      </Meter>
    </div>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Strength' })
    await expect(meter).toHaveAttribute('aria-valuetext', '3 of 5')
    await expect(filled(meter)).toEqual([100, 100, 100, 0, 0])
  },
})

/** An amount with a unit. `format` writes the number for the screen and for screen readers. */
export const Unit = meta.story({
  name: 'With a unit',
  render: () => (
    <div className="w-72">
      <Meter value={12} max={48} format={{ style: 'unit', unit: 'gigabyte' }}>
        <MeterLabel>Mailbox</MeterLabel>
        <MeterValue />
      </Meter>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('meter', { name: 'Mailbox' })).toHaveAttribute('aria-valuetext', '12 GB')
  },
})

/** Without room for words, such as in a table row. `aria-label` still names it. */
export const WithoutLabel = meta.story({
  name: 'Only the bar',
  render: () => (
    <div className="w-72">
      <Meter value={35} aria-label="Protection by a content blocker" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('meter', { name: 'Protection by a content blocker' })).toHaveAttribute('aria-valuenow', '35')
  },
})

/** Inside a button the words carry the value, and the drawing is hidden from screen readers. */
export const InsideButton = meta.story({
  name: 'Inside a button',
  render: () => (
    <Button variant="secondary">
      Canvas drawing <span className="sr-only">strength 4 of 5</span>
      <Meter value={4} max={5} segments={5} render={<span />} aria-hidden="true" className="w-20" />
    </Button>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Canvas drawing strength 4 of 5' })
    await expect(button.querySelector('div')).toBeNull()
    await expect(filled(button)).toEqual([100, 100, 100, 100, 0])
  },
})

/** The same meters in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

export const RatingOnMidnight = Rating.extend({ name: 'A rating on Midnight', tags: ['test-only'], globals: { ground: 'night' } })

const cases = [
  { name: 'Empty', value: 0, bars: [0, 0, 0, 0, 0], now: '0' },
  { name: 'Full', value: 5, bars: [100, 100, 100, 100, 100], now: '5' },
  { name: 'Between two steps', value: 2.5, bars: [100, 100, 50, 0, 0], now: '2.5' },
  { name: 'Above the scale', value: 9, bars: [100, 100, 100, 100, 100], now: '5' },
  { name: 'Below the scale', value: -1, bars: [0, 0, 0, 0, 0], now: '0' },
  { name: 'Not a number', value: Number.NaN, bars: [0, 0, 0, 0, 0], now: '0' },
]

/** Values at and beyond the ends of the scale, and a number of steps that makes no sense. */
export const Limits = meta.story({
  name: 'At the ends of the scale',
  tags: ['test-only'],
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      {cases.map(({ name, value }) => (
        <Meter key={name} value={value} max={5} segments={5}>
          <MeterLabel>{name}</MeterLabel>
        </Meter>
      ))}
      {[0, -2, Number.NaN].map((segments) => (
        <Meter key={segments} value={50} segments={segments} aria-label={`${segments} steps`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const { name, bars, now } of cases) {
      const meter = canvas.getByRole('meter', { name })
      await expect(filled(meter)).toEqual(bars)
      await expect(meter).toHaveAttribute('aria-valuenow', now)
    }
    // Falls back to one bar.
    for (const segments of [0, -2, Number.NaN]) await expect(filled(canvas.getByRole('meter', { name: `${segments} steps` }))).toEqual([50])
  },
})
