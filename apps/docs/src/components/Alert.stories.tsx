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
    <Alert variant="destructive">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 5v3.5M8 11v.1" />
      </svg>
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
      <NotLoaded />
      <Alert role="note">
        <AlertDescription>The connector was changed today. New settings apply within an hour.</AlertDescription>
      </Alert>
    </div>
  )
}

async function check(canvasElement: HTMLElement, red: string): Promise<void> {
  const canvas = within(canvasElement)
  // The title is red, and what to read is not.
  await expect(getComputedStyle(canvas.getByText('Reports could not be loaded')).color).toBe(red)
  await expect(getComputedStyle(canvas.getByText(/^The server did not answer/)).color).not.toBe(red)
  await expect(canvas.getByRole('alert')).toHaveTextContent('Reports could not be loaded')
  await expect(canvas.getByRole('note')).toBeVisible()
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toHaveFocus()
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Alerts />,
  play: async ({ canvasElement }) => check(canvasElement, 'rgb(198, 40, 40)'),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Alerts />,
  play: async ({ canvasElement }) => check(canvasElement, 'rgb(249, 112, 102)'),
})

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
