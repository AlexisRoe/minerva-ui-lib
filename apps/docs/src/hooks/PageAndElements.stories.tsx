import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup } from 'minerva-ui-lib/components/button-group'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { ScrollArea } from 'minerva-ui-lib/components/scroll-area'
import { Text } from 'minerva-ui-lib/components/text'
import { Toggle } from 'minerva-ui-lib/components/toggle'
import { useEventListener } from 'minerva-ui-lib/hooks/use-event-listener'
import { useIntersectionObserver } from 'minerva-ui-lib/hooks/use-intersection-observer'
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'
import { useLockBodyScroll } from 'minerva-ui-lib/hooks/use-lock-body-scroll'
import { useMeasure } from 'minerva-ui-lib/hooks/use-measure'
import { usePageLeave } from 'minerva-ui-lib/hooks/use-page-leave'
import { useWindowScroll } from 'minerva-ui-lib/hooks/use-window-scroll'
import { useWindowSize } from 'minerva-ui-lib/hooks/use-window-size'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Hooks/Page and elements', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

const people = Array.from({ length: 12 }, (_, i) => `person-${i + 1}@example.com`)

/** Does something until it has an effect. A test can start before React has added the listeners. */
const untilHeard = (act: () => unknown, check: () => unknown): Promise<void> =>
  waitFor(async () => {
    await act()
    await check()
  })

/** Escape empties the field, wherever the focus is. */
export const UseEventListener = meta.story({
  name: 'useEventListener',
  render: function Filter() {
    const [filter, setFilter] = useState('Finance')
    useEventListener('keydown', (event) => {
      if (event.key === 'Escape') setFilter('')
    })
    return (
      <Field className="w-72">
        <FieldLabel>Team</FieldLabel>
        <Input value={filter} onChange={(event) => setFilter(event.currentTarget.value)} />
        <FieldDescription>Press Escape to empty it.</FieldDescription>
      </Field>
    )
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Team' })
    await expect(input).toHaveValue('Finance')
    await untilHeard(
      () => userEvent.keyboard('{Escape}'),
      () => expect(input).toHaveValue(''),
    )
  },
})

/** Hold Shift to see the exact time. */
export const UseKeyPress = meta.story({
  name: 'useKeyPress',
  render: function Received() {
    const exact = useKeyPress('Shift')
    return (
      <div className="flex w-72 flex-col gap-2">
        <Text>{exact ? 'Received at 9:41:07' : 'Received at 9:41'}</Text>
        <Text size="label">Hold Shift for the seconds.</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // One session, so that it remembers which key is down.
    const user = userEvent.setup()
    await untilHeard(
      () => user.keyboard('{Shift>}'),
      () => expect(canvas.getByText('Received at 9:41:07')).toBeVisible(),
    )
    await user.keyboard('{/Shift}')
    await canvas.findByText('Received at 9:41')
  },
})

/** The box says how wide it is. */
export const UseMeasure = meta.story({
  name: 'useMeasure',
  render: function Box() {
    const [wide, setWide] = useState(false)
    const [ref, { width, height }] = useMeasure<HTMLDivElement>()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={wide} onPressedChange={setWide}>
          Wide box
        </Toggle>
        <div ref={ref} className={`rounded-lg border p-4 ${wide ? 'w-72' : 'w-48'}`}>
          <Text>{width === null ? 'Measuring' : `${width} by ${height} pixels`}</Text>
        </div>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await canvas.findByText(/^192 by/)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await canvas.findByText(/^288 by/)
  },
})

/** Scroll the list with the mouse or the arrow keys, or press Tab, until its end comes into view. */
export const UseIntersectionObserver = meta.story({
  name: 'useIntersectionObserver',
  render: function People() {
    const [ref, entry] = useIntersectionObserver<HTMLDivElement>()
    return (
      <div className="flex w-72 flex-col gap-4">
        <ScrollArea aria-label="People" className="h-40 rounded-lg border">
          <ul className="flex flex-col gap-2 p-4">
            {people.map((person) => (
              <li key={person}>{person}</li>
            ))}
          </ul>
          <div ref={ref} className="p-4">
            <Button variant="secondary">Show more people</Button>
          </div>
        </ScrollArea>
        <Text role="status">{entry?.isIntersecting ? 'You are at the end.' : 'There is more below.'}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole('status')
    await expect(status).toHaveTextContent('There is more below.')
    // ScrollArea becomes a stop for Tab once it has measured that its content is longer.
    await waitFor(() => expect(canvas.getByRole('group', { name: 'People' })).toHaveAttribute('tabindex', '0'))
    await userEvent.tab()
    await expect(canvas.getByRole('group', { name: 'People' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Show more people' })).toHaveFocus()
    // The browser scrolls the button into view. How far depends on the browser, so the rest is done here.
    canvas.getByRole('group', { name: 'People' }).scrollTo({ top: 10_000 })
    await waitFor(() => expect(status).toHaveTextContent('You are at the end.'))
  },
})

/** Scroll this page to see the number change. */
export const UseWindowScroll = meta.story({
  name: 'useWindowScroll',
  render: function Position() {
    const [{ y }, scrollTo] = useWindowScroll()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Text>This page is scrolled by {Math.round(y ?? 0)} pixels.</Text>
        <Button variant="secondary" onClick={() => scrollTo({ top: 0 })}>
          Back to the top
        </Button>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Alone, the story is too short to scroll.
    const spacer = document.createElement('div')
    spacer.style.height = '3000px'
    document.body.append(spacer)
    try {
      canvas.getByRole('button').focus()
      window.scrollTo(0, 120)
      await canvas.findByText('This page is scrolled by 120 pixels.')
      await userEvent.keyboard('{Enter}')
      await canvas.findByText('This page is scrolled by 0 pixels.')
    } finally {
      spacer.remove()
    }
  },
})

/** Make the window larger or smaller. */
export const UseWindowSize = meta.story({
  name: 'useWindowSize',
  render: function Size() {
    const { width, height } = useWindowSize()
    return (
      <Text className="w-72">
        The window is {width} by {height} pixels.
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(`The window is ${window.innerWidth} by ${window.innerHeight} pixels.`)
  },
})

function Hold() {
  useLockBodyScroll()
  return <Text role="status">The page stays where it is.</Text>
}

/** While it is on, this page doesn't scroll. The hook sits in a component that is there only then. */
export const UseLockBodyScroll = meta.story({
  name: 'useLockBodyScroll',
  render: function HoldThePage() {
    const [held, setHeld] = useState(false)
    // Hold calls useLockBodyScroll() and shows the text.
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={held} onPressedChange={setHeld}>
          Hold the page
        </Toggle>
        {held && <Hold />}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const overflow = (): string => getComputedStyle(document.body).overflow
    const before = overflow()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await within(canvasElement).findByText('The page stays where it is.')
    await expect(overflow()).toBe('hidden')
    await userEvent.keyboard(' ')
    await waitFor(() => expect(overflow()).toBe(before))
  },
})

/** Move the mouse out of the page. The same reminder has a button, because the hook sees only a mouse. */
export const UsePageLeave = meta.story({
  name: 'usePageLeave',
  render: function Draft() {
    const [reminder, setReminder] = useState(false)
    usePageLeave(() => setReminder(true))
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <ButtonGroup aria-label="Draft">
          <Button variant="secondary" onClick={() => setReminder(true)}>
            Check draft
          </Button>
          <Button variant="secondary" onClick={() => setReminder(false)}>
            Send
          </Button>
        </ButtonGroup>
        <Text role="status">{reminder ? 'Your draft is not sent yet.' : ''}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await untilHeard(
      () => document.dispatchEvent(new MouseEvent('mouseleave')),
      () => expect(status).toHaveTextContent('Your draft is not sent yet.'),
    )
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('')
    await userEvent.tab({ shift: true })
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('Your draft is not sent yet.')
  },
})
