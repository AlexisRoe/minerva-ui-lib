import { Calendar, ChartColumn, Mic, NotebookPen, Settings, Sparkles, Sunrise, Users } from 'lucide-react'
import type { NavEntry } from './AppShell.tsx'

export const groups: readonly (readonly NavEntry[])[] = [
  [
    { label: 'Calendar', href: '/calendar', icon: Calendar },
    { label: 'Today', href: '/today', icon: Sunrise },
    { label: 'Notes', href: '/notes', icon: NotebookPen },
    { label: 'Dictation', href: '/dictation', icon: Mic },
    {
      label: 'Insights',
      href: '/insights',
      icon: ChartColumn,
      pages: [
        { label: 'Your usage', href: '/insights/usage' },
        { label: 'Meetings', href: '/insights/meetings' },
        { label: 'Teams', href: '/insights/teams' },
      ],
    },
    { label: 'Assistant', href: '/assistant', icon: Sparkles },
  ],
  [{ label: 'People', href: '/people', icon: Users }],
]

export const footer: readonly NavEntry[] = [{ label: 'Settings', href: '/settings', icon: Settings }]
