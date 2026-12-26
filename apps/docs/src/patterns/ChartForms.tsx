import { ChartFigure } from 'minerva-ui-lib/components/chart'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import type { ReactElement } from 'react'
import { HoursChart, KindsChart, OutcomeChart, PeopleChart, PrivacyNote, TeamsChart, year } from '../views/understand/figures.tsx'

const times = [
  { name: 'Before 9', short: '<9' },
  { name: '9 to 12', short: '9–12' },
  { name: '12 to 14', short: '12–14' },
  { name: '14 to 17', short: '14–17' },
  { name: 'After 17', short: '>17' },
]
const days = [
  { name: 'Monday', short: 'Mon', values: [31, 88, 34, 52, 12] },
  { name: 'Tuesday', short: 'Tue', values: [18, 64, 29, 47, 10] },
  { name: 'Wednesday', short: 'Wed', values: [16, 61, 27, 44, 9] },
  { name: 'Thursday', short: 'Thu', values: [17, 58, 26, 41, 11] },
  { name: 'Friday', short: 'Fri', values: [14, 72, 38, 33, 8] },
  { name: 'Weekend', short: 'W/e', values: [6, 17, 9, 12, 8] },
]
/** Four steps. The number is always there, so the fill only helps to find the busy hours. */
function fillOf(value: number): string {
  if (value >= 60) return 'bg-foreground text-background'
  if (value >= 40) return 'bg-day-reports'
  return value >= 20 ? 'bg-muted' : ''
}

/** When does it happen? */
function ArrivalsChart(): ReactElement {
  return (
    <ChartFigure
      title="Monday morning is the busiest time"
      subtitle="Reports by weekday and time, all teams, the last 12 months. The strongest fill marks the busiest hours."
    >
      <Table aria-label="Reports by weekday and time" layout="fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-14 sm:w-28">Day</TableHead>
            {times.map(({ name, short }) => (
              <TableHead key={name} short={short} className="px-1 text-center">
                {name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {days.map(({ name, short, values }) => (
            <TableRow key={name}>
              <TableHead scope="row" short={short}>
                {name}
              </TableHead>
              {values.map((value, at) => (
                <TableCell key={times[at]?.name} className={`text-center font-mono ${fillOf(value)}`}>
                  {value}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartFigure>
  )
}

/** One question of an administrator, one form that answers it. */
export function ChartForms(): ReactElement {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 p-4 py-8 sm:p-10">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Six questions, six forms
        </Heading>
        <Text>Black, one grey, and words. Every number shown is also text.</Text>
      </div>
      <div className="grid gap-12 lg:grid-cols-2">
        <PeopleChart period={year} />
        <HoursChart period={year} />
        <KindsChart period={year} />
        <OutcomeChart period={year} />
        <ArrivalsChart />
        <div className="flex min-w-0 flex-col gap-4">
          <TeamsChart period={year} />
          <PrivacyNote />
        </div>
      </div>
    </main>
  )
}
