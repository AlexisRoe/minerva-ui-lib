import { Logo } from 'minerva-ui-lib/brand'
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { Metric, MetricDescription, MetricLabel, MetricsRow, MetricValue } from 'minerva-ui-lib/minerva/metrics-row'
import type { ReactElement } from 'react'
import { HoursChart, KindsChart, OutcomeChart, PeopleChart, TeamsChart, year } from './figures.tsx'

const figures = [
  { label: 'People who report', value: '36 of 100', about: '18 a year ago' },
  { label: 'Time to an answer', value: '3.8 hours', about: '9.5 in January' },
  { label: 'Attacks found', value: '214', about: 'in 912 reported emails' },
]

const next = [
  'Give Operations and Sales the lesson "Links in emails" in January. It takes five minutes.',
  'Plan someone for Monday mornings, when most reports arrive.',
  'Warn everyone about fake delivery notices before the next holidays.',
]

/* Nobody can open the numbers on paper. The ones that count stand beside the drawings. */
const chart = 'print:gap-3 print:[&_[data-slot=collapsible]]:hidden'

/** Reads from top to bottom, on paper too: what happened, what comes next, and why. Nothing on it needs a click. */
export function ManagementReport(): ReactElement {
  return (
    // A little smaller on paper, so that it fits on two A4 pages with the wide margins of some browsers too.
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-4 py-8 sm:p-10 print:max-w-none print:gap-5 print:p-0 print:[zoom:0.9]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-border pb-4">
        <Logo size={28} title="Minerva" />
        <Button variant="secondary" className="print:hidden" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
      <div className="flex flex-col gap-3">
        <Text size="label">Larkfield Ltd · 1 January to 24 December 2026</Text>
        <Heading level={1} size="h3">
          More people help, and they get an answer sooner
        </Heading>
        <Text>
          More than a third of all employees reported an email in December. They get an answer in under four hours, which was the goal for this year. Fake
          delivery notices were the kind of attack that grew most.
        </Text>
      </div>
      <MetricsRow>
        {figures.map(({ label, value, about }) => (
          <Metric key={label}>
            <MetricLabel>{label}</MetricLabel>
            <MetricValue>{value}</MetricValue>
            <MetricDescription>{about}</MetricDescription>
          </Metric>
        ))}
      </MetricsRow>
      <section aria-labelledby="next" className="flex break-inside-avoid flex-col gap-3">
        <Heading level={2} size="title" id="next">
          What we suggest next
        </Heading>
        <ol className="flex list-decimal flex-col gap-2 pl-5 font-body text-body">
          {next.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <div className="grid gap-10 sm:grid-cols-2 print:grid-cols-2 print:gap-y-5">
        <PeopleChart period={year} className={chart} />
        <HoursChart period={year} className={chart} />
        <OutcomeChart period={year} className={chart} />
        <KindsChart period={year} className={chart} />
      </div>
      <TeamsChart period={year} className={chart} />
      <section aria-labelledby="how" className="flex break-inside-avoid flex-col gap-2 border-t border-border pt-4">
        <Text size="name" id="how" render={(props) => <h2 {...props} />}>
          How we count
        </Text>
        <Text size="label">
          Minerva shows teams, never individuals. Teams under five people are counted together. A person counts once a month, however many emails they report.
          The time to an answer is the middle value: half of the reports were faster. Changes in small groups can be chance.
        </Text>
      </section>
    </main>
  )
}
