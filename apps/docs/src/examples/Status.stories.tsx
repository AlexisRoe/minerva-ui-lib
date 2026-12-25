import { Alert, AlertAction, AlertDescription, AlertTitle, type AlertVariant } from 'minerva-ui-lib/components/alert'
import { Badge, type BadgeVariant } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import type { ReactElement } from 'react'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

/* Every state side by side, to compare the colours (ADR 0044). */
const meta = preview.meta({ title: 'Examples/States', parameters: { a11y: { context: 'body' } } })

const badges: readonly { variant: BadgeVariant; label: string }[] = [
  { variant: 'default', label: 'New' },
  { variant: 'info', label: 'Info' },
  { variant: 'success', label: 'Released' },
  { variant: 'warning', label: 'Warning' },
  { variant: 'error', label: 'Failed' },
  { variant: 'suspicious', label: 'Suspicious' },
  { variant: 'secondary', label: 'Archived' },
  { variant: 'outline', label: 'Newsletter' },
]

const alerts: readonly { variant: AlertVariant; title: string; text: string; action?: string }[] = [
  { variant: 'default', title: 'New lessons arrive on Monday', text: 'They take about five minutes each.' },
  { variant: 'info', title: 'The connector was changed today', text: 'New settings apply within an hour.' },
  { variant: 'success', title: 'The mailbox is connected', text: 'New reports arrive from now on.' },
  { variant: 'warning', title: 'The certificate runs out in seven days', text: 'After that, no new reports arrive.', action: 'Renew' },
  { variant: 'error', title: 'Reports could not be loaded', text: 'The server did not answer. Nothing was lost.', action: 'Try again' },
  { variant: 'suspicious', title: 'This email is suspicious', text: 'The link leads to a page that asks for a password.', action: 'Review' },
]

function States(): ReactElement {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-4 py-10 sm:p-10">
      <Heading level={1}>States</Heading>
      <section aria-labelledby="badges" className="flex flex-col gap-4">
        <Heading level={2} size="title" id="badges">
          Badges
        </Heading>
        <Text className="text-muted-foreground">The word says it, the colour helps to find it.</Text>
        <ul className="flex list-none flex-wrap gap-2.5">
          {badges.map(({ variant, label }) => (
            <Badge key={variant} variant={variant} render={<li />}>
              {label}
            </Badge>
          ))}
        </ul>
      </section>
      <section aria-labelledby="alerts" className="flex flex-col gap-4">
        <Heading level={2} size="title" id="alerts">
          Alerts
        </Heading>
        {alerts.map(({ variant, title, text, action }) => (
          <Alert key={variant} variant={variant} role="note">
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>{text}</AlertDescription>
            {action && (
              <AlertAction>
                <Button variant="secondary">{action}</Button>
              </AlertAction>
            )}
          </Alert>
        ))}
      </section>
    </main>
  )
}

/** No two states look alike: each has its own fill, and each alert its own icon. */
const different = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  const fills = [...canvasElement.querySelectorAll('[data-slot=badge]')].map((badge) => getComputedStyle(badge).backgroundColor)
  await expect(new Set(fills).size).toBe(badges.length)
  const icons = [...canvasElement.querySelectorAll('[data-slot=alert] > svg')].map((icon) => icon.innerHTML)
  await expect(new Set(icons).size).toBe(alerts.length)
}

export const Light = meta.story({ globals: { ground: 'paper' }, render: () => <States />, play: different })
export const Dark = meta.story({ globals: { ground: 'night' }, render: () => <States />, play: different })
