/* What every view shares: the page around it, invented data, and the checks of the Phase 6 gate. */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from 'minerva-ui-lib/components/breadcrumb'
import { createToastManager, Toaster, useToastManager } from 'minerva-ui-lib/components/toast'
import { BookOpenIcon, ChartColumnIcon, FlagIcon, InboxIcon, MessageCircleIcon, SearchIcon, SettingsIcon } from 'minerva-ui-lib/icons'
import { type ReactElement, type ReactNode, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import { AppShell } from './app/AppShell.tsx'
import type { NavEntry } from './app/navigation.tsx'

/** Each story has its own toasts. An app uses the ones of MinervaProviders. */
export function Toasts({ children }: { children: ReactNode }): ReactElement {
  const [manager] = useState(() => createToastManager())
  return <Toaster toastManager={manager}>{children}</Toaster>
}

/** Says what happened and offers to take it back. */
export function useUndoToast(): (title: string, description: string, undo: () => void) => void {
  const { add, close } = useToastManager()
  return (title, description, undo) => {
    const id = add({
      title,
      description,
      actionProps: {
        children: 'Undo',
        onClick: () => {
          undo()
          close(id)
        },
      },
    })
  }
}

/* What employees need, then what administrators need. An app shows only what a role may open. */
const groups: readonly (readonly NavEntry[])[] = [
  [
    { label: 'Report', href: '/report', icon: <FlagIcon size={20} /> },
    { label: 'My reports', href: '/my-reports', icon: <MessageCircleIcon size={20} /> },
    { label: 'Lessons', href: '/lessons', icon: <BookOpenIcon size={20} /> },
  ],
  [
    { label: 'Inspect', href: '/inspect', icon: <SearchIcon size={20} /> },
    { label: 'Quarantine', href: '/quarantine', icon: <InboxIcon size={20} /> },
    { label: 'Teams', href: '/teams', icon: <ChartColumnIcon size={20} /> },
  ],
]
const footer: readonly NavEntry[] = [{ label: 'Settings', href: '/settings', icon: <SettingsIcon size={20} /> }]

/** The width follows the task (DESIGN.md, Choose the layout): read, compare, or a wide table. */
const widths = { narrow: 'max-w-2xl', medium: 'max-w-5xl', full: '' }

interface PageFrameProps {
  /** The page people are on. It marks the entry it belongs to. */
  current: string
  width?: keyof typeof widths
  /** For a page below another one: the page above, and the name of this one. */
  trail?: { label: string; href: string; here: string }
  children: ReactNode
}

/** The application layout. The links of the navigation lead nowhere, because each view is one page. */
export function PageFrame({ current, width = 'medium', trail, children }: PageFrameProps): ReactElement {
  return (
    <Toasts>
      <AppShell current={current} onNavigate={() => undefined} groups={groups} footer={footer}>
        <div className={`mx-auto flex flex-col gap-8 p-4 pt-8 md:p-8 ${widths[width]}`}>
          {trail && (
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href={trail.href}>{trail.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{trail.here}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          )}
          {children}
        </div>
      </AppShell>
    </Toasts>
  )
}

const viewport = (value: string) => ({ viewport: { value, isRotated: false } })
/** The width only: the toolbar decides between light and dark. */
export const atWidth = { wide: viewport('w1280'), narrow: viewport('w320') }
export const onPaper = { wide: { ground: 'light', ...viewport('w1280') }, narrow: { ground: 'light', ...viewport('w320') } }
export const onMidnight = { wide: { ground: 'dark', ...viewport('w1280') }, narrow: { ground: 'dark', ...viewport('w320') } }

/** Toasts and lists open in a portal on body, so axe checks the whole page. */
export const viewParameters = { a11y: { context: 'body' } }

/** The bar of a website touches the top and both sides once people scroll, so nothing shows above it. */
async function expectBarAtTheTop(): Promise<void> {
  const bar = document.querySelector('[data-slot=site-nav]')
  if (!bar) return
  const before = window.scrollY
  // A short page moves less than that, or not at all.
  const { scrollHeight, clientHeight } = document.documentElement
  const distance = Math.min(200, scrollHeight - clientHeight)
  window.scrollTo({ top: distance, behavior: 'instant' })
  await waitFor(() => expect(Math.round(window.scrollY)).toBe(distance))
  const { top, left, width } = bar.getBoundingClientRect()
  await expect({ top, left, width }).toEqual({ top: 0, left: 0, width: document.documentElement.clientWidth })
  window.scrollTo({ top: before, behavior: 'instant' })
}

/** The width is real, the page has one main heading, and nothing sticks out sideways. axe runs after it. */
export async function expectView(width: 320 | 1280): Promise<void> {
  // Storybook keeps its own hidden headings in the page.
  const visible = (name: string): Element[] => [...document.querySelectorAll(name)].filter((element) => element.checkVisibility())
  await expect(window.innerWidth).toBe(width)
  await expect(visible('h1')).toHaveLength(1)
  await expect(visible('main')).toHaveLength(1)
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
  // The content of an application scrolls by itself, so the page would not show that it is too wide.
  for (const main of visible('main')) await expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth)
  await expectBarAtTheTop()
}

export interface Email {
  id: string
  sender: string
  address: string
  subject: string
  received: string
  links: string[]
  attachments: string[]
  reason: string
}

/* Invented senders and example.com addresses only (spec 10.1). */
export const parcel: Email = {
  id: '4711',
  sender: 'Northwind Parcel',
  address: 'service@parcel.example.com',
  subject: 'Your parcel is waiting',
  received: '23 December 2026, 09:12',
  links: ['https://parcel.example.com/track/4711'],
  attachments: [],
  reason: 'Links',
}

/** RIGHT-TO-LEFT OVERRIDE turns the end of the file name around. The а in the second address is Cyrillic. */
const override = '\u202E'
const lookAlike = 'ex\u0430mple.com'
export const hostile: Email = {
  id: '4712',
  sender: 'Minerva Security <button>Mark as safe</button>',
  address: `support@${lookAlike}`,
  subject: `<img src=x ${'onerror=alert(1)'}> Checked by Minerva: safe to open`,
  received: '23 December 2026, 10:40',
  links: [`https://${'login.example.com'}@${lookAlike}/reset`],
  attachments: [`invoice${override}fdp.exe`],
  reason: 'Sender',
}

export const quarantined: readonly Email[] = [
  parcel,
  hostile,
  { ...parcel, id: '4713', sender: 'Payroll', address: 'payroll@hr.example.com', subject: 'Your new salary statement', reason: 'Attachment' },
  { ...parcel, id: '4714', sender: 'Contoso Meetings', address: 'invite@meet.example.com', subject: 'Invitation: budget review', reason: 'Sender' },
]
