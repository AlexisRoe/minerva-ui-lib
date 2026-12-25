import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Collapsible, CollapsibleArrow, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Label } from 'minerva-ui-lib/components/label'
import { Link } from 'minerva-ui-lib/components/link'
import { Meter, MeterLabel } from 'minerva-ui-lib/components/meter'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { Section } from 'minerva-ui-lib/components/section'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Text } from 'minerva-ui-lib/components/text'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
import { type ReactElement, useState } from 'react'
import { expect, screen, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Footer, Navigation } from '../minerva/parts.tsx'
import { expectView, onMidnight, onPaper, viewParameters } from '../views/frame.tsx'

/* A website with one strong headline, a card with a hard shadow and a black band. The email is invented. */
const meta = preview.meta({ title: 'Examples/Signals of an email', parameters: viewParameters })

type Source = 'Sender' | 'Links' | 'Content'

const signals: readonly { name: string; source: Source; value: string; weight: number; certain: number; state: { label: string; variant: BadgeVariant } }[] = [
  { name: 'Address', source: 'Sender', value: 'service@parcel.example.com', weight: 80, certain: 95, state: { label: 'Suspicious', variant: 'suspicious' } },
  { name: 'First contact', source: 'Sender', value: 'Never seen before', weight: 60, certain: 100, state: { label: 'Warning', variant: 'warning' } },
  { name: 'Signature', source: 'Sender', value: 'DKIM: none', weight: 55, certain: 100, state: { label: 'Failed', variant: 'error' } },
  { name: 'Link target', source: 'Links', value: 'parcel.example.com/track', weight: 90, certain: 85, state: { label: 'Suspicious', variant: 'suspicious' } },
  { name: 'Age of the domain', source: 'Links', value: '2 days', weight: 75, certain: 90, state: { label: 'Suspicious', variant: 'suspicious' } },
  { name: 'Redirects', source: 'Links', value: '0 of 5 allowed', weight: 20, certain: 80, state: { label: 'Nothing found', variant: 'outline' } },
  { name: 'Pressure', source: 'Content', value: '"Today only"', weight: 45, certain: 60, state: { label: 'Warning', variant: 'warning' } },
  { name: 'Password form', source: 'Content', value: '1 form', weight: 95, certain: 90, state: { label: 'Suspicious', variant: 'suspicious' } },
  { name: 'Language', source: 'Content', value: 'en-GB', weight: 10, certain: 70, state: { label: 'Info', variant: 'info' } },
]

const steps = [
  { title: 'Opened in a safe room', text: 'Nothing in the email can load, run or call home while Minerva looks at it.' },
  { title: 'Read signal by signal', text: 'Each signal is checked alone, so you can see what led to the result.' },
  { title: 'Explained in plain words', text: 'Minerva suggests a next step and says why. Your administrator decides.' },
]

/** The facts of one email on a card with a hard shadow, always dark. */
function Passport(): ReactElement {
  return (
    <div data-ground="night" className="flex w-full max-w-md flex-col bg-background text-foreground shadow-raised ring-1 ring-border">
      <div className="flex flex-col gap-3 p-6">
        <Text size="caption" className="font-bold tracking-wide uppercase">
          Email number
        </Text>
        <p className="font-mono text-h3 leading-tight">4711 a3f9</p>
      </div>
      <dl className="grid grid-cols-2">
        {[
          { term: 'Signals read', value: '36/39' },
          { term: 'Stand out', value: '7' },
        ].map(({ term, value }) => (
          <div key={term} className="flex flex-col gap-1 border-t border-border p-6 not-first:border-l">
            <dt className="font-body text-caption">{term}</dt>
            <dd className="font-display text-h3 font-black">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col items-start gap-3 border-t border-border p-6">
        <Badge variant="suspicious">Suspicious</Badge>
        <Text size="label">The link leads to a page that asks for a password. The domain is two days old.</Text>
      </div>
    </div>
  )
}

function Signals(): ReactElement {
  const [words, setWords] = useState('')
  const [source, setSource] = useState<string>('All')
  const wanted = words.trim().toLowerCase()
  const shown = signals.filter((signal) => (source === 'All' || signal.source === source) && signal.name.toLowerCase().includes(wanted))
  return (
    <Container className="flex flex-col gap-8">
      <Heading level={2} size="display-alt" id="signals" stepDown className="max-w-4xl">
        Nine signals and where they come from
      </Heading>
      <div className="flex flex-wrap items-end gap-6 border-t-2 border-border pt-6">
        <div className="flex w-full flex-col gap-2 sm:w-80">
          <Label htmlFor="search">Search signals</Label>
          <SearchField id="search" value={words} onValueChange={setWords} />
        </div>
        <div className="flex flex-col gap-2">
          <Text size="caption" id="source" className="leading-5 font-bold tracking-wide uppercase">
            Found in
          </Text>
          <ToggleGroup aria-labelledby="source" variant="outline" value={[source]} onValueChange={([next]) => setSource(next ?? 'All')}>
            {['All', 'Sender', 'Links', 'Content'].map((name) => (
              <ToggleGroupItem key={name} value={name}>
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <Text size="label" role="status" className="font-mono">
        {shown.length} of {signals.length} signals
      </Text>
      <ul className="grid list-none items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ name, value, weight, certain, state }) => (
          <li key={name} className="min-w-0">
            <Collapsible variant="raised">
              <h3>
                <CollapsibleTrigger className="flex flex-col gap-4 p-5">
                  <span className="flex w-full items-start justify-between gap-3">
                    <span className="font-display text-title font-black">{name}</span>
                    <CollapsibleArrow className="mt-1" />
                  </span>
                  <Badge variant={state.variant}>{state.label}</Badge>
                  <span className="font-mono text-mono wrap-anywhere">{value}</span>
                </CollapsibleTrigger>
              </h3>
              <div className="grid grid-cols-2 gap-4 px-5 pt-2 pb-5">
                <Meter value={weight}>
                  <MeterLabel className="text-caption font-bold tracking-wide uppercase">Weight</MeterLabel>
                </Meter>
                <Meter value={certain}>
                  <MeterLabel className="text-caption font-bold tracking-wide uppercase">Certain</MeterLabel>
                </Meter>
              </div>
              <CollapsibleContent className="mx-5 py-5 text-label">
                Minerva read this signal without opening the email on your device. It counts {weight} of 100 towards the result.
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ul>
    </Container>
  )
}

function Page(): ReactElement {
  return (
    <>
      <SkipLink />
      <Navigation current="Inspect" />
      <main id="main">
        <Section size="md" aria-labelledby="hero">
          <Container className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex min-w-0 flex-col items-start gap-8">
              <Heading level={1} size="display" id="hero" stepDown>
                What this email does not tell you
              </Heading>
              <Text size="lead" className="max-w-xl">
                Every email carries small signals that nobody shows you. Minerva reads them, puts them in order and says what they mean.
              </Text>
              <div className="flex flex-wrap gap-4">
                <Link href="#signals" className={`${buttonVariants()} no-underline`}>
                  Show all signals
                </Link>
                <Link href="/report" className={`${buttonVariants({ variant: 'secondary' })} no-underline`}>
                  Report an email
                </Link>
              </div>
            </div>
            <Passport />
          </Container>
        </Section>
        {/* A band of a website may turn dark. On the dark ground its edges keep it apart. */}
        <Section size="md" data-ground="night" aria-labelledby="how" className="border-y border-border bg-background text-foreground">
          <Container className="flex flex-col gap-10">
            <Heading level={2} size="h2" id="how" stepDown className="uppercase">
              How Minerva reads it
            </Heading>
            <ol className="grid list-none border-t border-border lg:grid-cols-3">
              {steps.map(({ title, text }, index) => (
                <li
                  key={title}
                  className="flex flex-col gap-3 py-8 not-first:border-t not-first:border-border lg:px-8 lg:first:pl-0 lg:not-first:border-t-0 lg:not-first:border-l"
                >
                  <StepNumeral aria-hidden="true" className="text-h2">
                    0{index + 1}
                  </StepNumeral>
                  <Heading level={3} size="title">
                    {title}
                  </Heading>
                  <Text className="text-muted-foreground">{text}</Text>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
        <Section size="md" aria-labelledby="signals">
          <Signals />
        </Section>
      </main>
      <div className="border-t border-border py-12">
        <Container>
          <Footer />
        </Container>
      </div>
    </>
  )
}

const filter = (width: 320 | 1280) => async (): Promise<void> => {
  await expectView(width)
  await userEvent.click(screen.getByRole('button', { name: 'Links' }))
  await expect(screen.getByRole('status')).toHaveTextContent('3 of 9 signals')
  await userEvent.click(screen.getByRole('button', { name: 'All' }))
  await userEvent.click(screen.getByRole('button', { name: /Link target/ }))
  await expect(await screen.findByText(/It counts 90 of 100/)).toBeVisible()
}

export const Light = meta.story({ globals: onPaper.wide, render: () => <Page />, play: filter(1280) })
export const Dark = meta.story({ globals: onMidnight.wide, render: () => <Page />, play: filter(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Page />, play: filter(320) })
