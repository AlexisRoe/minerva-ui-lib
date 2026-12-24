import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/StepNumeral',
  component: StepNumeral,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** For instructions that people follow one after the other, each in a sentence. */
export const OnPaper = meta.story({
  name: 'Steps in a list on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <ol className="flex list-none flex-col gap-4">
      <li className="flex items-baseline gap-4">
        <StepNumeral aria-hidden="true">1</StepNumeral>
        <Text>Read the sender address.</Text>
      </li>
      <li className="flex items-baseline gap-4">
        <StepNumeral aria-hidden="true">2</StepNumeral>
        <Text>Look at the links without opening them.</Text>
      </li>
      <li className="flex items-baseline gap-4">
        <StepNumeral aria-hidden="true">3</StepNumeral>
        <Text>Report the email.</Text>
      </li>
    </ol>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await expectMeasures(slot(canvasElement, 'step-numeral'), { type: '14px / 600 / 14px / normal', ink: 'rgba(20, 20, 20, 0.6)', family: 'Roboto Mono' })
  },
})

/** To explain how something works in a few stages, such as on a start page. The number stands above the title of each. */
export const AboveTitles = meta.story({
  name: 'Above titles',
  parameters: { layout: 'padded' },
  render: () => (
    <ol className="grid list-none gap-8 sm:grid-cols-3">
      <li className="flex flex-col gap-2">
        <StepNumeral aria-hidden="true">01</StepNumeral>
        <Heading level={3} size="lead">
          Report
        </Heading>
        <Text>An employee reports an email that looks odd.</Text>
      </li>
      <li className="flex flex-col gap-2">
        <StepNumeral aria-hidden="true">02</StepNumeral>
        <Heading level={3} size="lead">
          Inspect
        </Heading>
        <Text>The IT team looks at the sender and the links.</Text>
      </li>
      <li className="flex flex-col gap-2">
        <StepNumeral aria-hidden="true">03</StepNumeral>
        <Heading level={3} size="lead">
          Respond
        </Heading>
        <Text>The email is released or stays in quarantine.</Text>
      </li>
    </ol>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    // The number is no part of the title.
    await expect(canvas.getAllByRole('heading', { level: 3 }).map((title) => title.textContent)).toEqual(['Report', 'Inspect', 'Respond'])
  },
})

/** To say where people are in a lesson. There is no list that counts here, so the number is read aloud. */
export const Alone = meta.story({
  name: 'Outside a list',
  render: () => (
    <div className="flex flex-col gap-2">
      <Text size="label">
        Step <StepNumeral>2</StepNumeral> of 5
      </Text>
      <Heading level={2} size="title">
        Look at the links
      </Heading>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2')).not.toHaveAttribute('aria-hidden')
    await expect(canvas.getByText('2').parentElement).toHaveTextContent('Step 2 of 5')
  },
})

/** The same list on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'Steps in a list on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
})
