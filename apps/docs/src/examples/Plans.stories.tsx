import { Badge } from 'minerva-ui-lib/components/badge'
import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Container } from 'minerva-ui-lib/components/container'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { Text } from 'minerva-ui-lib/components/text'
import { FlagIcon, InboxIcon, MessageCircleIcon, SearchIcon, ZapIcon } from 'minerva-ui-lib/icons'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import type { ReactElement } from 'react'
import preview from '../../.storybook/preview.tsx'
import { expectView, onMidnight, onPaper, viewParameters } from '../views/frame.tsx'

/* Parts of a website: steps with icons, plans with the middle one reversed, and an empty state. Names and figures are invented. */
const meta = preview.meta({ title: 'Examples/Plans, steps and empty state', parameters: viewParameters })

const steps = [
  { name: 'Report', icon: <FlagIcon size={20} /> },
  { name: 'Inspect', icon: <SearchIcon size={20} /> },
  { name: 'Decide', icon: <ZapIcon size={20} /> },
  { name: 'Answer', icon: <MessageCircleIcon size={20} /> },
]

const plans = [
  {
    name: 'Community',
    price: '€0',
    text: 'On your own server, free for ever.',
    points: ['Every feature', 'Open source', 'Help from the community'],
    action: 'Install',
  },
  {
    name: 'Hosted',
    price: '€2',
    text: 'We run it for you, in Germany.',
    points: ['Everything in Community', 'Updates', 'Backups', 'Help by email'],
    action: 'Try it free',
    best: true,
  },
  {
    name: 'Company',
    price: '€5',
    text: 'For several mail systems.',
    points: ['Everything in Hosted', 'SSO and access log', 'Help by phone'],
    action: 'Talk to us',
  },
]

function Page(): ReactElement {
  return (
    <main>
      <Container className="flex flex-col gap-16 py-12">
        <Heading level={1} size="display-alt" stepDown>
          Pick a plan
        </Heading>
        <ol className="flex list-none flex-wrap items-start gap-4">
          {steps.map(({ name, icon }) => (
            <li key={name} className="flex min-w-0 items-start gap-4 not-last:flex-1">
              <span className="flex flex-col items-center gap-2">
                <span className="flex size-10 items-center justify-center ring-1 ring-border">{icon}</span>
                <Text size="caption" className="font-bold tracking-wide uppercase">
                  {name}
                </Text>
              </span>
              <span aria-hidden="true" className="mt-5 h-0.5 flex-1 bg-foreground max-sm:hidden in-[li:last-child]:hidden" />
            </li>
          ))}
        </ol>
        <ul className="grid list-none gap-6 lg:grid-cols-3">
          {plans.map(({ name, price, text, points, action, best }) => (
            <li
              key={name}
              // The reversed plan is dark on both grounds. The hard shadow marks it where the page is dark too.
              {...(best ? { 'data-ground': 'night' } : {})}
              className={`flex min-w-0 flex-col gap-6 bg-card p-6 text-card-foreground ring-1 ring-border ${best ? 'shadow-raised' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <EyebrowPill>{name}</EyebrowPill>
                {best && <Badge variant="info">Most popular</Badge>}
              </div>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-display font-black">{price}</span>
                <span className="font-mono text-mono">/ person / month</span>
              </p>
              <Text className="text-muted-foreground">{text}</Text>
              <ul className="flex flex-1 list-none flex-col border-t border-border">
                {points.map((point) => (
                  <li key={point} className="border-b border-border py-3 font-body text-body">
                    {point}
                  </li>
                ))}
              </ul>
              <Link href={`/plans/${name.toLowerCase()}`} className={buttonVariants({ variant: best ? 'primary' : 'secondary' })}>
                {action}
              </Link>
            </li>
          ))}
        </ul>
        <EmptyState className="min-h-96 ring-1 ring-border">
          <EmptyStateHeader>
            <EmptyStateMedia>
              <InboxIcon />
            </EmptyStateMedia>
            <EyebrowPill>No reports</EyebrowPill>
            <EmptyStateTitle className="text-h3" render={(props) => <h2 {...props} />}>
              Nothing here yet.
            </EmptyStateTitle>
            <EmptyStateDescription>Connect a mailbox, and the first report will appear here.</EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateContent>
            <Link href="/settings/connectors" className={buttonVariants()}>
              Connect a mailbox
            </Link>
          </EmptyStateContent>
        </EmptyState>
      </Container>
    </main>
  )
}

export const Light = meta.story({ globals: onPaper.wide, render: () => <Page />, play: () => expectView(1280) })
export const Dark = meta.story({ globals: onMidnight.wide, render: () => <Page />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Page />, play: () => expectView(320) })
