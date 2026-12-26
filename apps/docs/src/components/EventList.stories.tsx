import { EventList, type EventListEvent } from 'minerva-ui-lib/components/event-list'
import { Heading } from 'minerva-ui-lib/components/heading'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'
import { atWidth, hostile, onMidnight } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Components/EventList', component: EventList, parameters: { layout: 'padded', grounds: ['paper', 'night'] } })

const log: readonly EventListEvent[] = [
  {
    id: '9012',
    at: '2026-12-23T10:44:00Z',
    who: 'Robin Sommer',
    what: 'saw who reported 4711',
    detail: 'Reason: The person typed a password and needs help',
    badge: 'Name seen',
  },
  { id: '9011', at: '2026-12-23T10:43:00Z', who: 'Robin Sommer', what: 'moved 20 emails to quarantine' },
  { id: '9010', at: '2026-12-22T16:02:00Z', who: 'Minerva', what: 'deleted 31 emails after 90 days' },
]

/** For a log that several people read. Each entry is a sentence, and the badge helps to find what matters. */
export const Light = meta.story({
  name: 'A log',
  globals: { ground: 'paper', ...atWidth.wide },
  render: () => <EventList events={log} timeZone="UTC" today="2026-12-23" />,
  play: async ({ canvas }) => {
    const [today, yesterday] = canvas.getAllByRole('list')
    await expect(today).toHaveAccessibleName('Today, December 23')
    await expect(yesterday).toHaveAccessibleName('Yesterday, December 22')
    const [first] = canvas.getAllByRole('listitem')
    await expect(first).toHaveTextContent('Robin Sommer saw who reported 4711')
    await expectMeasures(first ?? null, { padding: '16px 0px' })
    await expect(canvas.getByText('10:44 AM').tagName).toBe('TIME')
  },
})

/** The history of one thing, below a heading of its own. Without a name it says only what happened. */
export const History = meta.story({
  name: 'The history of one thing',
  render: () => (
    <section aria-labelledby="history" className="flex flex-col gap-4">
      <Heading level={2} size="title" id="history">
        What happened
      </Heading>
      <EventList
        level={3}
        timeZone="UTC"
        today="2026-12-24"
        events={[
          { id: '3', at: '2026-12-24T15:20:00Z', what: 'Minerva asked for one more permission.' },
          { id: '2', at: '2026-12-12T09:05:00Z', what: 'The connection stopped for four minutes.', detail: 'Minerva fetched the missed reports.' },
        ]}
      />
    </section>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 3 }).map((day) => day.textContent)).toEqual(['Today, December 24', 'December 12'])
  },
})

/** On a phone the time stands above the sentence, and the badge below. */
export const OnPhone = meta.story({
  name: 'On a phone',
  globals: atWidth.narrow,
  render: () => <EventList events={log} timeZone="UTC" today="2026-12-23" />,
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Name seen').getBoundingClientRect()
    await expect(badge.top).toBeGreaterThan(canvas.getByText('10:44 AM').getBoundingClientRect().bottom)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** Names and file names from outside stay text, and hidden characters are marked. */
export const FromOutside = meta.story({
  name: 'Text from outside',
  globals: atWidth.narrow,
  render: () => (
    <EventList
      timeZone="UTC"
      today="2026-12-23"
      events={[
        {
          id: '1',
          at: '2026-12-23T10:44:00Z',
          who: hostile.sender,
          what: `sent ${hostile.attachments[0]}`,
          detail: `Subject: ${hostile.subject} ${'very-long-word'.repeat(12)}`,
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/<button>Mark as safe/)).toBeVisible()
    await expect(canvasElement.querySelector('button, img')).toBeNull()
    await expect(canvas.getByRole('listitem').textContent).not.toContain('\u202E')
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same log in the dark mode. */
export const Dark = Light.extend({ name: 'Dark', globals: onMidnight.wide, play: async ({ canvas }) => expect(canvas.getByText('Name seen')).toBeVisible() })
