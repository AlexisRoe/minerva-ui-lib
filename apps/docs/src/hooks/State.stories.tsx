import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup } from 'minerva-ui-lib/components/button-group'
import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { Text } from 'minerva-ui-lib/components/text'
import { useCounter } from 'minerva-ui-lib/hooks/use-counter'
import { useHistoryState } from 'minerva-ui-lib/hooks/use-history-state'
import { useIsFirstRender } from 'minerva-ui-lib/hooks/use-is-first-render'
import { usePrevious } from 'minerva-ui-lib/hooks/use-previous'
import { useToggle } from 'minerva-ui-lib/hooks/use-toggle'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Hooks/State', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** Shows and hides the details of a report. */
export const UseToggle = meta.story({
  name: 'useToggle',
  render: function Details() {
    const [open, toggle] = useToggle()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Button variant="secondary" aria-expanded={open} onClick={() => toggle()}>
          Details
        </Button>
        {open && <Text>Reported by three people on Monday.</Text>}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Details', expanded: false })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('Reported by three people on Monday.')).toBeVisible()
    await userEvent.keyboard(' ')
    await expect(canvas.queryByText('Reported by three people on Monday.')).toBeNull()
  },
})

/** The steps of a short guide. It ends at 1 and at 4. */
export const UseCounter = meta.story({
  name: 'useCounter',
  render: function Guide() {
    const [step, { increment, decrement }] = useCounter(1, { min: 1, max: 4 })
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Text role="status">Step {step} of 4</Text>
        <ButtonGroup aria-label="Steps">
          <Button variant="secondary" onClick={decrement}>
            Back
          </Button>
          <Button variant="secondary" onClick={increment}>
            Next
          </Button>
        </ButtonGroup>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('Step 1 of 4')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}{Enter}{Enter}{Enter}')
    await expect(status).toHaveTextContent('Step 4 of 4')
  },
})

/** Type a note, then take steps back and forward. */
export const UseHistoryState = meta.story({
  name: 'useHistoryState',
  render: function Note() {
    const { state, set, undo, redo, canUndo, canRedo } = useHistoryState('')
    return (
      <div className="flex w-72 flex-col gap-4">
        <Field>
          <FieldLabel>Note</FieldLabel>
          <Input value={state} onChange={(event) => set(event.currentTarget.value)} />
        </Field>
        <ButtonGroup aria-label="Steps">
          <Button variant="secondary" disabled={!canUndo} focusableWhenDisabled onClick={undo}>
            Undo
          </Button>
          <Button variant="secondary" disabled={!canRedo} focusableWhenDisabled onClick={redo}>
            Redo
          </Button>
        </ButtonGroup>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Note' })
    await userEvent.tab()
    await userEvent.keyboard('Call')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}{Enter}')
    await expect(input).toHaveValue('Ca')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(input).toHaveValue('Cal')
  },
})

/** Says whether the number went up or down. */
export const UsePrevious = meta.story({
  name: 'usePrevious',
  render: function Reports() {
    const [reports, setReports] = useState(12)
    const before = usePrevious(reports)
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Text role="status">
          {reports} reports. {before !== null && `Before: ${before}.`}
        </Text>
        <Button variant="secondary" onClick={() => setReports(reports + 3)}>
          Add three reports
        </Button>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await expect(status).toHaveTextContent('12 reports.')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('15 reports. Before: 12.')
  },
})

/** The word "Updated" is left out as long as nothing was updated. */
export const UseIsFirstRender = meta.story({
  name: 'useIsFirstRender',
  render: function Findings() {
    const [findings, setFindings] = useState(2)
    const first = useIsFirstRender()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Text role="status">
          {findings} findings{first ? '' : ', updated'}
        </Text>
        <Button variant="secondary" onClick={() => setFindings(findings + 1)}>
          Check again
        </Button>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await expect(status).toHaveTextContent('2 findings')
    await expect(status).not.toHaveTextContent('updated')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('3 findings, updated')
  },
})
