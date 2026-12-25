import { Button } from 'minerva-ui-lib/components/button'
import { Field, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { Slider, SliderControl, SliderLabel, SliderValue } from 'minerva-ui-lib/components/slider'
import { Text } from 'minerva-ui-lib/components/text'
import { Toggle } from 'minerva-ui-lib/components/toggle'
import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'
import { useInterval } from 'minerva-ui-lib/hooks/use-interval'
import { useNow } from 'minerva-ui-lib/hooks/use-now'
import { useThrottle } from 'minerva-ui-lib/hooks/use-throttle'
import { useTimeout } from 'minerva-ui-lib/hooks/use-timeout'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Hooks/Time', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** The search starts when you stop typing. */
export const UseDebounce = meta.story({
  name: 'useDebounce',
  render: function Search() {
    const [typed, setTyped] = useState('')
    const search = useDebounce(typed, 500)
    return (
      <div className="flex w-72 flex-col gap-4">
        <Field>
          <FieldLabel>Team</FieldLabel>
          <Input value={typed} onChange={(event) => setTyped(event.currentTarget.value)} />
        </Field>
        <Text role="status">{search ? `Searching for ${search}` : 'Nothing to search for yet'}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await userEvent.tab()
    await userEvent.keyboard('Sales')
    await expect(status).toHaveTextContent('Nothing to search for yet')
    await waitFor(() => expect(status).toHaveTextContent('Searching for Sales'), { timeout: 3000 })
  },
})

/** The line below follows the slider twice a second, however fast it moves. */
export const UseThrottle = meta.story({
  name: 'useThrottle',
  render: function Preview() {
    const [days, setDays] = useState(30)
    const shown = useThrottle(days, 500)
    return (
      <div className="flex w-72 flex-col gap-4">
        <Slider value={days} onValueChange={setDays} min={0} max={90}>
          <SliderLabel>Keep emails for (days)</SliderLabel>
          <SliderValue />
          <SliderControl />
        </Slider>
        <Text>Emails older than {shown} days are deleted.</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
    await within(canvasElement).findByText('Emails older than 33 days are deleted.', undefined, { timeout: 3000 })
  },
})

/** The message goes away after five seconds. */
export const UseTimeout = meta.story({
  name: 'useTimeout',
  render: function Settings() {
    const [saved, setSaved] = useState(false)
    useTimeout(() => setSaved(false), saved ? 5000 : null)
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Button onClick={() => setSaved(true)}>Save settings</Button>
        <Text role="status">{saved ? 'Saved.' : ''}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(status).toHaveTextContent('Saved.')
    await waitFor(() => expect(status).toBeEmptyDOMElement(), { timeout: 10_000 })
  },
})

/** Counts the seconds while it is on. With `null` it stands still. */
export const UseInterval = meta.story({
  name: 'useInterval',
  render: function StopWatch() {
    const [running, setRunning] = useState(false)
    const [seconds, setSeconds] = useState(0)
    useInterval(() => setSeconds((now) => now + 1), running ? 1000 : null)
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={running} onPressedChange={setRunning}>
          Count
        </Toggle>
        <Text>Seconds: {seconds}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await canvas.findByText('Seconds: 1', undefined, { timeout: 5000 })
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Count', pressed: false })).toHaveFocus()
  },
})

/** The clock moves on by itself, until you stop it. */
export const UseNow = meta.story({
  name: 'useNow',
  render: function Clock() {
    const [running, setRunning] = useState(true)
    const now = useNow(running ? 1000 : null)
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={running} onPressedChange={setRunning}>
          Clock
        </Toggle>
        <Text>
          <time dateTime={new Date(now).toISOString()}>{new Date(now).toLocaleTimeString('en-GB')}</time>
        </Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector('time')
    const first = time?.dateTime
    await waitFor(() => expect(time?.dateTime).not.toBe(first), { timeout: 5000 })
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(within(canvasElement).getByRole('button', { name: 'Clock', pressed: false })).toHaveFocus()
  },
})
