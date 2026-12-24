import { SiteNav } from 'minerva-ui-lib/minerva/site-nav'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { Navigation, sections } from './parts.tsx'

const meta = preview.meta({
  title: 'Minerva/SiteNav',
  component: SiteNav,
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
    await expectMeasures(slot(canvasElement, 'site-nav'), { fill: '#FFFFFF', radius: '9999px' })
    // Logo, sections, actions: one row, and the same order for the keyboard.
    for (const name of ['Minerva, start page', ...sections, 'Sign in', 'Report email']) {
      await userEvent.tab()
      await expect(canvas.getByRole('link', { name })).toHaveFocus()
    }
    const tops = ['site-nav-brand', 'site-nav-links', 'site-nav-actions'].map((name) => {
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

const phone = { value: 'w320', isRotated: false }

/** One row, with the action in view, and the sections in the menu. */
async function openMenu(canvasElement: HTMLElement): Promise<HTMLElement> {
  await expect(window.innerWidth).toBe(320)
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  const canvas = within(canvasElement)
  await expect(canvas.queryByRole('link', { name: 'Inspect' })).toBeNull()
  canvas.getByRole('button', { name: 'Menu' }).focus()
  await userEvent.keyboard('{Enter}')
  const menu = await screen.findByRole('dialog', { name: 'Menu' })
  for (const name of [...sections, 'Sign in']) await expect(within(menu).getByRole('link', { name })).toBeVisible()
  await expect(within(menu).getByRole('link', { name: 'Report' })).toHaveAttribute('aria-current', 'page')
  return menu
}

export const Narrow = meta.story({
  name: 'At 320px',
  globals: { ground: 'paper', viewport: phone },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'site-nav'), { radius: '9999px' })
    await expect(slot(canvasElement, 'site-nav')?.getBoundingClientRect().height).toBe(52)
    await expect(canvas.getByRole('link', { name: 'Report email' })).toBeVisible()
    // Escape closes the menu and gives focus back to its button.
    await openMenu(canvasElement)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByRole('button', { name: 'Menu' })).toHaveFocus()
  },
})

export const MenuOnPaper = meta.story({
  name: 'Open menu on Paper',
  parameters: { a11y: { context: 'body' } },
  globals: { ground: 'paper', viewport: phone },
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    await openMenu(canvasElement)
  },
})

export const MenuOnMidnight = meta.story({
  name: 'Open menu on Midnight',
  parameters: { a11y: { context: 'body' } },
  globals: { ground: 'night', viewport: phone },
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    await openMenu(canvasElement)
  },
})

/** In an app that changes pages without a reload, a link closes the menu and focus stays off its button. */
export const Follow = meta.story({
  name: 'A link closes the menu',
  globals: { ground: 'paper', viewport: phone },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    const menu = await openMenu(canvasElement)
    const stay = (event: Event): void => event.preventDefault()
    document.addEventListener('click', stay)
    try {
      await userEvent.click(within(menu).getByRole('link', { name: 'Inspect' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      await expect(canvas.getByRole('button', { name: 'Menu' })).not.toHaveFocus()
    } finally {
      document.removeEventListener('click', stay)
    }
  },
})
