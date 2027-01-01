import { Slider, SliderControl, SliderLabel, SliderValue } from 'minerva-ui-lib/components/slider'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Slider',
  component: Slider,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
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

/** One number where the rough position matters. `SliderValue` always shows the exact one. */
export const OnPaper = meta.story({
  name: 'One number',
  globals: { ground: 'light' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Slider defaultValue={30} min={0} max={90} step={5}>
        <SliderLabel>Keep emails for (days)</SliderLabel>
        <SliderValue />
        <SliderControl />
      </Slider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('slider', { name: 'Keep emails for (days)' })).toHaveValue('30')
  },
})

/** A start and an end: give an array of two values. `getAriaLabel` names each thumb for screen readers. */
export const Range = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Slider defaultValue={[8, 18]} min={0} max={24}>
        <SliderLabel>Office hours</SliderLabel>
        <SliderValue />
        <SliderControl getAriaLabel={(index) => (index === 0 ? 'Start of office hours' : 'End of office hours')} />
      </Slider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('slider', { name: 'Start of office hours' })).toHaveValue('8')
    await expect(canvas.getByRole('slider', { name: 'End of office hours' })).toHaveValue('18')
  },
})

/** A number with a unit, saved when people let go: `format` writes the unit, `onValueCommitted` runs once at the end. */
export const Saving = meta.story({
  name: 'With a unit, saved at the end',
  render: function KeepEmails() {
    const [saved, setSaved] = useState(30)
    return (
      <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
        <Slider defaultValue={30} max={90} step={5} format={{ style: 'unit', unit: 'day', unitDisplay: 'long' }} onValueCommitted={(value) => setSaved(value)}>
          <SliderLabel>Keep emails for</SliderLabel>
          <SliderValue />
          <SliderControl />
        </Slider>
        <p role="status" className="font-body text-label font-normal">
          Saved: {saved}
        </p>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('30 days')).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByText('35 days')).toBeVisible()
    await expect(canvas.getByText('Saved: 35')).toBeVisible()
  },
})

/** When someone else decides the number. It stays readable, with the reason below. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-2 rounded-xl bg-card p-6 shadow-card">
      <Slider defaultValue={30} max={90} disabled>
        <SliderLabel>Keep emails for (days)</SliderLabel>
        <SliderValue />
        <SliderControl />
      </Slider>
      <p className="font-body text-label font-normal">Set by your organisation.</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('slider', { name: 'Keep emails for (days)' })).toBeDisabled()
    await expect(getComputedStyle(within(canvasElement).getByText('Keep emails for (days)')).opacity).toBe('1')
  },
})

/** The same slider in the dark mode. */
export const OnMidnight = OnPaper.extend({
  name: 'Dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('[data-slot="slider-range"]') as Element).backgroundColor).toBe('rgb(255, 255, 255)')
    await userEvent.tab()
    const thumb = canvasElement.querySelector('[data-slot="slider-thumb"]') as HTMLElement
    await expect(getComputedStyle(thumb).outlineStyle).toBe('solid')
    await expect(getComputedStyle(thumb).outlineColor).toBe('rgb(255, 255, 255)')
  },
})

/** Arrows move one step, Home and End go to the limits. Two values make a range. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  globals: { ground: 'light' },
  render: () => <Sliders />,
  play: async ({ canvasElement, globals }) => {
    const { next } = arrows(globals)
    const canvas = within(canvasElement)
    const days = canvas.getByRole('slider', { name: 'Keep emails for (days)' })
    await userEvent.tab()
    await expect(days).toHaveFocus()
    const thumb = days.closest('[data-slot="slider-thumb"]') as HTMLElement
    await expect(getComputedStyle(thumb).outlineWidth).toBe('2px')
    const track = canvasElement.querySelector('[data-slot=slider-track]') as HTMLElement
    await expect(getComputedStyle(track).backgroundColor).toBe('rgb(137, 137, 137)')
    await expect(getComputedStyle(thumb).outlineStyle).toBe('solid')
    await userEvent.keyboard(next)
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

/** The same on a page from right to left: the arrow keys go where they point. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
