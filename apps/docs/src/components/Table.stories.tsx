import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { UntrustedText } from 'minerva-ui-lib/security'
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

async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('table', { name: 'Reported emails, invented data' })).toBeVisible()
  await expect(canvas.getAllByRole('columnheader').map((h) => h.getAttribute('scope'))).toEqual(['col', 'col', 'col'])
  // It fits, so it is no stop for the keyboard.
  await expect(canvas.queryByRole('group')).toBeNull()
}

/** Things with the same details, to compare or go through. Numbers stand at the end of their column. */
export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card p-4 shadow-card">
        <Table>
          <TableCaption>Reported emails, invented data</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-end">Reports</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {emails.map((email) => (
              <TableRow key={email.subject}>
                <TableCell>
                  <UntrustedText text={email.subject} />
                </TableCell>
                <TableCell>{email.state}</TableCell>
                <TableCell className="text-end tabular-nums">{email.reports}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Total</TableCell>
              <TableCell className="text-end tabular-nums">5</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** When people pick rows to do something with them. The checkbox says it too, because the fill alone is easy to miss. */
export const Selected = meta.story({
  name: 'Selected row',
  render: () => (
    <div className="p-4">
      <div className="rounded-xl bg-card p-4 shadow-card">
        <Table>
          <TableCaption>Reported emails, invented data</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>
                <span className="sr-only">Select</span>
              </TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-end">Reports</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {emails.map((email, i) => (
              <TableRow key={email.subject} data-selected={i === 0}>
                <TableCell>
                  <Checkbox defaultChecked={i === 0} aria-label={`Select ${email.subject}`} />
                </TableCell>
                <TableCell>
                  <UntrustedText text={email.subject} />
                </TableCell>
                <TableCell>{email.state}</TableCell>
                <TableCell className="text-end tabular-nums">{email.reports}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>Total</TableCell>
              <TableCell className="text-end tabular-nums">5</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  ),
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

/** More columns than there is room for. Tab stops on the table, and the arrow keys scroll it. */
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

/** When you set the widths yourself. Long headings have a short form for narrow places, such as a phone. */
export const Fixed = meta.story({
  name: 'Fixed widths',
  render: () => (
    <div className="max-w-xl p-4">
      <Table layout="fixed" aria-label="Bookings by week">
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Week of</TableHead>
            <TableHead short="Sched." className="text-end">
              Scheduled
            </TableHead>
            <TableHead short="Canc." className="text-end">
              Cancelled
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Oct 12</TableCell>
            <TableCell className="text-end tabular-nums">16</TableCell>
            <TableCell className="text-end tabular-nums">0</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Oct 19</TableCell>
            <TableCell className="text-end tabular-nums">18</TableCell>
            <TableCell className="text-end tabular-nums">1</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
})

/** The same table in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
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
  tags: ['test-only'],
  render: () => (
    <div className="flex flex-col gap-8 p-4">
      <div className="w-69">
        <Weeks />
      </div>
      <div className="w-69">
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
