import { Heading } from 'minerva-ui-lib/components/heading'
import { Separator } from 'minerva-ui-lib/components/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Text } from 'minerva-ui-lib/components/text'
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

/** A number and what it means: a quiet frame with a white card in it. */
function StatCard({ title, description, children }: { title: string; description: string; children: ReactNode }): ReactElement {
  return (
    <section aria-label={title} className="flex flex-col rounded-xl bg-muted p-1">
      <div className="px-5 py-4">
        <Heading level={2} size="lead" className="font-semibold">
          {title}
        </Heading>
        <Text size="label">{description}</Text>
      </div>
      <div className="flex flex-1 flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-border">{children}</div>
    </section>
  )
}

function Total({ value, facts }: { value: string; facts: readonly string[] }): ReactElement {
  return (
    <>
      <p className="font-display text-h3 font-semibold">{value}</p>
      <Separator />
      <ul className="flex list-none flex-col gap-2 font-body text-body font-light">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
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
          <StatCard title="Words per minute" description="How fast you speak">
            <Gauge value="148" unit="wpm" share={0.65} />
            <Text size="label" className="mt-auto text-center">
              About 4× faster than typing
            </Text>
          </StatCard>
          <StatCard title="Time saved" description="Compared with typing at 40 wpm">
            <Total value="31h 17m" facts={['1,412 dictations', '102,900 words', 'Pastes in 240 ms']} />
          </StatCard>
          <StatCard title="Words spoken" description="Dictation and meetings">
            <Total value="128,460" facts={['1,180 today', '13,520 this week', '25,560 in meetings']} />
          </StatCard>
        </TabsContent>
        <TabsContent value="meetings" className={cards}>
          <StatCard title="Meetings" description="This week">
            <Total value="15" facts={['12.5 hours', '4 on Monday', '2 on Friday']} />
          </StatCard>
        </TabsContent>
        <TabsContent value="teams" className={cards}>
          <StatCard title="All teams" description="Totals, never one person">
            <Total value="2,310" facts={['Finance: 820 meetings', 'Sales: 940 meetings', 'Support: 550 meetings']} />
          </StatCard>
        </TabsContent>
      </Tabs>
    </div>
  )
}
