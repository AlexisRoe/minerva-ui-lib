import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { PageContents } from 'minerva-ui-lib/components/page-contents'
import { SkipLink } from 'minerva-ui-lib/components/skip-link'
import { Text } from 'minerva-ui-lib/components/text'
import { UntrustedEmailAddress } from 'minerva-ui-lib/security'
import type { ReactElement, ReactNode } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { Footer, Navigation } from '../../minerva/parts.tsx'
import { atWidth, expectView, onMidnight } from '../../views/frame.tsx'

const meta = preview.meta({ title: 'Patterns/Screens/Guide', parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } } })

const parts = [
  { id: 'short', title: 'The short answer' },
  { id: 'read', title: 'Read from the right' },
  { id: 'name', title: 'The name proves nothing' },
  { id: 'limits', title: 'What an address cannot tell' },
  { id: 'further', title: 'Read further' },
] as const

function Part({ id, children }: { id: (typeof parts)[number]['id']; children: ReactNode }): ReactElement {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-24 flex-col gap-4">
      <Heading level={2} size="quote" id={`${id}-title`}>
        {parts.find((part) => part.id === id)?.title}
      </Heading>
      {children}
    </section>
  )
}

const further = [
  {
    title: 'Phishing: spot and report scam messages',
    from: 'an invented public office',
    kind: 'Guide',
    takes: '4 minutes',
    why: 'Start here. It uses no technical words.',
    checked: '2026-12-01',
  },
  {
    title: 'How mail servers check a sender',
    from: 'an invented standards group',
    kind: 'Standard',
    takes: '40 minutes',
    why: 'For administrators who set up the checks.',
    checked: '2026-11-18',
  },
  {
    title: 'Practise with ten addresses',
    from: 'Minerva',
    kind: 'Exercise',
    takes: '5 minutes',
    why: 'Try what you read here. Nobody sees your answers.',
    checked: '2026-12-20',
  },
]
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Who wrote it, how long it takes, why it is worth it, and when somebody last looked at the link. */
function Further(): ReactElement {
  return (
    <ul className="flex list-none flex-col border-t border-border">
      {further.map(({ title, from, kind, takes, why, checked }) => (
        <li key={title} className="flex flex-col gap-1.5 border-b border-border py-5">
          <Text size="name">
            {kind}, {takes}
          </Text>
          <Link href="https://example.com/" className="self-start text-lead">
            {title}
          </Link>
          <Text>{why}</Text>
          <Text size="label" className="text-muted-foreground">
            By {from}. Link checked on <time dateTime={checked}>{day.format(new Date(checked))}</time>.
          </Text>
        </li>
      ))}
    </ul>
  )
}

function GuidePage(): ReactElement {
  return (
    <>
      <SkipLink />
      <Navigation current="Docs" />
      <Container render={<main id="main" />} className="grid gap-8 py-8 lg:grid-cols-[16rem_minmax(0,42rem)] lg:gap-16 lg:py-16">
        <header className="flex flex-col gap-4 lg:col-start-2">
          <Text size="name">Guide, 3 minutes</Text>
          <Heading level={1} size="h2" stepDown>
            How to read a sender address
          </Heading>
          <Text size="lead">The part that counts is short, and it stands at the end.</Text>
        </header>
        {/* After the headline in the page, and beside it in a wide window. */}
        <PageContents parts={parts} className="self-start lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1" />
        <div className="flex min-w-0 flex-col gap-12 lg:col-start-2">
          <Part id="short">
            <Text>Find the @ sign. Look at what comes after it. The last two words, with the dot between them, say who really runs the address.</Text>
            <Card>
              <CardContent className="flex flex-col gap-3">
                <Text size="name">An example</Text>
                <div className="text-lead wrap-anywhere">
                  <UntrustedEmailAddress address="support@bank.example.com" />
                </div>
                <Text>
                  This address belongs to <strong>example.com</strong>. The word “bank” is only a name that example.com chose.
                </Text>
              </CardContent>
            </Card>
          </Part>
          <Part id="read">
            <Text>
              We read from left to right, so the first word gets the attention. In an address, the owner stands at the right. Somebody who owns example.com can
              put any word in front of it.
            </Text>
            <Text>
              Go from the end to the left. Stop after the second word. In a few countries the ending has two parts, such as .co.uk, so stop after the third.
            </Text>
          </Part>
          <Part id="name">
            <Text>
              Most apps show a name instead of the address. The sender types that name, and nobody checks it. On a phone, tap the name to see the address.
            </Text>
            <Text>If the name and the address do not fit together, report the email. A wrong guess is fine.</Text>
          </Part>
          <Part id="limits">
            <Text>
              A correct address does not make an email safe. The account may be in the wrong hands. When an email asks for money or a password, ask the person
              in another way.
            </Text>
          </Part>
          <Part id="further">
            <Further />
          </Part>
        </div>
      </Container>
      <div className="border-t border-border py-12 print:hidden">
        <Container>
          <Footer />
        </Container>
      </div>
    </>
  )
}

const contents = (canvasElement: HTMLElement) => within(within(canvasElement).getByRole('navigation', { name: 'On this page' }))
const top = (element: Element): number => element.getBoundingClientRect().top

/** Marks the current part while somebody scrolls, and goes to a part by keyboard. */
async function readOnWide({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const link = (name: string): HTMLElement => contents(canvasElement).getByRole('link', { name })
  const heading = (name: string): HTMLElement => within(canvasElement).getByRole('heading', { name })
  await waitFor(() => expect(link('The short answer')).toHaveAttribute('aria-current', 'location'))
  within(canvasElement).getByRole('region', { name: 'Read from the right' }).scrollIntoView()
  await waitFor(() => expect(link('Read from the right')).toHaveAttribute('aria-current', 'location'))
  await expect(link('The short answer')).not.toHaveAttribute('aria-current')
  // Still there after scrolling, below the bar at the top.
  await expect(link('The short answer')).toBeVisible()
  await expect(top(link('The short answer'))).toBeGreaterThan(96)
  link('Read from the right').focus()
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(link('The name proves nothing')).toHaveAttribute('aria-current', 'location'))
  await waitFor(() => expect(top(heading('The name proves nothing'))).toBeCloseTo(96, -1))
  await expectView(1280)
  // Longer than the jump to the part. Then it is people who scroll, and the place counts again.
  await new Promise((resolve) => setTimeout(resolve, 300))
  window.scrollTo(0, 0)
  await waitFor(() => expect(link('The short answer')).toHaveAttribute('aria-current', 'location'))
}

/**
 * How do I explain one thing so that people find the part they need? For a text of more than two screens: a guide, a
 * policy, a help page. The short answer comes first, the contents show the rest, and the end leads further.
 */
export const Wide = meta.story({ name: 'At 1280px', globals: atWidth.wide, render: () => <GuidePage />, play: readOnWide })

export const Narrow = meta.story({
  name: 'At 320px',
  globals: atWidth.narrow,
  render: () => <GuidePage />,
  play: async ({ canvasElement }) => {
    const trigger = contents(canvasElement).getByRole('button', { name: 'On this page' })
    const title = within(canvasElement).getByRole('heading', { level: 1 })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(top(trigger)).toBeGreaterThan(title.getBoundingClientRect().bottom)
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(contents(canvasElement).getByRole('link', { name: 'Read further' })).toBeVisible())
    await expectView(320)
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(contents(canvasElement).queryByRole('link')).toBeNull())
  },
})

export const Dark = meta.story({ name: 'Dark', globals: onMidnight.wide, render: () => <GuidePage />, play: () => expectView(1280) })
