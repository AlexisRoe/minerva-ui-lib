import { Button } from 'minerva-ui-lib/components/button'
import { Progress, ProgressLabel } from 'minerva-ui-lib/components/progress'
import { Skeleton } from 'minerva-ui-lib/components/skeleton'
import { Spinner } from 'minerva-ui-lib/components/spinner'
import { Toggle } from 'minerva-ui-lib/components/toggle'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Cell, Page, Table } from './parts.tsx'

const meta = preview.meta({ title: 'Foundations/Motion' })

const seconds = (value: string): number => Math.max(...value.split(',').map(Number.parseFloat))

/** One example, with the time that the browser really uses for it. */
function Row({ name, why, children }: { name: string; why: string; children: ReactNode }): ReactNode {
  const sample = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState('')
  // Without dependencies: the switch in the toolbar changes the time.
  useLayoutEffect(() => {
    const times = [...(sample.current?.querySelectorAll('*') ?? [])].map((element) => {
      const { transitionDuration, animationDuration } = getComputedStyle(element)
      return Math.max(seconds(transitionDuration), seconds(animationDuration))
    })
    setTime(`${Math.round(Math.max(...times) * 1000)}ms`)
  })
  return (
    <tr>
      <Cell>
        <div ref={sample} className="w-40">
          {children}
        </div>
      </Cell>
      <Cell>{name}</Cell>
      <Cell mono>{time}</Cell>
      <Cell>{why}</Cell>
    </tr>
  )
}

/** How long things move, and what for. "Reduced" in the toolbar shows the page to people who switched motion off. */
export const Times = meta.story({
  render: () => (
    <Page
      title="Motion"
      intro="Motion explains where something came from, and never decorates. The times are measured on this page. Switch motion to Reduced in the toolbar, and nothing moves any more."
    >
      <Table label="Motion" head={['Sample', 'Component', 'Time', 'What it explains']}>
        <Row name="Button" why="It can be pressed, and it was pressed.">
          <Button>Report email</Button>
        </Row>
        <Row name="Toggle" why="It changed.">
          <Toggle>Unread only</Toggle>
        </Row>
        <Row name="Progress" why="How far it has come since the last look.">
          <Progress value={60}>
            <ProgressLabel>Checking</ProgressLabel>
          </Progress>
        </Row>
        <Row name="Skeleton" why="Content is on its way.">
          <Skeleton className="h-4 w-full" />
        </Row>
        <Row name="Spinner" why="Something is being done.">
          <Spinner />
        </Row>
      </Table>
    </Page>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.queryAllByText('0ms')).toHaveLength(0))
    await expect(canvas.getAllByText(/^\d+ms$/)).toHaveLength(5)
  },
})

/** The switch in the toolbar turns everything off, also the small step of a pressed button. */
export const Reduced = Times.extend({
  tags: ['test-only'],
  globals: { motion: 'reduce' },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getAllByText('0ms')).toHaveLength(5))
  },
})
