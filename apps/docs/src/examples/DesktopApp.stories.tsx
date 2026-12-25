import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { slot } from '../measure.ts'
import { expectView } from '../views/frame.tsx'
import { App } from './App.tsx'

const meta = preview.meta({ title: 'Examples/Desktop app', parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } } })

const at = (value: string) => ({ ground: 'paper', viewport: { value, isRotated: false } })

export const Calendar = meta.story({
  name: 'Calendar at 1280px',
  globals: at('w1280'),
  render: () => <App start="/calendar" open={false} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'November 2026', level: 1 })).toBeVisible()
    await expect(within(canvas.getByRole('region', { name: 'Monday, November 2' })).getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.getByRole('complementary', { name: 'Summarize my week' })).toBeVisible()
    await expectView(1280)
  },
})

export const Assistant = meta.story({
  name: 'Assistant',
  globals: at('w1280'),
  render: () => <App start="/assistant" open={false} />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Your question' }), 'And in October?')
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(within(canvas.getByRole('log')).getByText('And in October?')).toBeVisible()
    await expect(canvas.getByRole('textbox', { name: 'Your question' })).toHaveValue('')
    await expectView(1280)
  },
})

export const InsightsPage = meta.story({
  name: 'Insights, sidebar open',
  globals: at('w1280'),
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas, canvasElement }) => {
    const nav = within(canvas.getByRole('navigation', { name: 'Main' }))
    // The second level is open, because the page is in it.
    await expect(nav.getByRole('link', { name: 'Your usage' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(nav.getByRole('button', { name: 'Insights' }))
    await waitFor(() => expect(nav.queryByRole('link', { name: 'Your usage' })).toBeNull())
    await userEvent.click(nav.getByRole('button', { name: 'Insights' }))
    // The menu and the tabs lead to the same page.
    await userEvent.click(await nav.findByRole('link', { name: 'Meetings' }))
    await expect(canvas.getByRole('tab', { name: 'Meetings' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(canvas.getByRole('tab', { name: 'Your usage' }))
    await expect(nav.getByRole('link', { name: 'Your usage' })).toHaveAttribute('aria-current', 'page')
    // The content reaches the edges of the window.
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect([main.top, window.innerWidth - main.right, window.innerHeight - main.bottom]).toEqual([0, 0, 0])
    await expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(240)
    await expectView(1280)
  },
})

export const Rail = meta.story({
  name: 'Second level beside the rail',
  globals: at('w768'),
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas, canvasElement }) => {
    // Between a phone and a desktop it starts as a rail.
    await expect(slot(canvasElement, 'sidebar')?.getBoundingClientRect().width).toBe(64)
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Teams' }))
    await expect(canvas.getByRole('tab', { name: 'Teams' })).toHaveAttribute('aria-selected', 'true')
    canvas.getByRole('button', { name: 'Insights' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(await screen.findByRole('menuitem', { name: 'Teams' })).toHaveAttribute('aria-current', 'page')
  },
})

export const Bookings = meta.story({
  name: 'Bookings',
  globals: at('w1280'),
  render: () => <App start="/bookings" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('link', { name: 'Product demo' }))
    await expect(canvas.getByRole('heading', { name: 'Product demo', level: 1 })).toBeVisible()
    await userEvent.click(within(canvas.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Bookings' }))
    await expect(canvas.getByRole('heading', { name: 'Bookings', level: 1 })).toBeVisible()
    await expectView(1280)
  },
})
