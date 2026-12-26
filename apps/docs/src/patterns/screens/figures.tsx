/* What the three screens with figures share: the invented figures, and the charts that stand on more than one. */
import { Bar, type ChartDatasets, ChartFigure, LineChart, SmallMultiples } from 'minerva-ui-lib/components/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import type { ReactElement, ReactNode } from 'react'

/** Figures of a team. Teams under five people are counted together, so no figure points to one person. */
interface Team {
  name: string
  people: number
  /** How many of 100 test emails its people reported. */
  share: number
  lesson?: string
}

/** Everything a page shows for one period. The server counts it; the page adds up nothing. */
export interface Period {
  name: string
  /** Months such as `2026-12`, or the Mondays of weeks such as `2026-12-21`. */
  points: readonly string[]
  pointName: string
  /** Employees of 100 who reported at least one email, and the same a year before. */
  people: readonly number[]
  peopleBefore: readonly number[]
  peopleTitle: string
  /** Hours until half of the reports had an answer. */
  hours: readonly number[]
  hoursTitle: string
  /** For each month of the period. */
  months: readonly string[]
  reports: readonly number[]
  attacks: readonly number[]
  kinds: ChartDatasets
  /** Where the reports ended up. */
  outcome: { all: number; answered: number; attack: number; removed: number; unwanted: number; nothing: number; open: number }
  /** What the small lines in the cards show. */
  reportsTrend: string
  attacksTrend: string
  teams: readonly Team[]
  company: number
}

const months = Array.from({ length: 12 }, (_, month) => `2026-${String(month + 1).padStart(2, '0')}`)
const mondays = Array.from({ length: 13 }, (_, week) => new Date(Date.UTC(2026, 8, 28 + 7 * week)).toISOString().slice(0, 10))

/* An invented company with 111 employees. The parts of every total add up. */
export const year: Period = {
  name: '12 months',
  points: months,
  pointName: 'Month',
  people: [18, 19, 21, 20, 24, 26, 25, 24, 29, 32, 34, 36],
  peopleBefore: [12, 12, 13, 13, 14, 15, 14, 14, 16, 17, 17, 18],
  peopleTitle: 'Twice as many people report as a year ago',
  hours: [9.5, 9, 8.2, 8.6, 7.4, 6.8, 7.2, 7, 5.6, 4.9, 4.2, 3.8],
  hoursTitle: 'Answers now arrive within the goal of 4 hours',
  months,
  reports: [58, 61, 66, 64, 72, 78, 70, 69, 84, 92, 97, 101],
  reportsTrend: 'Rising since August',
  attacks: [13, 12, 13, 14, 16, 16, 16, 17, 18, 23, 25, 31],
  attacksTrend: 'Rising since July',
  kinds: [
    { name: 'Fake sign-in page', values: [4, 5, 5, 6, 7, 8, 8, 8, 9, 11, 12, 13] },
    { name: 'False invoice', values: [5, 4, 5, 4, 5, 4, 4, 5, 4, 5, 4, 5] },
    { name: 'Fake delivery notice', values: [2, 2, 1, 2, 2, 2, 3, 2, 3, 4, 7, 11] },
    { name: 'Someone posing as a manager', values: [2, 1, 2, 2, 2, 2, 1, 2, 2, 3, 2, 2] },
  ],
  outcome: { all: 912, answered: 891, attack: 214, removed: 198, unwanted: 326, nothing: 351, open: 21 },
  teams: [
    { name: 'Finance', people: 24, share: 63 },
    { name: 'Operations', people: 31, share: 42, lesson: 'Links in emails' },
    { name: 'Sales', people: 28, share: 39, lesson: 'Links in emails' },
    { name: 'Support', people: 19, share: 58 },
    { name: 'Three small teams, together', people: 9, share: 56 },
  ],
  company: 50,
}

export const quarter: Period = {
  name: '3 months',
  points: mondays,
  pointName: 'Week from',
  people: [11, 12, 11, 13, 13, 14, 12, 15, 15, 16, 15, 17, 16],
  peopleBefore: [6, 7, 6, 7, 7, 8, 7, 7, 8, 8, 8, 9, 8],
  peopleTitle: 'Every week, more people report than a year ago',
  hours: [5.1, 4.9, 4.8, 4.6, 4.4, 4.5, 4.3, 4.1, 4.2, 3.9, 3.9, 3.7, 3.6],
  hoursTitle: 'Answers have met the goal of 4 hours since 30 November',
  months: months.slice(-3),
  reports: [92, 97, 101],
  reportsTrend: 'Rising every month',
  attacks: [23, 25, 31],
  attacksTrend: 'Rising every month',
  kinds: [
    { name: 'Fake sign-in page', values: [11, 12, 13] },
    { name: 'False invoice', values: [5, 4, 5] },
    { name: 'Fake delivery notice', values: [4, 7, 11] },
    { name: 'Someone posing as a manager', values: [3, 2, 2] },
  ],
  outcome: { all: 290, answered: 271, attack: 79, removed: 71, unwanted: 95, nothing: 97, open: 19 },
  teams: [
    { name: 'Finance', people: 24, share: 67 },
    { name: 'Operations', people: 31, share: 45, lesson: 'Links in emails' },
    { name: 'Sales', people: 28, share: 46, lesson: 'Links in emails' },
    { name: 'Support', people: 19, share: 63 },
    { name: 'Three small teams, together', people: 9, share: 56 },
  ],
  company: 54,
}

const percent = new Intl.NumberFormat('en', { style: 'percent' })
const share = (part: number, all = 100): string => percent.format(part / all)

const monthName = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' })
const dayName = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', timeZone: 'UTC' })
/** One point as the start of a sentence, such as "December" or "Week from December 21". */
function pointOf({ points, pointName }: Period, at: number): string {
  const date = new Date(points[at] ?? '')
  return pointName === 'Month' ? monthName.format(date) : `${pointName} ${dayName.format(date)}`
}

interface FigureProps {
  period: Period
  className?: string
}

/** Is it more than before? */
export function PeopleChart({ period, className }: FigureProps): ReactElement {
  const { points, pointName, people, peopleBefore } = period
  return (
    <ChartFigure
      title={period.peopleTitle}
      subtitle={`Employees who reported at least one email, of 100, per ${pointName === 'Month' ? 'month' : 'week'}`}
      className={className}
    >
      <LineChart
        points={points}
        pointName={pointName}
        datasets={[
          { name: 'This year', values: people },
          { name: 'Last year', values: peopleBefore, earlier: true },
        ]}
        sentence={(at) => `${pointOf(period, at)}: ${people[at]} of 100 people. A year before: ${peopleBefore[at]}.`}
      />
    </ChartFigure>
  )
}

/** Is the goal reached? */
export function HoursChart({ period, className }: FigureProps): ReactElement {
  const { points, pointName, hours } = period
  return (
    <ChartFigure title={period.hoursTitle} subtitle="Hours until half of the reports had an answer" className={className}>
      <LineChart
        points={points}
        pointName={pointName}
        datasets={[{ name: 'Hours', values: hours }]}
        goal={4}
        format={{ style: 'unit', unit: 'hour', unitDisplay: 'long' }}
        sentence={(at) => `${pointOf(period, at)}: ${hours[at]} hours. The goal is 4.`}
      />
    </ChartFigure>
  )
}

/** Which kind is growing? */
export function KindsChart({ period, className }: FigureProps): ReactElement {
  const notices = period.kinds.find(({ name }) => name === 'Fake delivery notice')?.values ?? []
  return (
    <ChartFigure
      title="Fake delivery notices rose before the holidays"
      subtitle="Attacks found per month, by kind. All four on the same scale."
      className={className}
    >
      <SmallMultiples points={period.months} pointName="Month" datasets={period.kinds} />
      {/* On paper nobody can choose a month, and then the small drawings have no number. */}
      <Text size="label" className="hidden print:block">
        Fake delivery notices: {notices[0]} in {monthName.format(new Date(period.months[0] ?? ''))}, {notices.at(-1)} in December.
      </Text>
    </ChartFigure>
  )
}

function Step({ name, count, all, children }: { name: string; count: number; all: number; children?: ReactNode }): ReactElement {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <Text size="label" render={<span />}>
          {name}
        </Text>
        <Text size="data" render={<span />} className="shrink-0">
          {count} · {share(count, all)}
        </Text>
      </div>
      <Bar value={count} max={all} />
      {children}
    </li>
  )
}

/** What became of the reports? The names step in, but every bar starts at the same edge. */
export function OutcomeChart({ period, className }: FigureProps): ReactElement {
  const { all, answered, attack, removed, unwanted, nothing, open } = period.outcome
  return (
    <ChartFigure
      title="Most reports are not an attack, and that is fine"
      subtitle={`Where ${all} reports ended up in the last ${period.name}`}
      className={className}
    >
      <ul className="flex list-none flex-col gap-3">
        <Step name="Reported" count={all} all={all} />
        <Step name="Answered" count={answered} all={all}>
          <ul className="mt-3 flex list-none flex-col gap-3 [&_span:first-child]:pl-4">
            <Step name="Attack found" count={attack} all={all}>
              <ul className="mt-3 flex list-none flex-col gap-3 [&_span:first-child]:pl-8">
                <Step name="Removed from every inbox" count={removed} all={all} />
              </ul>
            </Step>
            <Step name="Unwanted, such as advertising" count={unwanted} all={all} />
            <Step name="No sign of an attack found" count={nothing} all={all} />
          </ul>
        </Step>
        <Step name="Still waiting for an answer" count={open} all={all} />
      </ul>
    </ChartFigure>
  )
}

/** Who needs help? In alphabetical order, never by result. */
export function TeamsChart({ period, className }: FigureProps): ReactElement {
  return (
    <ChartFigure
      title="Two teams would gain most from a short lesson"
      subtitle={`Test emails that people reported in the last ${period.name}. The upright line marks the whole company: ${share(period.company)}.`}
      className={className}
    >
      <Table aria-label="Test emails reported, by team" layout="fixed">
        <TableHeader>
          <TableRow>
            <TableHead>Team</TableHead>
            <TableHead short="Share">Test reported</TableHead>
            <TableHead className="w-28 sm:w-40" short="Lesson">
              Next lesson
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {period.teams.map((team) => (
            <TableRow key={team.name}>
              <TableCell>
                {team.name}
                <span className="block text-caption text-muted-foreground">{team.people} people</span>
              </TableCell>
              <TableCell>
                <span className="font-mono">{share(team.share)}</span>
                <Bar value={team.share} mark={period.company} />
              </TableCell>
              <TableCell>{team.lesson ?? 'None due'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartFigure>
  )
}

/** Stands below figures of teams. */
export function PrivacyNote(): ReactElement {
  return (
    <Text size="label" className="text-muted-foreground">
      Minerva shows teams, never individuals. Teams under five people are counted together.
    </Text>
  )
}
