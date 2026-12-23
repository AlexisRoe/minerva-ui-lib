import { Heading } from 'minerva-ui-lib/components/heading'
import { CalendarIcon, ClockIcon, EllipsisIcon, LinkIcon, TicketIcon } from 'minerva-ui-lib/icons'
import { BottomNav, BottomNavItem } from 'minerva-ui-lib/minerva/bottom-nav'
import type { ReactElement } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/BottomNav', component: BottomNav, parameters: { grounds: ['paper', 'night'] } })

const Phone = (): ReactElement => (
  <div className="flex min-h-svh flex-col p-2">
    <main className="p-2">
      <Heading level={1} size="title">
        Bookings
      </Heading>
    </main>
    <BottomNav className="mt-auto">
      <BottomNavItem href="/bookings" icon={<CalendarIcon size={20} />} active>
        Bookings
      </BottomNavItem>
      <BottomNavItem href="/links" icon={<LinkIcon size={20} />}>
        Links
      </BottomNavItem>
      <BottomNavItem href="/events" icon={<TicketIcon size={20} />}>
        Events
      </BottomNavItem>
      <BottomNavItem href="/times" icon={<ClockIcon size={20} />}>
        Times
      </BottomNavItem>
      <BottomNavItem href="/more" icon={<EllipsisIcon size={20} />}>
        More
      </BottomNavItem>
    </BottomNav>
  </div>
)

const viewport = { value: 'w320', isRotated: false }

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper', viewport },
  render: () => <Phone />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Bookings')
    await expectMeasures(slot(canvasElement, 'bottom-nav'), { fill: '#FFFFFF', padding: '8px', radius: '16px' })
    // Every label fits in its place, and the bar stays 8px above the bottom edge.
    for (const link of canvas.getAllByRole('link')) await expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth)
    await expect(window.innerHeight - (slot(canvasElement, 'bottom-nav')?.getBoundingClientRect().bottom ?? 0)).toBe(8)
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night', viewport }, render: () => <Phone /> })
