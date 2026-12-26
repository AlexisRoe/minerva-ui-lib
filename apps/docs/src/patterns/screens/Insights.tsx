import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { Insight, Insights } from 'minerva-ui-lib/minerva/insights'
import { type ReactElement, useState } from 'react'
import { PageFrame } from '../../views/frame.tsx'
import { HoursChart, KindsChart, OutcomeChart, PeopleChart, PrivacyNote, quarter, TeamsChart, year } from './figures.tsx'

const number = new Intl.NumberFormat('en')

/** One choice of the period at the top counts for everything below it. */
export function InsightsPage(): ReactElement {
  const [period, setPeriod] = useState(year)
  const { outcome } = period
  return (
    <PageFrame current="/teams">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Heading level={1} size="h3">
            Insights
          </Heading>
          <Text role="status">All teams, the last {period.name}, until 24 December 2026</Text>
        </div>
        <ToggleGroup
          aria-label="Period"
          variant="outline"
          value={[period.name]}
          onValueChange={([next]) => next !== undefined && setPeriod(next === year.name ? year : quarter)}
        >
          <ToggleGroupItem value={quarter.name}>{quarter.name}</ToggleGroupItem>
          <ToggleGroupItem value={year.name}>{year.name}</ToggleGroupItem>
        </ToggleGroup>
      </div>

      <Insights>
        <Insight
          title="Reported emails"
          description="By all teams"
          value={number.format(outcome.all)}
          trend={period.reports}
          trendLabel={period.reportsTrend}
        />
        <Insight
          title="Attacks found"
          description="In reported emails"
          value={number.format(outcome.attack)}
          trend={period.attacks}
          trendLabel={period.attacksTrend}
        />
        <Insight title="Waiting" description="Of these reports, without an answer" value={number.format(outcome.open)} />
      </Insights>

      {/* A new period is a new chart: what somebody had chosen in the old one means nothing in it. */}
      <div key={period.name} className="flex flex-col gap-8">
        <div className="grid gap-x-12 gap-y-10 border-t border-border pt-8 lg:grid-cols-2">
          <PeopleChart period={period} />
          <HoursChart period={period} />
        </div>
        <div className="grid gap-x-12 gap-y-10 border-t border-border pt-8 lg:grid-cols-2">
          <OutcomeChart period={period} />
          <KindsChart period={period} />
        </div>
        <div className="flex flex-col gap-4 border-t border-border pt-8">
          <TeamsChart period={period} />
          <PrivacyNote />
        </div>
      </div>
    </PageFrame>
  )
}
