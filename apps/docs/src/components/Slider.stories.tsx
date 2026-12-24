import { Slider, SliderControl, SliderLabel, SliderValue } from 'minerva-ui-lib/components/slider'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Slider',
  component: Slider,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Sliders() {
  return (
    <div className="flex w-72 flex-col gap-6 rounded-xl bg-card p-6 shadow-card">
      <Slider defaultValue={30} min={0} max={90} step={5}>
        <SliderLabel>Keep emails for (days)</SliderLabel>
        <SliderValue />
        <SliderControl />
      </Slider>
      <Slider defaultValue={[8, 18]} min={0} max={24}>
        <SliderLabel>Office hours</SliderLabel>
        <SliderValue />
        <SliderControl getAriaLabel={(index) => (index === 0 ? 'Start of office hours' : 'End of office hours')} />
      </Slider>
    </div>
  )
}

/** Arrows move one step, Home and End go to the limits. Two values make a range. */
export const OnPaper = meta.story({
  name: 'Slider on Paper',
  globals: { ground: 'paper' },
  render: () => <Sliders />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const days = canvas.getByRole('slider', { name: 'Keep emails for (days)' })
    await userEvent.tab()
    await expect(days).toHaveFocus()
    const thumb = days.closest('[data-slot="slider-thumb"]') as HTMLElement
    await expect(getComputedStyle(thumb).outlineWidth).toBe('2px')
    const track = canvasElement.querySelector('[data-slot=slider-track]') as HTMLElement
    await expect(getComputedStyle(track).backgroundColor).toBe('rgb(137, 137, 137)')
    await expect(getComputedStyle(thumb).outlineStyle).toBe('solid')
    await userEvent.keyboard('{ArrowRight}')
    await expect(days).toHaveValue('35')
    await expect(canvas.getByText('35')).toBeVisible()
    await userEvent.keyboard('{End}')
    await expect(days).toHaveValue('90')
    await userEvent.keyboard('{Home}')
    await expect(days).toHaveValue('0')
    await userEvent.tab()
    await expect(canvas.getByRole('slider', { name: 'Start of office hours' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('slider', { name: 'End of office hours' })).toHaveFocus()
    await expect(Number.parseFloat(getComputedStyle(thumb, '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** On Midnight the filled part is white, never violet (P4-1), and the ring Violet Pale. */
export const OnMidnight = meta.story({
  name: 'Slider on Midnight',
  globals: { ground: 'night' },
  render: () => <Sliders />,
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('[data-slot="slider-range"]') as Element).backgroundColor).toBe('rgb(255, 255, 255)')
    await userEvent.tab()
    const thumb = canvasElement.querySelector('[data-slot="slider-thumb"]') as HTMLElement
    await expect(getComputedStyle(thumb).outlineStyle).toBe('solid')
    await expect(getComputedStyle(thumb).outlineColor).toBe('rgb(194, 146, 255)')
  },
})

/** Disabled: the control dims, the label and the number do not. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <Slider defaultValue={30} max={90} disabled>
        <SliderLabel>Keep emails for (days)</SliderLabel>
        <SliderValue />
        <SliderControl />
      </Slider>
      <p className="font-body text-label font-light">Set by your organisation.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('slider', { name: 'Keep emails for (days)' })).toBeDisabled()
    await expect(getComputedStyle(within(canvasElement).getByText('Keep emails for (days)')).opacity).toBe('1')
  },
})
