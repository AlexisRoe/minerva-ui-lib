import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import type { ReactElement } from 'react'
import { expect, screen } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onMidnight, onPaper, PageFrame, viewParameters } from '../views/frame.tsx'

/* An application page about one thing: how far it is, and its facts in a ruled list. All data is invented. */
const meta = preview.meta({ title: 'Examples/Progress of a case', parameters: viewParameters })

const steps = [
  { name: 'Reported', note: '23 December', state: 'done' },
  { name: 'Checked', note: '9 signals read', state: 'done' },
  { name: 'Decision', note: 'Waiting for you', state: 'now' },
  { name: 'Answered', note: 'Not yet', state: 'open' },
] as const

const numeral = {
  done: 'bg-foreground text-background',
  now: 'bg-warning text-warning-foreground ring-1 ring-border ring-inset',
  open: 'ring-1 ring-border ring-inset',
}

const facts = [
  { name: 'Password form', points: '95' },
  { name: 'Link target', points: '90' },
  { name: 'Address', points: '80' },
]

function Case(): ReactElement {
  return (
    <PageFrame current="/inspect/4711" trail={{ label: 'Inspect', href: '/inspect', here: '#4711' }}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col items-start gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="suspicious">Suspicious</Badge>
            <EyebrowPill>Waiting for a decision</EyebrowPill>
          </div>
          <Heading level={1}>Case #4711</Heading>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button>Quarantine email</Button>
          <Button variant="secondary">Mark as safe</Button>
        </div>
      </div>
      <ol className="grid list-none ring-1 ring-border sm:grid-cols-2 xl:grid-cols-4" aria-label="Progress">
        {steps.map(({ name, note, state }, index) => (
          <li
            key={name}
            aria-current={state === 'now' ? 'step' : undefined}
            className="flex flex-col gap-2 border-border p-5 not-first:border-t sm:nth-2:border-t-0 sm:even:border-l xl:not-first:border-t-0 xl:not-first:border-l"
          >
            <span className="flex items-center gap-3">
              <span aria-hidden="true" className={`flex size-6 items-center justify-center font-mono text-caption ${numeral[state]}`}>
                {index + 1}
              </span>
              <Text size="caption" className="font-bold tracking-wide uppercase">
                {name}
              </Text>
            </span>
            <Text size="label" className={state === 'now' ? 'font-bold' : 'text-muted-foreground'}>
              {note}
            </Text>
          </li>
        ))}
      </ol>
      <section aria-labelledby="weight" className="flex flex-col gap-4">
        <Heading level={2} size="title" id="weight">
          What counted most
        </Heading>
        <dl className="flex flex-col ring-1 ring-border">
          {facts.map(({ name, points }) => (
            <div key={name} className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
              <dt className="font-body text-body">{name}</dt>
              <dd className="font-mono text-mono">{points} of 100</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 px-5 py-4">
            <dt className="font-body text-body font-bold">Result</dt>
            <dd className="font-display text-quote font-black">88</dd>
          </div>
        </dl>
      </section>
    </PageFrame>
  )
}

const check = (width: 320 | 1280) => async (): Promise<void> => {
  await expectView(width)
  await expect(screen.getByText('Decision').closest('li')).toHaveAttribute('aria-current', 'step')
}

export const Light = meta.story({ globals: onPaper.wide, render: () => <Case />, play: check(1280) })
export const Dark = meta.story({ globals: onMidnight.wide, render: () => <Case />, play: check(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Case />, play: check(320) })
