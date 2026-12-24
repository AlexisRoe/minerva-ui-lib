import { Heading } from 'minerva-ui-lib/components/heading'
import { BookOpenIcon, CalendarIcon, CircleQuestionMarkIcon, ClockIcon, EllipsisIcon, FlagIcon, LinkIcon, TicketIcon } from 'minerva-ui-lib/icons'
import { BottomNav, BottomNavItem } from 'minerva-ui-lib/minerva/bottom-nav'
import { MemoryRouter, Link as RouterLink, useLocation } from 'react-router'
import { expect, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/BottomNav', component: BottomNav, parameters: { grounds: ['paper', 'night'] } })

const viewport = { value: 'w320', isRotated: false }

/** At the end of every page of a phone app. Five places are the most that fit. */
export const OnPaper = meta.story({
  name: 'Five places on Paper',
  globals: { ground: 'paper', viewport },
  render: () => (
    <div className="mx-auto flex min-h-svh max-w-80 flex-col p-2">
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
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Bookings')
    await expectMeasures(slot(canvasElement, 'bottom-nav'), { fill: '#FFFFFF', padding: '8px', radius: '16px' })
    // Every label fits in its place, and the bar stays 8px above the bottom edge.
    for (const link of canvas.getAllByRole('link')) await expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth)
    await expect(window.innerHeight - (slot(canvasElement, 'bottom-nav')?.getBoundingClientRect().bottom ?? 0)).toBeCloseTo(8, 2)
  },
})

/** For a small app. Three places are the fewest that are worth a bar. */
export const ThreePlaces = meta.story({
  name: 'Three places',
  globals: { ground: 'paper', viewport },
  render: () => (
    <BottomNav className="mx-auto max-w-80">
      <BottomNavItem href="/lessons" icon={<BookOpenIcon size={20} />}>
        Lessons
      </BottomNavItem>
      <BottomNavItem href="/report" icon={<FlagIcon size={20} />} active>
        Report
      </BottomNavItem>
      <BottomNavItem href="/help" icon={<CircleQuestionMarkIcon size={20} />}>
        Help
      </BottomNavItem>
    </BottomNav>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Report')
  },
})

/** In an app with a router. It opens the places without a reload, and its address says which one is active. */
export const WithRouter = meta.story({
  name: 'With React Router',
  globals: { ground: 'paper', viewport },
  render: function RouterNav() {
    const { pathname } = useLocation()
    return (
      <BottomNav className="mx-auto max-w-80">
        <BottomNavItem
          href="/lessons"
          icon={<BookOpenIcon size={20} />}
          active={pathname === '/lessons'}
          render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}
        >
          Lessons
        </BottomNavItem>
        <BottomNavItem
          href="/report"
          icon={<FlagIcon size={20} />}
          active={pathname === '/report'}
          render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}
        >
          Report
        </BottomNavItem>
        <BottomNavItem
          href="/help"
          icon={<CircleQuestionMarkIcon size={20} />}
          active={pathname === '/help'}
          render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}
        >
          Help
        </BottomNavItem>
      </BottomNav>
    )
  },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/lessons']}>
        <Story />
      </MemoryRouter>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Lessons')
    await userEvent.click(canvas.getByRole('link', { name: 'Report' }))
    await waitFor(() => expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Report'))
  },
})

/** The same bar in an app on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'Five places on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAccessibleName('Bookings')
    await expectMeasures(slot(canvasElement, 'bottom-nav'), { fill: '#15142E' })
  },
})
