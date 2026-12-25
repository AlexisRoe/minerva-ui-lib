import { Bar, BarChart, type ChartDatasets, ChartFigure, LineChart, SmallMultiples, Sparkline } from 'minerva-ui-lib/components/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { StatCard, StatCardContent, StatCardDescription, StatCardHeader, StatCardTitle, StatCardValue } from 'minerva-ui-lib/minerva/stat-card'
import type { ReactElement } from 'react'
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Chart',
  component: ChartFigure,
  parameters: { layout: 'padded', grounds: ['paper', 'night'] },
  // The sizes of the page, at every width.
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-3xl">
        <Story />
      </div>
    ),
  ],
})

/* Invented figures of an invented company. */
const year = Array.from({ length: 12 }, (_, month) => `2026-${String(month + 1).padStart(2, '0')}`)
const kinds = [
  { name: 'Fake sign-in page', values: [4, 5, 5, 6, 7, 8, 8, 8, 9, 11, 12, 13] },
  { name: 'False invoice', values: [5, 4, 5, 4, 5, 4, 4, 5, 4, 5, 4, 5] },
  { name: 'Fake delivery notice', values: [2, 2, 1, 2, 2, 2, 3, 2, 3, 4, 7, 11] },
  { name: 'Someone posing as a manager', values: [2, 1, 2, 2, 2, 2, 1, 2, 2, 3, 2, 2] },
] as const
const six: ChartDatasets = [
  { name: 'Fake sign-in page', values: [14, 15, 15, 16, 17, 18, 18, 18, 19, 21, 22, 23] },
  { name: 'False invoice', values: [12, 11, 12, 11, 13, 12, 12, 14, 13, 14, 15, 16] },
  { name: 'Fake delivery notice', values: [2, 2, 1, 2, 2, 2, 3, 2, 3, 4, 7, 11] },
  { name: 'Someone posing as a manager', values: [5, 4, 6, 5, 7, 6, 8, 7, 8, 7, 9, 8] },
  { name: 'Prize or refund', values: [9, 9, 8, 8, 7, 7, 6, 6, 5, 4, 4, 3] },
  { name: 'Parcel fee by text message', values: [0, 0, 0, 1, 1, 0, 1, 2, 2, 1, 2, 1] },
]

/** Compares this year with the last one. The names stand at the lines, so nobody has to look up a colour. */
export const Comparison = meta.story({
  name: 'Compared with an earlier period',
  render: () => (
    <ChartFigure title="Twice as many people report as a year ago" subtitle="Employees who reported at least one email, of 100, per month">
      <LineChart
        points={year}
        pointName="Month"
        datasets={[
          { name: 'This year', values: [18, 19, 21, 20, 24, 26, 25, 24, 29, 32, 34, 36] },
          { name: 'Last year', values: [12, 12, 13, 13, 14, 15, 14, 14, 16, 17, 17, 18], earlier: true },
        ]}
      />
    </ChartFigure>
  ),
  play: async ({ canvas, canvasElement }) => {
    const title = 'Twice as many people report as a year ago'
    await expect(canvas.getByRole('figure', { name: title })).toBeVisible()
    const slider = canvas.getByRole('slider', { name: title })
    const last = 'December 2026: This year 36, Last year 18.'
    await expect(slider).toHaveAttribute('aria-valuetext', last)
    // The sentence on the screen is the one screen readers hear.
    await expect(canvas.getByText(last)).toBeVisible()

    // One stop for Tab, then every month with the arrow keys, Home and End.
    await userEvent.tab()
    await expect(slider).toHaveFocus()
    // The arrow keys themselves need a real keyboard: packages/ui/tests/browser/chart-media.test.tsx.
    await fireEvent.change(slider, { target: { value: '0' } })
    await expect(slider).toHaveAttribute('aria-valuetext', 'January 2026: This year 18, Last year 12.')
    await expect(canvas.getByText('January 2026: This year 18, Last year 12.')).toBeVisible()

    await fireEvent.change(slider, { target: { value: '11' } })

    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Show the numbers' })
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const table = await canvas.findByRole('table', { name: title })
    await expect(within(table).getAllByRole('row')).toHaveLength(13)
    await expect(within(table).getByRole('row', { name: /December 2026/ })).toHaveTextContent('December 20263618')
    await userEvent.keyboard('{Enter}')
    button.blur()
    await expect(canvasElement.querySelectorAll('[data-slot=chart-line]')).toHaveLength(2)
  },
})

/** Shows whether a goal is reached. The goal is always a dashed line. */
export const Goal = meta.story({
  name: 'With a goal',
  render: () => (
    <ChartFigure title="Answers now arrive within the goal of 4 hours" subtitle="Hours until half of the reports had an answer">
      <LineChart
        points={year}
        pointName="Month"
        datasets={[{ name: 'Time to an answer', values: [9.5, 9, 8.2, 8.6, 7.4, 6.8, 7.2, 7, 5.6, 4.9, 4.2, 3.8] }]}
        goal={4}
        format={{ style: 'unit', unit: 'hour', unitDisplay: 'long' }}
      />
    </ChartFigure>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('slider')).toHaveAttribute('aria-valuetext', 'December 2026: 3.8 hours. The goal is 4 hours.')
    await expect(canvasElement.querySelector('[data-slot=chart-goal]')).toHaveAttribute('stroke-dasharray')
  },
})

/** Up to six kinds in one drawing. Each has a colour and a mark. Often `SmallMultiples` is easier to read. */
export const SixDatasets = meta.story({
  name: 'Six datasets',
  render: () => (
    <ChartFigure title="Fake sign-in pages stay the most common attack" subtitle="Attacks found per month, by kind">
      <LineChart points={year} pointName="Month" datasets={six} />
    </ChartFigure>
  ),
  play: async ({ canvasElement }) => {
    const looks = [...canvasElement.querySelectorAll<SVGElement>('[data-slot=chart-line]')].map(({ dataset }) => dataset.look)
    await expect(new Set(looks).size).toBe(6)
  },
})

/** Compares a few points for one dataset. */
export const Bars = meta.story({
  name: 'Bars',
  render: () => (
    <ChartFigure title="December had the most reports" subtitle="Reported emails per month, all teams">
      <BarChart points={year.slice(6)} pointName="Month" datasets={[{ name: 'Reports', values: [70, 69, 84, 92, 97, 101] }]} />
    </ChartFigure>
  ),
  play: async ({ canvas, canvasElement }) => {
    await fireEvent.change(canvas.getByRole('slider'), { target: { value: '0' } })
    await expect(canvas.getByRole('slider')).toHaveAttribute('aria-valuetext', 'July 2026: 70.')
    await fireEvent.change(canvas.getByRole('slider'), { target: { value: '5' } })
    await expect(canvasElement.querySelectorAll('[data-slot=chart-bar]')).toHaveLength(6)
  },
})

/** Compares several datasets side by side. The marks above the bars are the ones of the key. */
export const BarsSideBySide = meta.story({
  name: 'Bars side by side',
  render: () => (
    <ChartFigure title="Every kind but one became more common" subtitle="Attacks found per quarter, by kind">
      <BarChart
        points={['Q1', 'Q2', 'Q3', 'Q4']}
        pointName="Quarter"
        datasets={[
          { name: 'Fake sign-in page', values: [14, 21, 25, 36] },
          { name: 'False invoice', values: [14, 13, 13, 14] },
          { name: 'Fake delivery notice', values: [5, 6, 8, 22] },
          { name: 'Someone posing as a manager', values: [5, 6, 5, 7] },
          { name: 'Prize or refund', values: [9, 8, 6, 4] },
          { name: 'Parcel fee by text message', values: [2, 3, 5, 8] },
        ]}
      />
    </ChartFigure>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-slot=chart-bar]')).toHaveLength(24)
  },
})

/** A chart about states takes the colours of the states, here also in the order of the work. */
export const States = meta.story({
  name: 'About states',
  render: () => (
    <ChartFigure title="Most messages are sent at the first try" subtitle="Messages to reporters per week">
      <BarChart
        points={['2026-12-07', '2026-12-14', '2026-12-21']}
        pointName="Week from"
        datasets={[
          { name: 'Sent', values: [41, 44, 52], state: 'success' },
          { name: 'Waiting', values: [6, 3, 8], state: 'warning' },
          { name: 'Failed', values: [2, 1, 0], state: 'error' },
        ]}
      />
    </ChartFigure>
  ),
  play: async ({ canvas, canvasElement }) => {
    const looks = [...canvasElement.querySelectorAll<SVGElement>('[data-slot=chart-bar]')].slice(0, 3).map(({ dataset }) => dataset.look)
    await expect(looks).toEqual(['success', 'warning', 'error'])
    await expect(canvas.getByRole('slider')).toHaveAttribute('aria-valuetext', 'December 21, 2026: Sent 52, Waiting 8, Failed 0.')
  },
})

/** Each kind in its own drawing, all on one scale. Any number of kinds, and no colour to look up. */
export const Kinds = meta.story({
  name: 'One drawing for each kind',
  render: () => (
    <ChartFigure title="Fake delivery notices rose before the holidays" subtitle="Attacks found per month, by kind. All four on the same scale.">
      <SmallMultiples points={year} pointName="Month" datasets={kinds} />
    </ChartFigure>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole('slider', { name: 'Fake sign-in page' })
    const third = canvas.getByRole('slider', { name: 'Fake delivery notice' })
    await expect(third).toHaveAttribute('aria-valuetext', 'December 2026: 11.')
    // The same month in all of them.
    await userEvent.tab()
    await expect(first).toHaveFocus()
    await fireEvent.change(first, { target: { value: '0' } })
    await expect(first).toHaveAttribute('aria-valuetext', 'January 2026: 4.')
    await expect(third).toHaveAttribute('aria-valuetext', 'January 2026: 2.')
    await fireEvent.change(first, { target: { value: '11' } })
    first.blur()
  },
})

const teams = [
  { name: 'Finance', people: 24, share: 63, lesson: undefined },
  { name: 'Operations', people: 31, share: 42, lesson: 'Links in emails' },
  { name: 'Sales', people: 28, share: 39, lesson: 'Links in emails' },
  { name: 'Support', people: 19, share: 58, lesson: undefined },
  { name: 'Three small teams, together', people: 9, share: 56, lesson: undefined },
]

/** Compares teams in a table. The number stands beside its bar, and the line below the headline explains the mark. */
export const InTable = meta.story({
  name: 'Bars in a table',
  render: () => (
    <ChartFigure
      title="Two teams would gain most from a short lesson"
      subtitle="People who reported the last test email. The upright line marks the whole company: 50%."
    >
      <Table aria-label="Test emails reported, by team" layout="fixed">
        <TableHeader>
          <TableRow>
            <TableHead>Team</TableHead>
            <TableHead short="Share">Test reported</TableHead>
            <TableHead short="Lesson">Next lesson</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {teams.map(({ name, people, share, lesson }) => (
            <TableRow key={name}>
              <TableCell>
                {name}
                <span className="block text-caption text-muted-foreground">{people} people</span>
              </TableCell>
              <TableCell>
                <span className="font-mono">{share}%</span>
                <Bar value={share} mark={50} />
              </TableCell>
              <TableCell>{lesson ?? 'None due'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartFigure>
  ),
  play: async ({ canvasElement }) => {
    const bars = [...canvasElement.querySelectorAll('[data-slot=bar]')]
    const shares = bars.map((bar) => {
      const filled = bar.querySelector('[data-slot=bar-value]')?.getBoundingClientRect().width ?? 0
      return Math.round((filled / bar.getBoundingClientRect().width) * 100)
    })
    await expect(shares).toEqual(teams.map(({ share }) => share))
  },
})

function Step({ name, count, children }: { name: string; count: number; children?: ReactElement | undefined }): ReactElement {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <Text size="label" render={<span />}>
          {name}
        </Text>
        <Text size="data" render={<span />} className="shrink-0">
          {count} · {Math.round((count / 912) * 100)}%
        </Text>
      </div>
      <Bar value={count} max={912} />
      {children}
    </li>
  )
}

/** The steps from a report to its result, as a list. The names step in, but every bar starts at the same edge. */
export const Flow = meta.story({
  name: 'From report to result',
  render: () => (
    <ChartFigure title="Most reports are not an attack, and that is fine" subtitle="Where 912 reports ended up in 2026">
      <ul className="flex list-none flex-col gap-3">
        <Step name="Reported" count={912} />
        <Step name="Answered" count={891}>
          <ul className="mt-3 flex list-none flex-col gap-3 [&_span:first-child]:pl-4">
            <Step name="Attack found" count={214}>
              <ul className="mt-3 flex list-none flex-col gap-3 [&_span:first-child]:pl-8">
                <Step name="Removed from every inbox" count={198} />
              </ul>
            </Step>
            <Step name="Unwanted, such as advertising" count={326} />
            <Step name="No sign of an attack found" count={351} />
          </ul>
        </Step>
        <Step name="Still waiting for an answer" count={21} />
      </ul>
    </ChartFigure>
  ),
  play: async ({ canvasElement }) => {
    const starts = [...canvasElement.querySelectorAll('[data-slot=bar]')].map((bar) => Math.round(bar.getBoundingClientRect().left))
    await expect(starts).toHaveLength(7)
    await expect(new Set(starts).size).toBe(1)
  },
})

/** The direction of a key figure at a glance. The card says in words what counts. */
export const InCard = meta.story({
  name: 'Small line in a card',
  render: () => (
    <StatCard className="max-w-sm">
      <StatCardHeader>
        <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
        <StatCardDescription>By all teams, more each month since August</StatCardDescription>
      </StatCardHeader>
      <StatCardContent className="grid grid-cols-2 items-center">
        <StatCardValue className="not-last:border-b-0 not-last:pb-0">912</StatCardValue>
        <Sparkline values={[58, 61, 66, 64, 72, 78, 70, 69, 84, 92, 97, 101]} />
      </StatCardContent>
    </StatCard>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-slot=sparkline] line')).toHaveLength(11)
  },
})

/** While the figures are on their way. The headline names the topic, because the message is not known yet. */
export const Loading = meta.story({
  render: () => <ChartFigure status="loading" title="People who report" subtitle="Employees who reported at least one email, of 100, per month" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading the chart')
    await expect(canvas.getByRole('figure')).toHaveAttribute('aria-busy', 'true')
  },
})

/** Before the first figure. `reason` says when there will be one. A chart without any figure shows the same by itself. */
export const Nothing = meta.story({
  name: 'Nothing yet',
  render: () => (
    <ChartFigure
      status="empty"
      title="People who report"
      subtitle="Employees who reported at least one email, of 100, per month"
      reason="The chart starts with the first reported email. No reports does not mean no attacks."
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No figures yet')).toBeVisible()
  },
})

/** For a group so small that a figure could point to one person. Your server leaves the figures out, and says so. */
export const Private = meta.story({
  name: 'Hidden for privacy',
  render: () => <ChartFigure status="private" title="People who report in Purchasing" subtitle="Employees who reported at least one email, per month" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Hidden for privacy')).toBeVisible()
    await expect(canvas.queryByRole('slider')).toBeNull()
  },
})

const retry = fn()
/** The figures did not arrive. Offer to load them again. */
export const Failed = meta.story({
  name: 'Not loaded',
  render: () => (
    <ChartFigure status="failed" onRetry={retry} title="People who report" subtitle="Employees who reported at least one email, of 100, per month" />
  ),
  play: async ({ canvas }) => {
    retry.mockClear()
    await expect(canvas.getByRole('alert')).toHaveTextContent('The chart could not be loaded')
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(retry).toHaveBeenCalledOnce()
  },
})

/** Seven arrived from a server, though the type allows six. The table takes the place of the drawing and says why. */
export const TooMany = meta.story({
  name: 'More than six datasets',
  render: () => (
    <ChartFigure title="Reports by team" subtitle="Reported emails per month">
      <LineChart
        points={year.slice(9)}
        pointName="Month"
        datasets={
          ['Finance', 'Legal', 'Marketing', 'Operations', 'Purchasing', 'Sales', 'Support'].map((name, at) => ({
            name,
            values: [at, at + 2, 9 - at],
          })) as unknown as ChartDatasets
        }
      />
    </ChartFigure>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/A chart can show 6 datasets at most, and these are 7/)).toBeVisible()
    await expect(canvas.queryByRole('slider')).toBeNull()
    await expect(canvas.getAllByRole('columnheader').map(({ textContent }) => textContent)).toEqual([
      'Month',
      'Finance',
      'Legal',
      'Marketing',
      'Operations',
      'Purchasing',
      'Sales',
      'Support',
    ])
  },
})

export const ComparisonDark = Comparison.extend({ name: 'Dark', globals: { ground: 'night' } })
export const GoalDark = Goal.extend({ name: 'With a goal, dark', tags: ['test-only'], globals: { ground: 'night' } })
export const SixDatasetsDark = SixDatasets.extend({ name: 'Six datasets, dark', tags: ['test-only'], globals: { ground: 'night' } })
export const BarsSideBySideDark = BarsSideBySide.extend({ name: 'Bars side by side, dark', tags: ['test-only'], globals: { ground: 'night' } })
export const KindsDark = Kinds.extend({ name: 'One drawing for each kind, dark', tags: ['test-only'], globals: { ground: 'night' } })
export const InTableDark = InTable.extend({ name: 'Bars in a table, dark', tags: ['test-only'], globals: { ground: 'night' } })
export const German = Goal.extend({
  name: 'In German',
  tags: ['test-only'],
  globals: { language: 'de' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Dezember 2026: 3,8 Stunden. Das Ziel ist 4 Stunden.')
    await expect(canvas.getByRole('button', { name: 'Zahlen anzeigen' })).toBeVisible()
  },
})

const odd = (values: readonly (number | null)[]): ReactElement => (
  <ChartFigure title="Odd figures" subtitle="As a server might send them">
    <LineChart points={year.slice(0, values.length)} pointName="Month" datasets={[{ name: 'Reports', values }]} />
    <BarChart points={year.slice(0, values.length)} pointName="Month" datasets={[{ name: 'Reports', values }]} />
    <Sparkline values={values} />
  </ChartFigure>
)
const check = async (canvasElement: HTMLElement, last: string | undefined): Promise<void> => {
  const canvas = within(canvasElement)
  if (last === undefined) await expect(canvas.getAllByText('No figures yet')).toHaveLength(2)
  else for (const slider of canvas.getAllByRole('slider')) await expect(slider).toHaveAttribute('aria-valuetext', last)
  await expect(canvasElement.innerHTML).not.toMatch(/NaN|Infinity/)
  await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
}

export const NoValues = meta.story({
  name: 'No values',
  tags: ['test-only'],
  render: () => odd([]),
  play: ({ canvasElement }) => check(canvasElement, undefined),
})

export const OneValue = meta.story({
  name: 'One value',
  tags: ['test-only'],
  render: () => odd([7]),
  play: ({ canvasElement }) => check(canvasElement, 'January 2026: 7.'),
})

export const AllZero = meta.story({
  name: 'Only zeros',
  tags: ['test-only'],
  render: () => odd([0, 0, 0, 0]),
  play: ({ canvasElement }) => check(canvasElement, 'April 2026: 0.'),
})

export const AllEqual = meta.story({
  name: 'Equal values',
  tags: ['test-only'],
  render: () => odd([5, 5, 5, 5]),
  play: ({ canvasElement }) => check(canvasElement, 'April 2026: 5.'),
})

export const Negative = meta.story({
  name: 'Negative values',
  tags: ['test-only'],
  render: () => odd([4, -2, 3, -6, 8, -1]),
  play: ({ canvasElement }) => check(canvasElement, 'June 2026: -1.'),
})

export const Gaps = meta.story({
  name: 'Gaps',
  tags: ['test-only'],
  render: () => odd([3, 4, null, 6, null, Number.NaN, 5, 7]),
  play: ({ canvasElement }) => check(canvasElement, 'August 2026: 7.'),
})

export const Huge = meta.story({
  name: 'Very large numbers',
  tags: ['test-only'],
  render: () => odd([1_250_000, 98_000_000, 412_345_678]),
  play: ({ canvasElement }) => check(canvasElement, 'March 2026: 412,345,678.'),
})

/** Turns the reading direction around, so that a name looks like another one. */
const OVERRIDE = String.fromCodePoint(0x202e)
const domain = 'invoice-department.accounting.very-long-subdomain.example.com'
/** Names that come from outside, far too long and with a hidden character. */
export const LongNames = meta.story({
  name: 'Long and hostile names',
  tags: ['test-only'],
  render: () => (
    <div className="flex flex-col gap-10">
      <ChartFigure title="Two long names" subtitle="Reports by domain">
        <LineChart
          points={year}
          pointName="Month"
          datasets={[
            { name: domain, values: [1, 2, 3, 2, 4, 5, 4, 6, 5, 7, 6, 8] },
            { name: `other.${domain}`, values: [1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7] },
          ]}
        />
      </ChartFigure>
      <ChartFigure title="Six long names" subtitle="Reports by domain">
        <LineChart
          points={year}
          pointName="Month"
          datasets={
            six.map(({ values }, at) => ({ name: at === 1 ? `invoice${OVERRIDE}fdp.example.com` : `${at}.${domain}`, values })) as unknown as ChartDatasets
          }
        />
      </ChartFigure>
      <ChartFigure title="Long names of points" subtitle="Reports by domain">
        <BarChart
          points={[domain, `a.${domain}`, `b.${domain}`]}
          pointName="Domain"
          datasets={[
            { name: domain, values: [3, 2, 1] },
            { name: `other.${domain}`, values: [1, 2, 3] },
          ]}
        />
      </ChartFigure>
      <ChartFigure title="Kinds with long names" subtitle="Reports by domain">
        <SmallMultiples
          points={[domain, 'b']}
          pointName="Domain"
          datasets={[
            { name: domain, values: [3, 2] },
            { name: 'b', values: [1, 2] },
          ]}
        />
      </ChartFigure>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
    await expect(canvasElement.innerHTML).not.toContain(OVERRIDE)
    await expect(canvas.getAllByRole('slider')[1]?.getAttribute('aria-valuetext')).toContain('U+202E')
  },
})

export const LongNamesNarrow = LongNames.extend({ name: 'Long names at 320px', globals: { viewport: { value: 'w320' } } })

/** A finger or a mouse lands on the point below it, also near the edges. */
export const Pointer = meta.story({
  name: 'With a pointer',
  tags: ['test-only'],
  render: () => (
    <ChartFigure title="Reports" subtitle="Per month">
      <LineChart points={year} pointName="Month" datasets={[kinds[0]]} />
    </ChartFigure>
  ),
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider')
    const { left, top, width } = slider.getBoundingClientRect()
    const [press, release] = ['MouseLeft>', '/MouseLeft'].map((key) => `[${key}]`) as [string, string]
    for (const [share, words] of [
      [0.01, 'January 2026: 4.'],
      [0.08, 'January 2026: 4.'],
      [0.46, 'June 2026: 8.'],
      [0.99, 'December 2026: 13.'],
    ] as const) {
      await userEvent.pointer([
        { keys: press, target: slider, coords: { clientX: left + width * share, clientY: top + 20 } },
        { keys: release, target: slider },
      ])
      await expect(slider).toHaveAttribute('aria-valuetext', words)
    }
  },
})
