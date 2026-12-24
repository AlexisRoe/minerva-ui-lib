import { StatCard, StatCardContent, StatCardDescription, StatCardFacts, StatCardHeader, StatCardTitle, StatCardValue } from 'minerva-ui-lib/minerva/stat-card'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/StatCard', component: StatCard, parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** For one total that people look at often, with the smaller figures it is made of. */
export const OnPaper = meta.story({
  name: 'A figure and its facts on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <StatCard className="w-72">
      <StatCardHeader>
        <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
        <StatCardDescription>This month, all teams</StatCardDescription>
      </StatCardHeader>
      <StatCardContent>
        <StatCardValue>1,284</StatCardValue>
        <StatCardFacts>
          <li>312 this week</li>
          <li>41 today</li>
        </StatCardFacts>
      </StatCardContent>
    </StatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Reported emails' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expectMeasures(slot(canvasElement, 'stat-card'), { padding: '4px', radius: '16px' })
    // Light, so the figure is what people see first.
    await expectMeasures(slot(canvasElement, 'stat-card-title'), { type: '18px / 300 / 23.4px / -0.2px' })
    await expectMeasures(slot(canvasElement, 'stat-card-content'), { padding: '20px', radius: '12px', gap: '16px', fill: '#FFFFFF' })
  },
})

/** When the course over time says more than the total. The drawing is one picture with a name that gives the figures. */
export const WithDrawing = meta.story({
  name: 'With a drawing',
  render: () => (
    <StatCard className="w-72">
      <StatCardHeader>
        <StatCardTitle render={(props) => <h2 {...props} />}>Reports per week</StatCardTitle>
        <StatCardDescription>The last four weeks, all teams</StatCardDescription>
      </StatCardHeader>
      <StatCardContent>
        <svg role="img" aria-label="280, 305, 387 and 312 reports" viewBox="0 0 100 40" className="w-full fill-foreground">
          <rect x="0" y="11" width="22" height="29" rx="2" />
          <rect x="26" y="8" width="22" height="32" rx="2" />
          <rect x="52" y="0" width="22" height="40" rx="2" />
          <rect x="78" y="8" width="22" height="32" rx="2" />
        </svg>
      </StatCardContent>
    </StatCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '280, 305, 387 and 312 reports' })).toBeVisible()
  },
})

/** At the top of an overview. The cards of one row become equally high. */
export const InRow = meta.story({
  name: 'Several in a row',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="grid gap-6 sm:grid-cols-3">
      <StatCard>
        <StatCardHeader>
          <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
          <StatCardDescription>This month, all teams</StatCardDescription>
        </StatCardHeader>
        <StatCardContent>
          <StatCardValue>1,284</StatCardValue>
        </StatCardContent>
      </StatCard>
      <StatCard>
        <StatCardHeader>
          <StatCardTitle render={(props) => <h2 {...props} />}>In quarantine</StatCardTitle>
          <StatCardDescription>Now</StatCardDescription>
        </StatCardHeader>
        <StatCardContent>
          <StatCardValue>37</StatCardValue>
        </StatCardContent>
      </StatCard>
      <StatCard>
        <StatCardHeader>
          <StatCardTitle render={(props) => <h2 {...props} />}>Answered</StatCardTitle>
          <StatCardDescription>Reports of this month that got an answer</StatCardDescription>
        </StatCardHeader>
        <StatCardContent>
          <StatCardValue>1,201</StatCardValue>
        </StatCardContent>
      </StatCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll('[data-slot="stat-card"]')]
    await expect(cards).toHaveLength(3)
    if (window.innerWidth >= 640) await expect(new Set(cards.map((card) => card.getBoundingClientRect().height)).size).toBe(1)
  },
})

/** The same card in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'A figure and its facts on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'stat-card-content'), { fill: '#15142E' })
  },
})

export const LongValue = meta.story({
  name: 'A long value',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => (
    <StatCard className="w-72">
      <StatCardHeader>
        <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
        <StatCardDescription>This month, all teams</StatCardDescription>
      </StatCardHeader>
      <StatCardContent>
        <StatCardValue>123,456,789,012,345</StatCardValue>
        <StatCardFacts>
          <li>312 this week</li>
          <li>41 today</li>
        </StatCardFacts>
      </StatCardContent>
    </StatCard>
  ),
  play: async ({ canvasElement }) => {
    const card = slot(canvasElement, 'stat-card') as HTMLElement
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
  },
})
