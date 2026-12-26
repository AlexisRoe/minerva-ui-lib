import { Badge } from 'minerva-ui-lib/components/badge'
import { Card, CardContent, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { Collapsible, CollapsibleArrow, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Container } from 'minerva-ui-lib/components/container'
import { CopyButton } from 'minerva-ui-lib/components/copy-button'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Section } from 'minerva-ui-lib/components/section'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { MetricsComparison } from 'minerva-ui-lib/minerva/metrics-bar'
import { SectionHeader } from 'minerva-ui-lib/minerva/section-header'
import { type ReactElement, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { slot } from '../../measure.ts'
import { Footer, Navigation } from '../../minerva/parts.tsx'
import { atWidth, expectView, onMidnight } from '../../views/frame.tsx'

/* Every value is invented. Nothing here reads the browser of the person who looks at it. */
const meta = preview.meta({ title: 'Patterns/Screens/Result', parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } } })

const count = new Intl.NumberFormat('en')
const YOU = 84_000

const landmarks = [
  { name: 'A village', shortName: 'Village', value: 1_000 },
  { name: 'A town', shortName: 'Town', value: 20_000 },
  { name: 'A big city', shortName: 'City', value: 1_000_000 },
  { name: 'A large country', shortName: 'Country', value: 80_000_000 },
  { name: 'The whole world', shortName: 'World', value: 8_000_000_000 },
]

const evidence = [
  {
    name: 'Installed fonts',
    found: '214 fonts, two of them rare',
    share: 'Seen in 1 of 1,900 browsers',
    how: 'The page measured how wide a word gets in each font. No list was asked for.',
  },
  {
    name: 'Graphics chip',
    found: 'Example GPU 12, driver 551',
    share: 'Seen in 1 of 310 browsers',
    how: 'The page drew a small picture that you never saw, and read how your chip rounded its edges.',
  },
  {
    name: 'Time zone and language',
    found: 'Europe/Berlin, English',
    share: 'Seen in 1 of 45 browsers',
    how: 'Every browser tells this to every page. The two together are less common than each alone.',
  },
]

/** What was found, how rare it is, and how the page knows. */
function Evidence(): ReactElement {
  return (
    <ul className="grid list-none items-start gap-6 lg:grid-cols-3">
      {evidence.map(({ name, found, share, how }) => (
        <li key={name} className="min-w-0">
          <Card>
            <CardHeader>
              <CardTitle render={(props) => <h3 {...props} />}>{name}</CardTitle>
              <Text size="data">{found}</Text>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Text>{share}</Text>
              <Collapsible variant="plain">
                <CollapsibleTrigger className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 border-t border-border pt-3 text-start">
                  <span>
                    How we know<span className="sr-only">: {name}</span>
                  </span>
                  <CollapsibleArrow />
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-2 text-label">{how}</CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}

const now = [
  { name: 'Fonts', value: '214' },
  { name: 'Graphics chip', value: 'Example GPU 12' },
  { name: 'Time zone', value: 'Berlin' },
  { name: 'Screen', value: '2560 × 1440' },
]
const changes: Record<string, { label: string; among: number; after: Record<string, string> }> = {
  strict: { label: 'Strict protection', among: 2_100, after: { Fonts: '48, the standard set', 'Graphics chip': 'Hidden' } },
  private: {
    label: 'A browser made for privacy',
    among: 60,
    after: { Fonts: '48, the standard set', 'Graphics chip': 'Hidden', 'Time zone': 'UTC', Screen: '1400 × 900' },
  },
  cookies: { label: 'Delete cookies', among: YOU, after: {} },
}

/** Two states side by side. A changed row says so in a word, and the sentence above says what it adds up to. */
function WhatHelps(): ReactElement | null {
  const [id, setId] = useState('strict')
  const change = changes[id]
  if (!change) return null
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Text size="name" id="change">
          What if you use
        </Text>
        <ToggleGroup aria-labelledby="change" variant="outline" className="flex-wrap" value={[id]} onValueChange={([next]) => next && setId(next)}>
          {Object.entries(changes).map(([key, { label }]) => (
            <ToggleGroupItem key={key} value={key}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <Text size="quote" role="status" className="max-w-3xl">
        {change.among === YOU
          ? 'Nothing changes. What makes your browser stand out is not stored in a cookie.'
          : `You would stand out among ${count.format(change.among)} people instead of ${count.format(YOU)}.`}
      </Text>
      <Table layout="fixed" aria-label={`What a website sees, now and with: ${change.label}`}>
        <TableHeader>
          <TableRow>
            <TableHead short="Seen">What a website sees</TableHead>
            <TableHead>Now</TableHead>
            <TableHead>After</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {now.map(({ name, value }) => {
            const after = change.after[name]
            return (
              <TableRow key={name}>
                <TableHead scope="row" className="whitespace-normal">
                  {/* In an element of its own it wraps, and is not cut on a phone. */}
                  <span>{name}</span>
                </TableHead>
                <TableCell>{value}</TableCell>
                <TableCell>
                  {after === undefined ? (
                    <span className="text-muted-foreground">The same</span>
                  ) : (
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge>Changed</Badge>
                      {after}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

const method = [
  { term: 'Compared with', details: 'An invented sample of 1.2 million browsers, 2026' },
  { term: 'Method', details: 'We multiply how rare each signal is. Signals that depend on each other count once.' },
  { term: 'Not covered', details: 'What a site knows from an account, a payment or an app.' },
  { term: 'May be wrong', details: 'The number is an estimate. With a small sample it can be ten times higher or lower.' },
]

/** Shows exactly what is copied, before it is. No buttons of social networks, no link that carries the result. */
function KeepResult(): ReactElement {
  const [values, setValues] = useState(false)
  const text = [
    `My browser stands out among ${count.format(YOU)} people.`,
    'Measured on 25 December 2026, version 1.0.0.',
    ...(values ? evidence.map(({ name, found }) => `${name}: ${found}`) : []),
  ].join('\n')
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <Field>
        <FieldLabel className="flex items-center gap-2.5">
          <Checkbox checked={values} onCheckedChange={setValues} />
          Add the technical values
        </FieldLabel>
        <FieldDescription>They can point to your device. Leave them out in public.</FieldDescription>
      </Field>
      <div className="flex min-w-0 flex-col gap-2">
        <Text size="name" id="exact">
          Exactly this is copied
        </Text>
        <CodeBlock aria-labelledby="exact" wrap action={<CopyButton value={text}>Copy result</CopyButton>}>
          {text}
        </CodeBlock>
      </div>
    </div>
  )
}

function ResultPage(): ReactElement {
  return (
    <>
      <SkipLink />
      <Navigation current="Understand" report={false} />
      <main id="main">
        <Section size="md" aria-labelledby="result">
          <Container className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div className="flex min-w-0 flex-col items-start gap-6">
              <Text size="name">Your browser, read just now</Text>
              <Heading level={1} size="display-alt" id="result" stepDown>
                You stand out in a town
              </Heading>
              <Text size="lead" className="max-w-xl">
                Of {count.format(YOU)} people, only you have a browser like this. A website could know you again without a cookie and without asking.
              </Text>
              <Text size="label" className="max-w-xl">
                Nothing was sent or stored. Reload the page and it reads again.
              </Text>
            </div>
            <MetricsComparison value={YOU} label="You" rowLabel="You stand out among" landmarks={landmarks} scale="log" />
          </Container>
        </Section>
        <Section size="md" aria-labelledby="why" className="border-t border-border">
          <Container className="flex flex-col gap-10">
            <SectionHeader title="Three things give you away" titleId="why">
              None of them is enough alone. Together they point to you.
            </SectionHeader>
            <Evidence />
          </Container>
        </Section>
        <Section size="md" aria-labelledby="after" className="border-t border-border">
          <Container className="flex flex-col gap-10">
            <SectionHeader title="What would help" titleId="after">
              Choose one, and compare before you change anything.
            </SectionHeader>
            <WhatHelps />
          </Container>
        </Section>
        <Section size="md" aria-labelledby="method" className="border-t border-border">
          <Container className="flex flex-col gap-10">
            <SectionHeader title="How sure is this?" titleId="method" />
            <DescriptionList>
              {method.map(({ term, details }) => (
                <DescriptionItem key={term}>
                  <DescriptionTerm>{term}</DescriptionTerm>
                  <DescriptionDetails>{details}</DescriptionDetails>
                </DescriptionItem>
              ))}
            </DescriptionList>
          </Container>
        </Section>
        <Section size="md" aria-labelledby="keep" className="border-t border-border">
          <Container className="flex flex-col gap-10">
            <SectionHeader title="Keep your result" titleId="keep">
              You see what is copied. No link, no counter, no account.
            </SectionHeader>
            <KeepResult />
          </Container>
        </Section>
      </main>
      <div className="border-t border-border py-12 print:hidden">
        <Container>
          <Footer />
        </Container>
      </div>
    </>
  )
}

const shown = (canvasElement: HTMLElement): boolean => (slot(canvasElement, 'metrics-comparison-scale')?.getClientRects().length ?? 0) > 0

/** Opens "How we know" in each card with the keyboard, reads it, and closes it again. */
async function openEach(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  for (const { name, how } of evidence) {
    const trigger = canvas.getByRole('button', { name: new RegExp(`^How we know.*${name}`) })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(canvas.getByText(how)).toBeVisible())
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.queryByText(how)).toBeNull())
  }
}

/**
 * What does this say about me, and how do you know? For a check that shows people a result about themselves. One
 * sentence comes first, then something to compare the figure with, the evidence, what would help, and how sure it is.
 * A result is never marked green, because no check can promise that somebody is safe.
 */
export const Wide = meta.story({
  name: 'At 1280px',
  globals: atWidth.wide,
  render: () => <ResultPage />,
  play: async ({ canvas, canvasElement }) => {
    await expect(shown(canvasElement)).toBe(true)
    await openEach(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Delete cookies' }))
    await expect(canvas.getByText(/^Nothing changes\./)).toBeVisible()
    await expect(canvas.getAllByText('The same')).toHaveLength(4)
    await userEvent.click(canvas.getByRole('button', { name: 'Strict protection' }))
    await expect(canvas.getByText('You would stand out among 2,100 people instead of 84,000.')).toBeVisible()
    // People see the technical values before they copy them.
    const lines = canvas.getByText(/^My browser stands out/)
    await expect(lines).not.toHaveTextContent('Example GPU 12')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Add the technical values' }))
    await expect(lines).toHaveTextContent('Graphics chip: Example GPU 12, driver 551')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Add the technical values' }))
    await expectView(1280)
    window.scrollTo(0, 0)
  },
})

export const Narrow = meta.story({
  name: 'At 320px',
  globals: atWidth.narrow,
  render: () => <ResultPage />,
  play: async ({ canvas, canvasElement }) => {
    // Only the list, which has the same figures.
    await expect(shown(canvasElement)).toBe(false)
    await expect(canvas.getByText('You stand out among')).toBeVisible()
    await openEach(canvasElement)
    await expectView(320)
    window.scrollTo(0, 0)
  },
})

export const Dark = meta.story({ name: 'Dark', globals: onMidnight.wide, render: () => <ResultPage />, play: () => expectView(1280) })
