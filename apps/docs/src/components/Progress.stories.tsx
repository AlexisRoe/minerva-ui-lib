import { Progress, ProgressLabel, ProgressValue } from 'minerva-ui-lib/components/progress'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Progress',
  component: Progress,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Bars() {
  return (
    <div className="flex w-72 flex-col gap-8">
      <Progress value={60}>
        <ProgressLabel>Checking the attachment</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={3} max={5} getAriaValueText={() => '3 of 5 lessons'}>
        <ProgressLabel>Lessons</ProgressLabel>
        <ProgressValue>{() => '3 of 5'}</ProgressValue>
      </Progress>
      <Progress value={null}>
        <ProgressLabel>Waiting for the server</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  )
}

/** What screen readers hear, and how far the bar is filled. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const known = canvas.getByRole('progressbar', { name: 'Checking the attachment' })
  await expect(known).toHaveAttribute('aria-valuenow', '60')
  await expect(known).toHaveAttribute('aria-valuetext', '60%')
  await expect(canvas.getByText('60%')).toBeVisible()
  const track = known.querySelector('[data-slot=progress-track]') as HTMLElement
  await expect(track.getBoundingClientRect().height).toBe(8)
  await expect(getComputedStyle(track).backgroundColor).toBe('rgb(137, 137, 137)')
  await expect(canvas.getByRole('progressbar', { name: 'Lessons' })).toHaveAttribute('aria-valuetext', '3 of 5 lessons')
  const unknown = canvas.getByRole('progressbar', { name: 'Waiting for the server' })
  await expect(unknown).not.toHaveAttribute('aria-valuenow')
  await expect(unknown).toHaveAttribute('aria-valuetext', 'In progress')
}

/** A task with a known end that takes more than a few seconds. */
export const OnPaper = meta.story({
  name: 'Known end',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72">
      <Progress value={60}>
        <ProgressLabel>Checking the attachment</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Checking the attachment' })).toHaveAttribute('aria-valuetext', '60%')
  },
})

/** While nobody knows how long it takes: `value` is `null`. Give a number as soon as there is one. */
export const Unknown = meta.story({
  name: 'Unknown end',
  render: () => (
    <div className="w-72">
      <Progress value={null}>
        <ProgressLabel>Waiting for the server</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Waiting for the server' })).toHaveAttribute('aria-valuetext', 'In progress')
  },
})

/** Counts steps instead of percent, such as lessons. Say the same words on the screen and in `getAriaValueText`. */
export const Steps = meta.story({
  render: () => (
    <div className="w-72">
      <Progress value={3} max={5} getAriaValueText={() => '3 of 5 lessons'}>
        <ProgressLabel>Lessons</ProgressLabel>
        <ProgressValue>{() => '3 of 5'}</ProgressValue>
      </Progress>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Lessons' })
    await expect(bar).toHaveAttribute('aria-valuetext', '3 of 5 lessons')
    await expect(within(bar).getByText('3 of 5')).toBeVisible()
  },
})

/** An amount with a unit, such as the size of a file. `format` writes the number for the screen and for screen readers. */
export const Unit = meta.story({
  name: 'With a unit',
  render: () => (
    <div className="w-72">
      <Progress value={12} max={48} format={{ style: 'unit', unit: 'megabyte' }}>
        <ProgressLabel>Sending the file</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Sending the file' })).toHaveAttribute('aria-valuetext', '12 MB')
  },
})

/** Without room for words, such as in a table row. `aria-label` still names the bar. */
export const WithoutLabel = meta.story({
  name: 'Only the bar',
  render: () => (
    <div className="w-72">
      <Progress value={80} aria-label="Lessons done by the Finance team" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Lessons done by the Finance team' })).toHaveAttribute('aria-valuenow', '80')
  },
})

/** At the end the bar only stops, so words say that it is done. */
export const Complete = meta.story({
  name: 'Done',
  render: () => (
    <div className="flex w-72 flex-col gap-2">
      <Progress value={100}>
        <ProgressLabel>Checking the attachment</ProgressLabel>
        <ProgressValue />
      </Progress>
      <p role="status" className="font-body text-label font-normal">
        Done. The findings are below.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Checking the attachment' })).toHaveAttribute('data-complete')
  },
})

/** The same bar in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** All of them together, with the keyboard. */
export const AllOnPaper = meta.story({
  name: 'All on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Bars />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const AllOnMidnight = AllOnPaper.extend({ name: 'All on Midnight', globals: { ground: 'night' } })
