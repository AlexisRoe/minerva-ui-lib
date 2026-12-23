/* What every view shares: the page around it, invented data, and the checks of the Phase 6 gate. */
import { Container } from 'minerva-ui-lib/components/container'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { createToastManager, Toaster, useToastManager } from 'minerva-ui-lib/components/toast'
import { type ReactElement, type ReactNode, useState } from 'react'
import { expect } from 'storybook/test'
import { Footer, Navigation, type SectionName } from '../minerva/parts.tsx'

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

/** `report={false}` where the view has its own primary action, because a view has only one. */
export function PageFrame({ current, report = true, children }: { current: SectionName; report?: boolean; children: ReactNode }): ReactElement {
  return (
    <Toasts>
      <SkipLink />
      <Container className="flex min-h-svh flex-col gap-12 py-4">
        <Navigation current={current} report={report} />
        <main id="main" className="flex flex-1 flex-col gap-8">
          {children}
        </main>
        <Footer />
      </Container>
    </Toasts>
  )
}

const viewport = (value: string) => ({ viewport: { value, isRotated: false } })
export const onPaper = { wide: { ground: 'paper', ...viewport('w1280') }, narrow: { ground: 'paper', ...viewport('w320') } }
export const onMidnight = { wide: { ground: 'night', ...viewport('w1280') }, narrow: { ground: 'night', ...viewport('w320') } }

/** Toasts and lists open in a portal on body, so axe checks the whole page. */
export const viewParameters = { a11y: { context: 'body' } }

/** The width is real, the page has one main heading, and nothing sticks out sideways. axe runs after it. */
export async function expectView(width: 320 | 1280): Promise<void> {
  // Storybook keeps its own hidden headings in the page.
  const visible = (name: string): Element[] => [...document.querySelectorAll(name)].filter((element) => element.checkVisibility())
  await expect(window.innerWidth).toBe(width)
  await expect(visible('h1')).toHaveLength(1)
  await expect(visible('main')).toHaveLength(1)
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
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
