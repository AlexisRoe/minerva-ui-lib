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

function NotLoaded() {
  return (
    <Alert variant="error">
      <AlertTitle>Reports could not be loaded</AlertTitle>
      <AlertDescription>The server did not answer. Nothing was lost.</AlertDescription>
      <AlertAction>
        <Button variant="secondary">Try again</Button>
      </AlertAction>
    </Alert>
  )
}

function Alerts() {
  return (
    <div className="flex max-w-xl flex-col gap-4 p-4">
      <Alert role="note">
        <AlertTitle>New lessons arrive on Monday</AlertTitle>
        <AlertDescription>They take about five minutes each.</AlertDescription>
      </Alert>
      <Alert variant="info" role="note">
        <AlertTitle>The connector was changed today</AlertTitle>
        <AlertDescription>New settings apply within an hour.</AlertDescription>
      </Alert>
      <Alert variant="warning" role="note">
        <AlertTitle>The certificate runs out in seven days</AlertTitle>
        <AlertDescription>After that, no new reports arrive. Renew it in the connector settings.</AlertDescription>
      </Alert>
      <NotLoaded />
      <Alert icon={null} role="note">
        <AlertDescription>Without a title and without an icon.</AlertDescription>
      </Alert>
    </div>
  )
}

const variants = ['default', 'info', 'warning', 'error']

async function check({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  // Each variant has its own colour and its own icon.
  const alerts = variants.map((variant) => canvasElement.querySelector(`[data-variant="${variant}"]`) as HTMLElement)
  const titles = alerts.map((alert) => getComputedStyle(alert.querySelector('[data-slot="alert-title"]') as Element).color)
  await expect(new Set(titles).size).toBe(4)
  await expect(new Set(alerts.map((alert) => alert.querySelector('svg')?.innerHTML)).size).toBe(4)
  // What to read keeps the full ink in all of them.
  const texts = alerts.map((alert) => getComputedStyle(alert.querySelector('[data-slot="alert-description"]') as Element).color)
  await expect(new Set(texts).size).toBe(1)
  await expect(canvas.getByRole('alert')).toHaveTextContent('Reports could not be loaded')
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toHaveFocus()
}

export const OnPaper = meta.story({ name: 'On Paper', globals: { ground: 'paper' }, render: () => <Alerts />, play: check })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Alerts />, play: check })

function Load() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex max-w-xl flex-col items-start gap-4 p-4">
      <Button onClick={() => setFailed(true)}>Load reports</Button>
      {failed && <NotLoaded />}
    </div>
  )
}

/** It appears when something happens, and leaves focus where it is. */
export const Appears = meta.story({
  name: 'Appears after an action',
  render: () => <Load />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('alert')).toBeNull()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByRole('alert')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Load reports' })).toHaveFocus()
  },
})
