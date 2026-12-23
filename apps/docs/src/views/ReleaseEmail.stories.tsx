import { useGround } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { useState } from 'react'
import { expect, screen, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onMidnight, PageFrame, parcel, useUndoToast, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Release an email (concept)', parameters: { grounds: ['night'], ...viewParameters } })

const consequences = [
  { term: 'Goes back to', details: '12 inboxes' },
  { term: 'Reporters', details: 'Three people get an answer with your decision.' },
  { term: 'Afterwards', details: 'You can take it back from here for 30 days.' },
]

function Decision() {
  const [released, setReleased] = useState(false)
  const showUndo = useUndoToast()
  function release(): void {
    setReleased(true)
    showUndo('Email released', 'It is back in 12 inboxes.', () => setReleased(false))
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Release this email?
        </Heading>
        <Text className="text-muted-foreground">Safe to release. The sender is a supplier you know, and the link leads to their own site.</Text>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <EmailSummaryCard {...parcel} />
        <section aria-labelledby="consequences" className="flex min-w-0 flex-col gap-6">
          <Heading level={2} size="title" id="consequences">
            What happens
          </Heading>
          <DescriptionList>
            {consequences.map(({ term, details }) => (
              <DescriptionItem key={term}>
                <DescriptionTerm>{term}</DescriptionTerm>
                <DescriptionDetails>{details}</DescriptionDetails>
              </DescriptionItem>
            ))}
          </DescriptionList>
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={release}>Release email</Button>
            <Button variant="secondary" onClick={() => setReleased(false)}>
              Keep in quarantine
            </Button>
          </div>
          <Text role="status" size="label">
            {released ? 'Released.' : 'In quarantine.'}
          </Text>
        </section>
      </div>
    </>
  )
}

function View() {
  useGround('night')
  return (
    <PageFrame current="/quarantine/4711" trail={{ label: 'Quarantine', href: '/quarantine', here: 'Email 4711' }}>
      <Decision />
    </PageFrame>
  )
}

export const Wide = meta.story({ name: 'At 1280px', globals: onMidnight.wide, render: () => <View />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onMidnight.narrow, render: () => <View />, play: () => expectView(320) })

/** Left with the toast open, so axe checks it too. */
export const Released = meta.story({
  name: 'Released, undone, released',
  globals: onMidnight.narrow,
  render: () => <View />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    await userEvent.click(canvas.getByRole('button', { name: 'Release email' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await expect(status).toHaveTextContent('In quarantine.')
    await userEvent.click(canvas.getByRole('button', { name: 'Release email' }))
    await expect(status).toHaveTextContent('Released.')
    await expectView(320)
  },
})
