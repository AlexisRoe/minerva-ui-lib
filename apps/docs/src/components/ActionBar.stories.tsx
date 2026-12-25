import { ActionBar, ActionBarActions, ActionBarDescription, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Input } from 'minerva-ui-lib/components/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { FlagIcon, InboxIcon, SettingsIcon } from 'minerva-ui-lib/icons'
import { BottomNav, BottomNavItem } from 'minerva-ui-lib/minerva/bottom-nav'
import { UntrustedText } from 'minerva-ui-lib/security'
import { type ReactElement, useEffect, useRef, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { atWidth, hostile, onMidnight, onPaper } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Components/ActionBar', component: ActionBar, parameters: { grounds: ['paper', 'night'] } })

const groups = [
  { id: '4711', subject: 'Your parcel is waiting', copies: 14 },
  { id: '4715', subject: 'Your parcel is still waiting', copies: 6 },
  { id: '4713', subject: 'Your new salary statement', copies: 2 },
  { id: '4714', subject: 'Invitation: budget review', copies: 1 },
  { id: '4709', subject: 'News from the canteen', copies: 1 },
]
const twenty = Array.from({ length: 20 }, (_, index) => ({ id: `${4701 + index}`, subject: `Your parcel ${index + 1} is waiting`, copies: 1 }))
const emails = (count: number): string => (count === 1 ? '1 email' : `${count} emails`)

/** Rows to choose from, as an app would build them. */
function Rows({ rows, chosen, onChange }: { rows: typeof groups; chosen: readonly string[]; onChange: (chosen: readonly string[]) => void }): ReactElement {
  const all = chosen.length === rows.length
  return (
    <Table aria-label="Reported emails">
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox
              aria-label="All on this page"
              checked={all}
              indeterminate={chosen.length > 0 && !all}
              onCheckedChange={(on) => onChange(on ? rows.map(({ id }) => id) : [])}
            />
          </TableHead>
          <TableHead>Email</TableHead>
          <TableHead className="text-end">Copies</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, subject, copies }) => (
          <TableRow key={id} data-selected={chosen.includes(id)}>
            <TableCell>
              <Checkbox
                aria-label={`Select ${id}`}
                checked={chosen.includes(id)}
                onCheckedChange={(on) => onChange(on ? [...chosen, id] : chosen.filter((other) => other !== id))}
              />
            </TableCell>
            <TableCell>
              <UntrustedText text={subject} maxLength={80} />
            </TableCell>
            <TableCell className="text-end tabular-nums">{copies}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function Queue({ rows = groups, initial = [] }: { rows?: typeof groups; initial?: readonly string[] }): ReactElement {
  const [chosen, setChosen] = useState(initial)
  const title = useRef<HTMLHeadingElement>(null)
  const total = rows.filter(({ id }) => chosen.includes(id)).reduce((sum, { copies }) => sum + copies, 0)
  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      <Heading level={1} size="h3" ref={title}>
        {rows.length} decisions wait for you
      </Heading>
      <Rows rows={rows} chosen={chosen} onChange={setChosen} />
      <ActionBar aria-label="Selected emails" open={chosen.length > 0} finalFocus={title}>
        <ActionBarMessage>
          {chosen.length} of {rows.length} selected, {emails(total)}
        </ActionBarMessage>
        <ActionBarDescription>You can undo this for 30 days.</ActionBarDescription>
        <ActionBarActions>
          <Button onClick={() => setChosen([])}>Move to quarantine</Button>
          <Button variant="secondary" onClick={() => setChosen([])}>
            Release
          </Button>
          <Button variant="ghost" onClick={() => setChosen([])}>
            Clear selection
          </Button>
        </ActionBarActions>
      </ActionBar>
    </div>
  )
}

const bar = (root: Element): HTMLElement => slot(root, 'action-bar') as HTMLElement
/** Found by its part: while the message is read, its words stand in the live region too. */
const messageBox = (root: Element): DOMRect => (slot(root, 'action-bar-message') as HTMLElement).getBoundingClientRect()
const twoSelected = ['4711', '4715']

/** People choose rows of a table and act on all of them at once. */
export const SelectedRows = meta.story({
  name: 'Selected rows',
  globals: onPaper.wide,
  render: () => <Queue initial={twoSelected} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'Selected emails' })).toHaveTextContent('2 of 5 selected, 20 emails')
    await expectMeasures(bar(canvasElement), { fill: '#FFFFFF', padding: '16px 20px', radius: '0px' })
    // Wide enough, so the actions stand beside the message.
    const words = messageBox(canvasElement)
    const actions = slot(canvasElement, 'action-bar-actions')?.getBoundingClientRect()
    await expect(actions?.left).toBeGreaterThan(words.right)
    await expect(actions?.top).toBeLessThan(words.bottom)
  },
})

const saved = { company: 'Northwind Trading', help: 'help@example.com' }
const names = { company: 'Company name', help: 'Help address' }

function Settings(): ReactElement {
  const [base, setBase] = useState(saved)
  const [now, setNow] = useState(saved)
  const title = useRef<HTMLHeadingElement>(null)
  const changed = (['company', 'help'] as const).filter((key) => now[key] !== base[key])
  const dirty = changed.length > 0
  // The browser asks before people close the tab, reload, or go to another site.
  useEffect(() => {
    if (!dirty) return
    const ask = (event: BeforeUnloadEvent): void => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [dirty])
  return (
    <form
      aria-label="Settings"
      className="mx-auto flex max-w-2xl flex-col gap-6 p-4 md:p-8"
      onSubmit={(event) => {
        event.preventDefault()
        setBase(now)
      }}
    >
      <Heading level={1} size="h3" ref={title}>
        Settings
      </Heading>
      <Field>
        <FieldLabel>Company name</FieldLabel>
        <Input value={now.company} onChange={(event) => setNow({ ...now, company: event.target.value })} />
      </Field>
      <Field>
        <FieldLabel>Help address</FieldLabel>
        <Input type="email" value={now.help} onChange={(event) => setNow({ ...now, help: event.target.value })} />
        <FieldDescription>People write to this address when they need a person.</FieldDescription>
      </Field>
      <ActionBar aria-label="Unsaved changes" open={dirty} finalFocus={title}>
        <ActionBarMessage>{changed.length === 1 ? '1 change is not saved' : `${changed.length} changes are not saved`}</ActionBarMessage>
        <ActionBarDescription>{changed.map((key) => names[key]).join(', ')}</ActionBarDescription>
        <ActionBarActions>
          <Button type="submit">Save changes</Button>
          <Button variant="secondary" onClick={() => setNow(base)}>
            Discard
          </Button>
        </ActionBarActions>
      </ActionBar>
    </form>
  )
}

/** Whether the browser would ask before it leaves the page. */
const asks = (): boolean => !window.dispatchEvent(new Event('beforeunload', { cancelable: true }))

/** A form that people save as a whole. It also asks before they leave the page. */
export const UnsavedChanges = meta.story({
  name: 'Unsaved changes',
  render: () => <Settings />,
  play: async ({ canvas }) => {
    const help = canvas.getByRole('textbox', { name: 'Help address' })
    await expect(canvas.queryByRole('region', { name: 'Unsaved changes' })).toBeNull()
    await expect(asks()).toBe(false)
    await userEvent.type(help, '.org')
    await expect(canvas.getByRole('region', { name: 'Unsaved changes' })).toHaveTextContent('1 change is not saved')
    await expect(asks()).toBe(true)
    // Enter in a field saves, as in every form. The focus was not in the bar, so it stays.
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('region', { name: 'Unsaved changes' })).toBeNull()
    await expect(help).toHaveFocus()
    await expect(asks()).toBe(false)
    await userEvent.type(help, '.uk')
    await userEvent.type(canvas.getByRole('textbox', { name: 'Company name' }), ' Ltd')
    await expect(canvas.getByRole('region', { name: 'Unsaved changes' })).toHaveTextContent('2 changes are not saved')
  },
})

/** The bar names an email. Its subject comes from outside, so it goes through `UntrustedText`, and never into the message in capitals. */
export const WithSubject = meta.story({
  name: 'With the subject of an email',
  render: function Subject() {
    const title = useRef<HTMLHeadingElement>(null)
    return (
      <div className="flex flex-col gap-6 p-4 md:p-8">
        <Heading level={1} size="h3" ref={title}>
          Quarantine
        </Heading>
        <ActionBar aria-label="Selected email" open finalFocus={title}>
          <ActionBarMessage>1 email selected</ActionBarMessage>
          <ActionBarDescription>
            <UntrustedText text={hostile.subject} maxLength={80} />
          </ActionBarDescription>
          <ActionBarActions>
            <Button>Keep in quarantine</Button>
            <Button variant="secondary">Release</Button>
          </ActionBarActions>
        </ActionBar>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'Selected email' })).toHaveTextContent('<img src=x')
    await expect(canvasElement.querySelector('img')).toBeNull()
  },
})

/** In an app made for phones. The bar stands above `BottomNav`, and the actions under the message. */
export const OnPhone = meta.story({
  name: 'On a phone, with BottomNav',
  globals: atWidth.narrow,
  render: () => (
    <div className="flex min-h-svh flex-col">
      <Queue rows={twenty} initial={['4701', '4702']} />
      <BottomNav className="mx-2 mt-auto">
        <BottomNavItem href="/report" icon={<FlagIcon size={20} />}>
          Report
        </BottomNavItem>
        <BottomNavItem href="/quarantine" icon={<InboxIcon size={20} />} active>
          Queue
        </BottomNavItem>
        <BottomNavItem href="/settings" icon={<SettingsIcon size={20} />}>
          Settings
        </BottomNavItem>
      </BottomNav>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' })
    await waitFor(() => expect(nav.getBoundingClientRect().top - bar(canvasElement).getBoundingClientRect().bottom).toBeCloseTo(12, 0))
    const words = messageBox(canvasElement)
    await expect(slot(canvasElement, 'action-bar-actions')?.getBoundingClientRect().top).toBeGreaterThan(words.bottom)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same bar in the dark mode. */
export const Dark = meta.story({
  name: 'Dark',
  globals: onMidnight.wide,
  render: () => <Queue initial={twoSelected} />,
  play: async ({ canvasElement }) => expectMeasures(bar(canvasElement), { fill: '#141414' }),
})

/** Goes through 20 rows with Tab. Each row is fully visible above the bar, and Tab reaches the bar last. */
async function tabThroughRows({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  canvas.getByRole('checkbox', { name: 'All on this page' }).focus()
  for (const { id } of twenty) {
    await userEvent.tab()
    const box = canvas.getByRole('checkbox', { name: `Select ${id}` })
    await expect(box).toHaveFocus()
    const row = canvas.getByRole('row', { name: new RegExp(id) })
    await waitFor(async () => {
      const { top, bottom } = row.getBoundingClientRect()
      await expect(top).toBeGreaterThanOrEqual(0)
      await expect(bottom).toBeLessThanOrEqual(bar(canvasElement).getBoundingClientRect().top)
    })
  }
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Move to quarantine' })).toHaveFocus()
}
export const FocusNarrow = meta.story({
  name: 'A focused row is visible at 320px',
  tags: ['test-only'],
  globals: atWidth.narrow,
  render: () => <Queue rows={twenty} initial={['4701']} />,
  play: tabThroughRows,
})
export const FocusWide = meta.story({
  name: 'A focused row is visible at 1280px',
  tags: ['test-only'],
  globals: atWidth.wide,
  render: () => <Queue rows={twenty} initial={['4701']} />,
  play: tabThroughRows,
})

/** The content above keeps its place when the bar comes and goes. */
export const NothingMoves = meta.story({
  name: 'Nothing above it moves',
  tags: ['test-only'],
  globals: atWidth.wide,
  render: () => <Queue rows={twenty} />,
  play: async ({ canvas }) => {
    const places = (): number[] => canvas.getAllByRole('row').map((row) => row.getBoundingClientRect().top)
    const first = canvas.getByRole('checkbox', { name: 'Select 4701' })
    const before = places()
    await userEvent.click(first)
    await expect(canvas.getByRole('region', { name: 'Selected emails' })).toBeVisible()
    await expect(places()).toEqual(before)
    await userEvent.click(first)
    await expect(canvas.queryByRole('region', { name: 'Selected emails' })).toBeNull()
    await expect(places()).toEqual(before)
  },
})

/** The buttons go away with the bar, so the title of the page gets the focus. */
export const FocusAfterAction = meta.story({
  name: 'The focus after an action',
  tags: ['test-only'],
  render: () => <Queue initial={twoSelected} />,
  play: async ({ canvas }) => {
    const title = canvas.getByRole('heading', { name: '5 decisions wait for you' })
    // With the keyboard, and with the mouse: Safari gives a pressed button no focus.
    canvas.getByRole('button', { name: 'Release' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(title).toHaveFocus())
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select 4713' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Move to quarantine' }))
    await waitFor(() => expect(title).toHaveFocus())
  },
})

/** Typing changes nothing in the message, so it is read once. Two quick changes are read as one. */
export const ReadOnce = meta.story({
  name: 'The message is read once',
  tags: ['test-only'],
  render: () => <Settings />,
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status')
    const read: string[] = []
    const observer = new MutationObserver(() => {
      if (status.textContent) read.push(status.textContent)
    })
    observer.observe(status, { childList: true, characterData: true, subtree: true })
    const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
    const help = canvas.getByRole('textbox', { name: 'Help address' })
    // Longer than the pause before the message is read, with keys before and after it.
    await userEvent.type(help, '.example.org', { delay: 150 })
    await pause(1300)
    await expect(read).toEqual(['1 change is not saved'])
    await userEvent.type(canvas.getByRole('textbox', { name: 'Company name' }), ' Ltd')
    await expect(read).toHaveLength(1)
    await pause(1300)
    await expect(read).toEqual(['1 change is not saved', '2 changes are not saved'])
    // Gone with the bar, so nobody hears it later.
    await userEvent.click(canvas.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(status).toBeEmptyDOMElement())
    await pause(1300)
    await expect(read).toHaveLength(2)
    observer.disconnect()
  },
})
