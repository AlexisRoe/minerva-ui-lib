import { Button } from 'minerva-ui-lib/components/button'
import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Section } from 'minerva-ui-lib/components/section'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Text } from 'minerva-ui-lib/components/text'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle } from 'minerva-ui-lib/minerva/feature-card'
import { GridRails, SectionRule } from 'minerva-ui-lib/minerva/grid-rails'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Footer, Navigation } from '../minerva/parts.tsx'
import { expectView, onMidnight, onPaper } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Patterns/Navigation and page frame', parameters: { grounds: ['paper', 'night'] } })

const features = [
  { title: 'Report in seconds', text: 'One button in Outlook, and one short confirmation.' },
  { title: 'Findings in plain words', text: 'What was checked, what was found, and what to do next.' },
  { title: 'Teams, not people', text: 'Totals for each team. Nobody is ranked or named.' },
]

/** Skip link, navigation, drawn grid, sections, footer. */
const Page = ({ report }: { report: boolean }) => (
  <>
    <SkipLink />
    <div className="relative">
      <GridRails />
      <Container className="sticky top-0 pt-4 max-lg:static">
        <Navigation report={report} />
      </Container>
      <main id="main" className="relative">
        <Section>
          <Container className="flex flex-col items-center gap-4 text-center">
            <EyebrowPill>Report</EyebrowPill>
            <Heading level={1} className="max-sm:text-h3">
              See the risk, not the person
            </Heading>
            <Text className="text-muted-foreground">Report easily. Respond confidently. Learn continuously.</Text>
            <Button variant="secondary">See how it works</Button>
          </Container>
        </Section>
        <SectionRule />
        <Section size="md">
          <Container className="grid gap-6 lg:grid-cols-3">
            {features.map(({ title, text }) => (
              <FeatureCard key={title}>
                <FeatureCardHeader>
                  <FeatureCardTitle render={(props) => <h2 {...props} />}>{title}</FeatureCardTitle>
                  <FeatureCardDescription>{text}</FeatureCardDescription>
                </FeatureCardHeader>
              </FeatureCard>
            ))}
          </Container>
        </Section>
      </main>
      <SectionRule />
      <Container className="relative py-12">
        <Footer />
      </Container>
    </div>
  </>
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: onPaper.wide,
  render: () => <Page report />,
  play: async ({ canvas }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Skip to main content' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('main')).toHaveFocus()
    await expectView(1280)
  },
})
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Page report />, play: () => expectView(320) })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: onMidnight.wide, render: () => <Page report={false} />, play: () => expectView(1280) })
