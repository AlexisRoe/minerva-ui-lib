import { Heading } from 'minerva-ui-lib/components/heading'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Text } from 'minerva-ui-lib/components/text'
import { StatCard, StatCardContent, StatCardDescription, StatCardFacts, StatCardHeader, StatCardTitle, StatCardValue } from 'minerva-ui-lib/minerva/stat-card'
import type { ReactElement, ReactNode } from 'react'

/** A drawing in place of a chart: 23 marks on an arc, the first ones dark. */
function Gauge({ value, unit, share }: { value: string; unit: string; share: number }): ReactElement {
  const marks = Array.from({ length: 23 }, (_, index) => ({ angle: -121 + index * 11, on: index < share * 23 }))
  return (
    <svg viewBox="0 0 200 170" role="img" aria-label={`${value} ${unit}`} className="mx-auto w-full max-w-60">
      {marks.map(({ angle, on }) => (
        <line
          key={angle}
          x1="100"
          x2="100"
          y1="12"
          y2="32"
          strokeWidth="9"
          strokeLinecap="round"
          transform={`rotate(${angle} 100 100)`}
          className={on ? 'stroke-foreground' : 'stroke-border'}
        />
      ))}
      <text x="100" y="108" textAnchor="middle" className="fill-foreground font-display text-h3 font-semibold">
        {value}
      </text>
      <text x="100" y="130" textAnchor="middle" className="fill-foreground font-body text-label font-light">
        {unit}
      </text>
    </svg>
  )
}

function Stat({ title, description, children }: { title: string; description: string; children: ReactNode }): ReactElement {
  return (
    <StatCard>
      <StatCardHeader>
        <StatCardTitle render={(props) => <h2 {...props} />}>{title}</StatCardTitle>
        <StatCardDescription>{description}</StatCardDescription>
      </StatCardHeader>
      <StatCardContent>{children}</StatCardContent>
    </StatCard>
  )
}

function Total({ value, facts }: { value: string; facts: readonly string[] }): ReactElement {
  return (
    <>
      <StatCardValue>{value}</StatCardValue>
      <StatCardFacts>
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </StatCardFacts>
    </>
  )
}

const cards = 'grid gap-3 pt-4 md:grid-cols-2 xl:grid-cols-3'

export function Insights({ tab, onTabChange }: { tab: string; onTabChange: (tab: string) => void }): ReactElement {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 pt-8 md:p-8">
      <Heading level={1} size="h3">
        Insights
      </Heading>
      <Tabs value={tab} onValueChange={(next) => onTabChange(String(next))}>
        <TabsList variant="line" aria-label="Insights" className="w-full border-b border-border pb-1">
          <TabsTrigger value="usage">Your usage</TabsTrigger>
          <TabsTrigger value="meetings">Meetings</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
        </TabsList>
        <TabsContent value="usage" className={cards}>
          <Stat title="Words per minute" description="How fast you speak">
            <Gauge value="148" unit="wpm" share={0.65} />
            <Text size="label" className="mt-auto text-center">
              About 4× faster than typing
            </Text>
          </Stat>
          <Stat title="Time saved" description="Compared with typing at 40 wpm">
            <Total value="31h 17m" facts={['1,412 dictations', '102,900 words', 'Pastes in 240 ms']} />
          </Stat>
          <Stat title="Words spoken" description="Dictation and meetings">
            <Total value="128,460" facts={['1,180 today', '13,520 this week', '25,560 in meetings']} />
          </Stat>
        </TabsContent>
        <TabsContent value="meetings" className={cards}>
          <Stat title="Meetings" description="This week">
            <Total value="15" facts={['12.5 hours', '4 on Monday', '2 on Friday']} />
          </Stat>
        </TabsContent>
        <TabsContent value="teams" className={cards}>
          <Stat title="All teams" description="Totals, never one person">
            <Total value="2,310" facts={['Finance: 820 meetings', 'Sales: 940 meetings', 'Support: 550 meetings']} />
          </Stat>
        </TabsContent>
      </Tabs>
    </div>
  )
}
