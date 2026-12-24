import { StatCard, StatCardContent, StatCardDescription, StatCardFacts, StatCardHeader, StatCardTitle, StatCardValue } from 'minerva-ui-lib/minerva/stat-card'
import type { ReactElement } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/StatCard', component: StatCard, parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

const Stat = ({ value = '1,284' }: { value?: string }): ReactElement => (
  <StatCard className="w-72">
    <StatCardHeader>
      <StatCardTitle render={(props) => <h2 {...props} />}>Reported emails</StatCardTitle>
      <StatCardDescription>This month, all teams</StatCardDescription>
    </StatCardHeader>
    <StatCardContent>
      <StatCardValue>{value}</StatCardValue>
      <StatCardFacts>
        <li>312 this week</li>
        <li>41 today</li>
      </StatCardFacts>
    </StatCardContent>
  </StatCard>
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Stat />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Reported emails' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expectMeasures(slot(canvasElement, 'stat-card'), { padding: '4px', radius: '16px' })
    // Light, so the figure is what people see first.
    await expectMeasures(slot(canvasElement, 'stat-card-title'), { type: '18px / 300 / 23.4px / -0.2px' })
    await expectMeasures(slot(canvasElement, 'stat-card-content'), { padding: '20px', radius: '12px', gap: '16px', fill: '#FFFFFF' })
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Stat /> })

export const LongValue = meta.story({
  name: 'A long value',
  globals: { ground: 'paper' },
  render: () => <Stat value="123,456,789,012,345" />,
  play: async ({ canvasElement }) => {
    const card = slot(canvasElement, 'stat-card') as HTMLElement
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
  },
})
