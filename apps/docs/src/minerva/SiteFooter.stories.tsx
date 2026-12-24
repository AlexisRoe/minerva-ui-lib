import { SiteFooter } from 'minerva-ui-lib/minerva/site-footer'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { Footer } from './parts.tsx'

const meta = preview.meta({
  title: 'Minerva/SiteFooter',
  component: SiteFooter,
  parameters: { grounds: ['paper', 'night'] },
})

const Page = () => (
  <div className="p-6">
    <Footer />
  </div>
)

const named = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  const nav = within(canvasElement).getByRole('navigation', { name: 'Footer' })
  // Each list carries the name of its column.
  const list = within(nav).getByRole('list', { name: 'Educate' })
  await expect(within(list).getByRole('link', { name: 'Lessons' })).toHaveAttribute('href', '/lessons')
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
}

const wide = { value: 'w1280', isRotated: false }

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper', viewport: wide },
  render: () => <Page />,
  play: async (context) => {
    await named(context)
    await expectMeasures(slot(context.canvasElement, 'site-footer-link'), { ink: '#111111' })
  },
})
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night', viewport: wide }, render: () => <Page />, play: named })
export const Narrow = meta.story({
  name: 'At 320px',
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => <Page />,
  play: named,
})
