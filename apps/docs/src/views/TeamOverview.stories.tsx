import { Heading } from 'minerva-ui-lib/components/heading'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { ActivityCalendar } from 'minerva-ui-lib/minerva/activity-calendar'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle, FeatureCardView } from 'minerva-ui-lib/minerva/feature-card'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onPaper, PageFrame, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Team overview (concept)', parameters: { grounds: ['paper'], ...viewParameters } })

const totals = { '2026-12-01': 2, '2026-12-03': 4, '2026-12-08': 1, '2026-12-10': 3, '2026-12-17': 12, '2026-12-21': 5 }

/* In alphabetical order, never by result. Small teams stand together, so no total points to a person. */
const teams = [
  { name: 'Finance', reported: 11 },
  { name: 'Sales', reported: 9 },
  { name: 'Support', reported: 4 },
  { name: 'Teams under five people, together', reported: 3 },
]

function View() {
  const [day, setDay] = useState<string>()
  return (
    <PageFrame current="Understand">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          What your teams reported
        </Heading>
        <Text>Totals for each team. Minerva does not show who reported what.</Text>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <FeatureCard>
          <FeatureCardHeader>
            <FeatureCardTitle render={(props) => <h2 {...props} />}>Reports by day</FeatureCardTitle>
            <FeatureCardDescription>All teams together. Choose a day to see its total.</FeatureCardDescription>
          </FeatureCardHeader>
          <FeatureCardView>
            <ActivityCalendar month="2026-12" totals={totals} selected={day} onSelectedChange={setDay} />
          </FeatureCardView>
        </FeatureCard>
        <FeatureCard>
          <FeatureCardHeader>
            <FeatureCardTitle render={(props) => <h2 {...props} />}>Reports by team</FeatureCardTitle>
            <FeatureCardDescription>More reports mean more eyes on your inboxes.</FeatureCardDescription>
          </FeatureCardHeader>
          <FeatureCardView>
            <Table aria-label="Reports by team in December">
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  <TableHead>Reported emails</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map(({ name, reported }) => (
                  <TableRow key={name}>
                    <TableCell>{name}</TableCell>
                    <TableCell>{reported}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </FeatureCardView>
        </FeatureCard>
      </div>
    </PageFrame>
  )
}

export const Wide = meta.story({
  name: 'At 1280px',
  globals: onPaper.wide,
  render: () => <View />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // The two views of the same month agree.
    const sum = teams.reduce((all, { reported }) => all + reported, 0)
    await expect(canvas.getByRole('status')).toHaveTextContent(`This month: ${sum} reports`)
    await userEvent.click(canvas.getByRole('button', { name: 'December 17: 12 reports' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('December 17: 12 reports')
    await expectView(1280)
  },
})
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <View />, play: () => expectView(320) })
