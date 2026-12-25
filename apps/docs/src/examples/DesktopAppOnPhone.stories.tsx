import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView } from '../views/frame.tsx'
import { App } from './App.tsx'

/* The same app as in Desktop app: the navigation is a bar at the top, and the content a white card with 8px around it. */
const meta = preview.meta({ title: 'Examples/Desktop app on a phone', parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } } })

const phone = { ground: 'paper', viewport: { value: 'w320', isRotated: false } }

export const Bookings = meta.story({
  name: 'Bookings',
  globals: phone,
  render: () => <App start="/bookings" />,
  play: async ({ canvas }) => {
    await expectView(320)
    const main = canvas.getByRole('main').getBoundingClientRect()
    await expect([main.left, window.innerWidth - main.right, window.innerHeight - main.bottom]).toEqual([0, 0, 0])
    await expect(canvas.getByRole('banner').getBoundingClientRect().bottom).toBeLessThanOrEqual(main.top)
    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }))
    await expect(canvas.queryByText('Unconfirmed')).toBeNull()
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(canvas.getByText('Unconfirmed')).toBeVisible()
  },
})

export const Booking = meta.story({
  name: 'One booking',
  globals: phone,
  render: () => <App start="/bookings/demo" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }))
    await expect(canvas.getByText('Cancelled')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Restore' }))
    await expect(canvas.getByRole('button', { name: 'Join video call' })).toBeEnabled()
    await expectView(320)
  },
})

export const Calendar = meta.story({
  name: 'Calendar',
  globals: phone,
  render: () => <App start="/calendar" />,
  play: async ({ canvas }) => {
    // One day at a time.
    await expect(canvas.getAllByRole('region', { name: /, November \d$/ })).toHaveLength(1)
    await userEvent.click(canvas.getByRole('button', { name: 'Tue 3' }))
    await expect(canvas.getByRole('region', { name: 'Tuesday, November 3' })).toBeVisible()
    await expectView(320)
  },
})

export const Assistant = meta.story({
  name: 'Assistant',
  globals: phone,
  render: () => <App start="/assistant" />,
  play: () => expectView(320),
})

export const Insights = meta.story({
  name: 'Insights',
  globals: phone,
  render: () => <App start="/insights/usage" />,
  play: () => expectView(320),
})

export const Menu = meta.story({
  name: 'Open menu',
  globals: phone,
  render: () => <App start="/insights/usage" />,
  play: async ({ canvas }) => {
    await expectView(320)
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    const menu = await screen.findByRole('dialog', { name: 'Menu' })
    await waitFor(() => expect(within(menu).getByRole('link', { name: 'Your usage' })).toBeVisible())
    await userEvent.click(within(menu).getByRole('link', { name: 'People' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByRole('heading', { name: 'People' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Menu' })
  },
})
