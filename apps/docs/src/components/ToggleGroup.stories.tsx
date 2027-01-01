import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/ToggleGroup',
  component: ToggleGroup,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

function Example() {
  return (
    <div className="flex flex-col gap-6">
      <ToggleGroup aria-label="Period" defaultValue={['week']}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Teams" multiple variant="outline" defaultValue={['legal']}>
        <ToggleGroupItem value="finance">Finance</ToggleGroupItem>
        <ToggleGroupItem value="legal">Legal</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

/** Tab stops once at each group, the arrow keys move inside, and one or several can be on. */
async function check(canvasElement: HTMLElement, next = '{ArrowRight}'): Promise<void> {
  const canvas = within(canvasElement)
  const pressed = (group: string) =>
    within(canvas.getByRole('group', { name: group }))
      .queryAllByRole('button', { pressed: true })
      .map((b) => b.textContent)
  const button = (name: string) => canvas.getByRole('button', { name })
  await userEvent.tab()
  await waitFor(() => expect(canvas.getByRole('group', { name: 'Period' }).contains(document.activeElement)).toBe(true))
  button('Week').focus()
  await userEvent.keyboard(next)
  await waitFor(() => expect(button('Month')).toHaveFocus())
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(pressed('Period')).toEqual(['Month']))
  await userEvent.tab()
  await waitFor(() => expect(canvas.getByRole('group', { name: 'Teams' }).contains(document.activeElement)).toBe(true))
  button('Finance').focus()
  await userEvent.keyboard(' ')
  await waitFor(() => expect(pressed('Teams')).toEqual(['Finance', 'Legal']))
}

/** One of a few ways to look at the same content, such as the period of a chart. */
export const OnPaper = meta.story({
  name: 'One at a time',
  globals: { ground: 'light' },
  render: () => (
    <ToggleGroup aria-label="Period" defaultValue={['week']}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = within(within(canvasElement).getByRole('group', { name: 'Period' }))
    await expect(group.getAllByRole('button', { pressed: true }).map((button) => button.textContent)).toEqual(['Week'])
  },
})

/** Filters that can be combined. `outline` shows where each toggle ends, also when none is on. */
export const Multiple = meta.story({
  name: 'Several at once',
  render: () => (
    <ToggleGroup aria-label="Teams" multiple variant="outline" defaultValue={['legal']}>
      <ToggleGroupItem value="finance">Finance</ToggleGroupItem>
      <ToggleGroupItem value="legal">Legal</ToggleGroupItem>
      <ToggleGroupItem value="sales">Sales</ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Sales' }))
    await waitFor(() => expect(canvas.getAllByRole('button', { pressed: true }).map((button) => button.textContent)).toEqual(['Legal', 'Sales']))
  },
})

/** When one must always be on: keep the value yourself, and ignore an empty list. */
export const AlwaysOne = meta.story({
  name: 'Always one',
  render: function Period() {
    const [period, setPeriod] = useState(['week'])
    return (
      <ToggleGroup aria-label="Period" value={period} onValueChange={(value) => value.length > 0 && setPeriod(value)}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Week' }))
    await expect(canvas.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Day' }))
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'true'))
    await expect(canvas.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'false')
  },
})

/** For a narrow column beside the content. The up and down arrow keys move between the toggles. */
export const Vertical = meta.story({
  render: () => (
    <ToggleGroup aria-label="Period" orientation="vertical" variant="outline" defaultValue={['week']}>
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    canvas.getByRole('button', { name: 'Day' }).focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Week' })).toHaveFocus())
  },
})

/** When one of them has nothing to show yet, with the reason beside the group. */
export const DisabledItem = meta.story({
  name: 'One disabled',
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <ToggleGroup aria-label="Period" aria-describedby="period-reason" defaultValue={['week']}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="year" disabled>
          Year
        </ToggleGroupItem>
      </ToggleGroup>
      <p id="period-reason" className="font-body text-label font-normal">
        The year appears after 12 months of reports.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('group', { name: 'Period' })).toHaveAccessibleDescription(/12 months/)
    await expect(canvas.getByRole('button', { name: 'Year' })).toHaveAttribute('data-disabled')
    await expect(canvas.getByRole('button', { name: 'Day' })).not.toHaveAttribute('data-disabled')
  },
})

/** The same group in the dark mode. */
export const OnMidnight = OnPaper.extend({ name: 'Dark', globals: { ground: 'dark' } })

/** All of them together, with the keyboard. */
export const AllOnPaper = meta.story({
  name: 'All, light',
  tags: ['test-only'],
  globals: { ground: 'light' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The same on a page from right to left. */
export const RightToLeft = AllOnPaper.extend({
  name: 'Right to left',
  globals: { direction: 'rtl' },
  play: async ({ canvasElement, globals }) => check(canvasElement, arrows(globals).next),
})

export const AllOnMidnight = AllOnPaper.extend({ name: 'All, dark', globals: { ground: 'dark' } })
