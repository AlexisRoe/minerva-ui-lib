import { CalendarIcon, ChartColumnIcon, MicIcon, NotebookPenIcon, SettingsIcon, SparklesIcon, SunriseIcon, TicketIcon, UsersIcon } from 'minerva-ui-lib/icons'
import type { ReactNode } from 'react'

export interface NavPage {
  label: string
  href: string
}

export interface NavEntry extends NavPage {
  icon: ReactNode
  /** The second level. */
  pages?: readonly NavPage[]
}

export const groups: readonly (readonly NavEntry[])[] = [
  [
    { label: 'Calendar', href: '/calendar', icon: <CalendarIcon size={20} /> },
    { label: 'Bookings', href: '/bookings', icon: <TicketIcon size={20} /> },
    { label: 'Today', href: '/today', icon: <SunriseIcon size={20} /> },
    { label: 'Notes', href: '/notes', icon: <NotebookPenIcon size={20} /> },
    { label: 'Dictation', href: '/dictation', icon: <MicIcon size={20} /> },
    {
      label: 'Insights',
      href: '/insights',
      icon: <ChartColumnIcon size={20} />,
      pages: [
        { label: 'Your usage', href: '/insights/usage' },
        { label: 'Meetings', href: '/insights/meetings' },
        { label: 'Teams', href: '/insights/teams' },
      ],
    },
    { label: 'Assistant', href: '/assistant', icon: <SparklesIcon size={20} /> },
  ],
  [{ label: 'People', href: '/people', icon: <UsersIcon size={20} /> }],
]

export const footer: readonly NavEntry[] = [{ label: 'Settings', href: '/settings', icon: <SettingsIcon size={20} /> }]
