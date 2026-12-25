import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Button } from 'minerva-ui-lib/components/button'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Alert',
  component: Alert,
  parameters: { grounds: ['paper', 'night'] },
})

const variants = ['default', 'info', 'success', 'warning', 'error', 'suspicious']

async function check({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  // Each variant has its own colour and its own icon.
  const alerts = variants.map((variant) => canvasElement.querySelector(`[data-variant="${variant}"]`) as HTMLElement)
  const titles = alerts.map((alert) => getComputedStyle(alert.querySelector('[data-slot="alert-title"]') as Element).color)
  await expect(new Set(titles).size).toBe(variants.length)
  await expect(new Set(alerts.map((alert) => alert.querySelector('svg')?.innerHTML)).size).toBe(variants.length)
  // What to read keeps the full ink in all of them.
  const texts = alerts.map((alert) => getComputedStyle(alert.querySelector('[data-slot="alert-description"]') as Element).color)
  await expect(new Set(texts).size).toBe(1)
  await expect(canvas.getByRole('alert')).toHaveTextContent('Reports could not be loaded')
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toHaveFocus()
}

/** Something failed. Say what it means, and offer the way out. */
export const ErrorVariant = meta.story({
  name: 'Error',
  render: () => (
    <Alert variant="error">
      <AlertTitle>Reports could not be loaded</AlertTitle>
      <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
      <AlertAction>
        <Button variant="secondary">Try again</Button>
      </AlertAction>
    </Alert>
  ),
})

/** What Minerva found out about an email. The backend decides that it is suspicious, never the page. */
export const Suspicious = meta.story({
  name: 'Suspicious',
  render: () => (
    <Alert variant="suspicious" role="note">
      <AlertTitle>This email is suspicious</AlertTitle>
      <AlertDescription>The link leads to a page that asks for a password.</AlertDescription>
    </Alert>
  ),
})

/** Something still works, but needs care soon. */
export const Warning = meta.story({
  name: 'Warning',
  render: () => (
    <Alert variant="warning" role="note">
      <AlertTitle>The certificate runs out in seven days</AlertTitle>
      <AlertDescription>After that, no new reports arrive. Renew it in the connector settings.</AlertDescription>
    </Alert>
  ),
})

/** Something worked, and people want to see it on the page later too. For a short confirmation use a `Toast`. */
export const Success = meta.story({
  name: 'Success',
  render: () => (
    <Alert variant="success" role="note">
      <AlertTitle>The mailbox is connected</AlertTitle>
      <AlertDescription>New reports arrive from now on.</AlertDescription>
    </Alert>
  ),
})

/** Good to know, with nothing to do. */
export const Info = meta.story({
  name: 'Info',
  render: () => (
    <Alert variant="info" role="note">
      <AlertTitle>The connector was changed today</AlertTitle>
      <AlertDescription>New settings apply within an hour.</AlertDescription>
    </Alert>
  ),
})

/** A message that needs no colour, such as an announcement. */
export const Default = meta.story({
  name: 'Default',
  render: () => (
    <Alert role="note">
      <AlertTitle>New lessons arrive on Monday</AlertTitle>
      <AlertDescription>They take about five minutes each.</AlertDescription>
    </Alert>
  ),
})

/** A single sentence that needs neither a title nor an icon. */
export const WithoutIcon = meta.story({
  name: 'Without an icon',
  render: () => (
    <Alert icon={null} role="note">
      <AlertDescription>Reports from last year were moved to the archive.</AlertDescription>
    </Alert>
  ),
})

/** Add it to the page when the thing happens. Screen readers read it at once, and focus stays where it is. */
export const Appears = meta.story({
  name: 'Appears after an action',
  render: function LoadReports() {
    const [failed, setFailed] = useState(false)
    return (
      <div className="flex max-w-xl flex-col items-start gap-4 p-4">
        <Button onClick={() => setFailed(true)}>Load reports</Button>
        {failed && (
          <Alert variant="error">
            <AlertTitle>Reports could not be loaded</AlertTitle>
            <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
          </Alert>
        )}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('alert')).toBeNull()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByRole('alert')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Load reports' })).toHaveFocus()
  },
})

/** Every variant in a Midnight view. */
export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex max-w-xl flex-col gap-4 p-4">
      <Alert role="note">
        <AlertTitle>New lessons arrive on Monday</AlertTitle>
        <AlertDescription>They take about five minutes each.</AlertDescription>
      </Alert>
      <Alert variant="info" role="note">
        <AlertTitle>The connector was changed today</AlertTitle>
        <AlertDescription>New settings apply within an hour.</AlertDescription>
      </Alert>
      <Alert variant="success" role="note">
        <AlertTitle>The mailbox is connected</AlertTitle>
        <AlertDescription>New reports arrive from now on.</AlertDescription>
      </Alert>
      <Alert variant="warning" role="note">
        <AlertTitle>The certificate runs out in seven days</AlertTitle>
        <AlertDescription>After that, no new reports arrive. Renew it in the connector settings.</AlertDescription>
      </Alert>
      <Alert variant="error">
        <AlertTitle>Reports could not be loaded</AlertTitle>
        <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
        <AlertAction>
          <Button variant="secondary">Try again</Button>
        </AlertAction>
      </Alert>
      <Alert variant="suspicious" role="note">
        <AlertTitle>This email is suspicious</AlertTitle>
        <AlertDescription>The link leads to a page that asks for a password.</AlertDescription>
      </Alert>
      <Alert icon={null} role="note">
        <AlertDescription>Without a title and without an icon.</AlertDescription>
      </Alert>
    </div>
  ),
  play: check,
})

export const OnPaper = OnMidnight.extend({
  name: 'Variants on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: check,
})
