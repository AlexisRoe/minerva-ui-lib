import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Table',
  component: Table,
  parameters: { grounds: ['paper', 'night'] },
})

const emails = [
  { subject: 'Your parcel is waiting', state: 'In quarantine', reports: 4 },
  { subject: 'Invoice for March, please pay today to avoid a late fee', state: 'Released', reports: 1 },
]

function Emails({ select = false }: { select?: boolean }) {
  return (
    <div className="p-4">
      <div className="rounded-xl bg-card p-4 shadow-card">
        <Table>
          <TableCaption>Reported emails, invented data</TableCaption>
          <TableHeader>
            <TableRow>
              {select && (
                <TableHead>
                  <span className="sr-only">Select</span>
                </TableHead>
              )}
              <TableHead>Subject</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-end">Reports</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {emails.map((email, i) => (
              <TableRow key={email.subject} data-selected={select && i === 0}>
                {select && (
                  <TableCell>
                    <Checkbox defaultChecked={i === 0} aria-label={`Select ${email.subject}`} />
                  </TableCell>
                )}
                <TableCell>{email.subject}</TableCell>
                <TableCell>{email.state}</TableCell>
                <TableCell className="text-end tabular-nums">{email.reports}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={select ? 3 : 2}>Total</TableCell>
              <TableCell className="text-end tabular-nums">5</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  )
}

async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('table', { name: 'Reported emails, invented data' })).toBeVisible()
  await expect(canvas.getAllByRole('columnheader').map((h) => h.getAttribute('scope'))).toEqual(['col', 'col', 'col'])
  // It fits, so it is no stop for the keyboard.
  await expect(canvas.queryByRole('group')).toBeNull()
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Emails />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Emails />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The checkbox shows the selection, as well as the fill of the row. */
export const Selected = meta.story({
  name: 'Selected row',
  render: () => <Emails select />,
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole('row', { name: /Your parcel/ })
    await expect(row).toHaveAttribute('data-selected')
    await expect(within(row).getByRole('checkbox')).toBeChecked()
    // As strong as hover, so a row under the pointer never stands out more than a selected one.
    const probe = document.createElement('div')
    probe.className = 'bg-accent'
    canvasElement.append(probe)
    const fill = getComputedStyle(probe).backgroundColor
    probe.remove()
    await waitFor(() => expect(getComputedStyle(row).backgroundColor).toBe(fill))
  },
})

/** Too wide for its place: Tab stops on the table, and the arrow keys scroll it. */
export const Wide = meta.story({
  name: 'Wider than its place',
  render: () => (
    <div className="w-60 p-4">
      <Table aria-label="Reports by weekday">
        <TableHeader>
          <TableRow>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
              <TableHead key={day}>{day}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            {[4, 2, 7, 1, 3].map((n) => (
              <TableCell key={n}>{n}</TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = await within(canvasElement).findByRole('group', { name: 'Table, scrolls sideways' })
    await userEvent.tab()
    await expect(box).toHaveFocus()
    // Scrolling itself is the browser's work, and a simulated key does not start it.
    await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth)
  },
})

function Weeks({ short = false }: { short?: boolean }) {
  return (
    <Table layout="fixed" aria-label="Bookings by week">
      <TableHeader>
        <TableRow>
          <TableHead className="w-20">Week of</TableHead>
          <TableHead short={short ? 'Sched.' : undefined} className="text-end">
            Scheduled
          </TableHead>
          <TableHead short={short ? 'Done' : undefined} className="text-end">
            Completed
          </TableHead>
          <TableHead short={short ? 'Canc.' : undefined} className="text-end">
            Cancelled
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          ['Oct 12', 16, 15, 0],
          ['Oct 19', 18, 16, 1],
        ].map(([week, ...numbers]) => (
          <TableRow key={week}>
            <TableCell>{week}</TableCell>
            {numbers.map((number, i) => (
              <TableCell key={`${week}-${i + 1}`} className="text-end tabular-nums">
                {number}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** The first column is 80px, the others share the rest. A heading without room ends in "…", or shows its short form. */
export const FixedWidths = meta.story({
  name: 'Fixed widths, long and short headings',
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <div className="w-68">
        <Weeks />
      </div>
      <div className="w-68">
        <Weeks short />
      </div>
      <div className="max-w-xl">
        <Weeks short />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Screen readers get the full words in every table.
    await expect(canvas.getAllByRole('columnheader', { name: 'Scheduled' })).toHaveLength(3)
    const heads = canvas.getAllByRole('columnheader').slice(0, 4)
    await expect(heads.map((head) => Math.round(head.getBoundingClientRect().width))).toEqual([80, 64, 64, 64])
    const [cut] = canvas.getAllByText('Scheduled')
    await expect(cut?.scrollWidth).toBeGreaterThan(cut?.clientWidth ?? 0)
    const [short, roomy] = canvas.getAllByText('Sched.')
    await expect(short).toBeVisible()
    await expect(short?.scrollWidth).toBe(short?.clientWidth)
    if (window.innerWidth > 640) await expect(roomy).not.toBeVisible()
    // None of them scrolls sideways.
    await expect(canvas.queryByRole('group')).toBeNull()
  },
})
