import { Alert, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Code } from 'minerva-ui-lib/components/code'
import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { Section } from 'minerva-ui-lib/components/section'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Text } from 'minerva-ui-lib/components/text'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle } from 'minerva-ui-lib/minerva/feature-card'
import { GridRails, SectionRule } from 'minerva-ui-lib/minerva/grid-rails'
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
import type { ReactElement, ReactNode } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Footer, Navigation, type SectionName } from '../minerva/parts.tsx'
import { expectView, onPaper, parcel } from '../views/frame.tsx'

/* The website layout (DESIGN.md, Choose the layout): pages people read. For tools, see Desktop app. */
const meta = preview.meta({ title: 'Examples/Website', parameters: { grounds: ['paper'], a11y: { context: 'body' } } })

/** The bar at the top and the footer. The bar has the one primary action, the same on every page. */
function Site({ current, children }: { current?: SectionName; children: ReactNode }): ReactElement {
  return (
    <>
      <SkipLink />
      <div className="relative">
        <GridRails />
        <Container className="sticky top-0 z-40 pt-4">
          <Navigation {...(current ? { current } : {})} />
        </Container>
        <main id="main" className="relative">
          {children}
        </main>
        <SectionRule />
        <Container className="relative py-12">
          <Footer />
        </Container>
      </div>
    </>
  )
}

/** Names a band, then says something about it. */
function Opening({ id, name, title, children }: { id: string; name: string; title: string; children: ReactNode }): ReactElement {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <EyebrowPill>{name}</EyebrowPill>
      <Heading level={2} id={id} className="max-sm:text-h3">
        {title}
      </Heading>
      <Text className="max-w-xl text-muted-foreground">{children}</Text>
    </div>
  )
}

const features = [
  { title: 'Report in seconds', text: 'One button in Outlook, and one short confirmation.' },
  { title: 'Findings in plain words', text: 'What was checked, what was found, and what to do next.' },
  { title: 'Teams, not people', text: 'Totals for each team. Nobody is ranked or named.' },
]

const steps = [
  { title: 'Somebody reports an email', text: 'They need no training for it, and a wrong guess is fine.' },
  { title: 'Minerva explains what it found', text: 'It suggests a next step. Your administrator decides.' },
  { title: 'The reporter gets an answer', text: 'Thanks, what it was, and one thing to remember.' },
]

function ProductPage(): ReactElement {
  return (
    <Site>
      <Section aria-labelledby="hero">
        <Container className="flex flex-col items-center gap-12">
          <div className="flex flex-col items-center gap-6 text-center">
            <Heading level={1} size="display" id="hero" className="max-w-4xl max-md:text-h2 max-sm:text-h3">
              Your employees see it first
            </Heading>
            <Text className="max-w-xl text-muted-foreground">
              Minerva makes suspicious emails easy to report, and helps you decide what to do with them. Open source, on your own server.
            </Text>
            <Link href="/docs" className={`${buttonVariants({ variant: 'secondary' })} no-underline`}>
              Read the documentation
            </Link>
          </div>
          {/* The product is the picture. */}
          <EmailSummaryCard {...parcel} className="w-full max-w-2xl" />
        </Container>
      </Section>
      <SectionRule />
      <Section aria-labelledby="features">
        <Container className="flex flex-col gap-12">
          <Opening id="features" name="Report" title="See the risk, not the person">
            Every report helps, also the harmless ones.
          </Opening>
          <div className="grid gap-6 lg:grid-cols-3">
            {features.map(({ title, text }) => (
              <FeatureCard key={title}>
                <FeatureCardHeader>
                  <FeatureCardTitle render={(props) => <h3 {...props} />}>{title}</FeatureCardTitle>
                  <FeatureCardDescription>{text}</FeatureCardDescription>
                </FeatureCardHeader>
              </FeatureCard>
            ))}
          </div>
        </Container>
      </Section>
      <SectionRule />
      <Section aria-labelledby="steps">
        <Container className="flex flex-col gap-12">
          <Opening id="steps" name="Respond" title="From report to answer">
            Three steps, and nobody has to be a security specialist.
          </Opening>
          <ol className="grid list-none gap-6 lg:grid-cols-3">
            {steps.map(({ title, text }, index) => (
              <li key={title} className="grid">
                <FeatureCard>
                  <FeatureCardHeader>
                    <StepNumeral aria-hidden="true">{index + 1}</StepNumeral>
                    <FeatureCardTitle render={(props) => <h3 {...props} />}>{title}</FeatureCardTitle>
                    <FeatureCardDescription>{text}</FeatureCardDescription>
                  </FeatureCardHeader>
                </FeatureCard>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
    </Site>
  )
}

const chapters = [
  { label: 'Before you start', href: '/docs/before-you-start' },
  { label: 'Connect a mailbox', href: '/docs/connect-a-mailbox' },
  { label: 'Invite your team', href: '/docs/invite-your-team' },
]
const here = '/docs/connect-a-mailbox'

function DocumentationPage(): ReactElement {
  return (
    <Site current="Docs">
      <Container className="grid gap-12 py-12 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Documentation">
          <ul className="flex list-none flex-col items-start gap-1">
            {chapters.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={href === here ? 'page' : undefined}
                  className="inline-flex min-h-9 items-center text-label no-underline hover:underline aria-[current]:font-medium"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="flex min-w-0 max-w-2xl flex-col gap-6">
          <Heading level={1} className="max-sm:text-h3">
            Connect a mailbox
          </Heading>
          <Text size="lead">Minerva needs one mailbox that receives the reports of your employees.</Text>
          <Heading level={2} size="title" className="pt-4">
            Choose an address
          </Heading>
          <Text>
            Create a mailbox that nobody uses for anything else, such as <Code>reports@example.com</Code>. Its members can read every reported email, so keep
            the list short.
          </Text>
          <Alert variant="info" role="note">
            <AlertTitle>You can change it later</AlertTitle>
            <AlertDescription>Reports that have already arrived stay where they are.</AlertDescription>
          </Alert>
          <Heading level={2} size="title" className="pt-4">
            Enter it in the settings
          </Heading>
          <Text>
            Open <Link href="/settings/connectors">Settings, Connectors</Link>, enter the address and save. Then report a harmless email to see that it arrives.
          </Text>
        </article>
      </Container>
    </Site>
  )
}

const website = (width: 320 | 1280) => async (): Promise<void> => {
  // A website has the bar and the footer, and no sidebar.
  await expect(document.querySelector('[data-slot=site-nav]')).toBeVisible()
  await expect(document.querySelector('[data-slot=site-footer]')).not.toBeNull()
  await expect(document.querySelector('[data-slot=sidebar-provider]')).toBeNull()
  await expectView(width)
}

export const Product = meta.story({ name: 'Product page', globals: onPaper.wide, render: () => <ProductPage />, play: website(1280) })
export const ProductNarrow = meta.story({ name: 'Product page at 320px', globals: onPaper.narrow, render: () => <ProductPage />, play: website(320) })
export const Documentation = meta.story({ name: 'Documentation page', globals: onPaper.wide, render: () => <DocumentationPage />, play: website(1280) })
export const DocumentationNarrow = meta.story({
  name: 'Documentation page at 320px',
  globals: onPaper.narrow,
  render: () => <DocumentationPage />,
  play: website(320),
})
