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
  await expect(track.getBoundingClientRect().height).toBe(4)
  await expect(getComputedStyle(track).backgroundColor).toBe('rgb(137, 137, 137)')
  await expect(canvas.getByRole('progressbar', { name: 'Lessons' })).toHaveAttribute('aria-valuetext', '3 of 5 lessons')
  const unknown = canvas.getByRole('progressbar', { name: 'Waiting for the server' })
  await expect(unknown).not.toHaveAttribute('aria-valuenow')
  await expect(unknown).toHaveAttribute('aria-valuetext', 'In progress')
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Bars />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Bars />,
  play: async ({ canvasElement }) => check(canvasElement),
})
