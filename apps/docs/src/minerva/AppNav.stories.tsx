import { AppNav } from 'minerva-ui-lib/minerva/app-nav'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { Navigation, sections } from './parts.tsx'

const meta = preview.meta({
  title: 'Minerva/AppNav',
  component: AppNav,
  parameters: { grounds: ['paper', 'night'] },
})

const Page = () => (
  <div className="p-4">
    <Navigation current="Report" />
  </div>
)

const wide = { value: 'w1280', isRotated: false }

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper', viewport: wide },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('banner')).toBeVisible()
    await expectMeasures(slot(canvasElement, 'app-nav'), { fill: '#FFFFFF', radius: '9999px' })
    // Logo, sections, actions: one row, and the same order for the keyboard.
    for (const name of ['Minerva, start page', ...sections, 'Sign in', 'Report email']) {
      await userEvent.tab()
      await expect(canvas.getByRole('link', { name })).toHaveFocus()
    }
    const tops = ['app-nav-brand', 'app-nav-links', 'app-nav-actions'].map((name) => {
      const box = slot(canvasElement, name)?.getBoundingClientRect()
      return Math.round((box?.top ?? 0) + (box?.height ?? 0) / 2)
    })
    await expect(new Set(tops).size).toBe(1)
  },
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night', viewport: wide },
  render: () => (
    <div className="p-4">
      <Navigation current="Inspect" report={false} />
    </div>
  ),
})

export const Narrow = meta.story({
  name: 'At 320px',
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(320)
    await expectMeasures(slot(canvasElement, 'app-nav'), { radius: '16px' })
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    // It wraps, and Tab still goes from top to bottom.
    const tops = [...canvasElement.querySelectorAll('a')].map((link) => Math.round(link.getBoundingClientRect().top))
    await expect(tops).toEqual(tops.toSorted((a, b) => a - b))
  },
})
