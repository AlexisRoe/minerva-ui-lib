import { BookOpenIcon, DoorOpenIcon, GlobeIcon, KeyRoundIcon, MailWarningIcon, UsbIcon } from 'minerva-ui-lib/icons'
import { TopicTile, TopicTileIcon, TopicTileTitle } from 'minerva-ui-lib/minerva/topic-tile'
import { MemoryRouter, Link as RouterLink } from 'react-router'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/TopicTile',
  component: TopicTile,
  parameters: { grounds: ['paper', 'night'] },
})

/** Where each topic leads, and its icon. */
const topics = [
  { name: 'Phishing', href: '/topics/phishing', Icon: MailWarningIcon },
  { name: 'Passwords', href: '/topics/passwords', Icon: KeyRoundIcon },
  { name: 'Safe browsing', href: '/topics/safe-browsing', Icon: GlobeIcon },
  { name: 'USB sticks', href: '/topics/usb-sticks', Icon: UsbIcon },
  { name: 'Tailgating', href: '/topics/tailgating', Icon: DoorOpenIcon },
  { name: 'Security terms', href: '/topics/security-terms', Icon: BookOpenIcon },
]

/** For the start page of the lessons, where people pick a topic. The tiles are a list, so a screen reader says how many there are. */
export const OnPaper = meta.story({
  name: 'A grid of topics on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <ul className="grid list-none grid-cols-2 gap-6 p-6 sm:grid-cols-3 lg:grid-cols-6">
      {topics.map(({ name, href, Icon }) => (
        <li key={name}>
          <TopicTile href={href}>
            <TopicTileIcon>
              <Icon size={20} />
            </TopicTileIcon>
            <TopicTileTitle>{name}</TopicTileTitle>
          </TopicTile>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'topic-tile'), {
      fill: '#FFFFFF',
      padding: '28px 8px',
      radius: '16px',
      gap: '24px',
      shadow: 'rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px',
    })
    await expectMeasures(slot(canvasElement, 'topic-tile-title'), { type: '14px / 500 / 18.2px / normal', ink: '#242424', family: 'Inter' })
    await expect(slot(canvasElement, 'topic-tile-icon')?.getBoundingClientRect().height).toBe(20)
    // Each tile is one link, named by its title.
    for (const { name } of topics) {
      await userEvent.tab()
      await expect(canvas.getByRole('link', { name })).toHaveFocus()
    }
  },
})

/** To lead from another page to one topic, such as from an answer to a report. */
export const OneTopic = meta.story({
  name: 'One topic',
  parameters: { layout: 'centered' },
  render: () => (
    <TopicTile href="/topics/passwords" className="w-36">
      <TopicTileIcon>
        <KeyRoundIcon size={20} />
      </TopicTileIcon>
      <TopicTileTitle>Passwords</TopicTileTitle>
    </TopicTile>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Passwords' })).toHaveAttribute('href', '/topics/passwords')
  },
})

/** For a topic that someone has finished. Say it in words, never with a colour or a score. */
export const Done = meta.story({
  name: 'A topic that is done',
  parameters: { layout: 'centered' },
  render: () => (
    <TopicTile href="/topics/phishing" className="w-36">
      <TopicTileIcon>
        <MailWarningIcon size={20} />
      </TopicTileIcon>
      <TopicTileTitle>Phishing, done</TopicTileTitle>
    </TopicTile>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Phishing, done' })).toBeVisible()
  },
})

/** In an app with a router, so a topic opens without a reload. The target is still checked. */
export const WithRouter = meta.story({
  name: 'With React Router',
  parameters: { layout: 'centered' },
  render: () => (
    <TopicTile href="/topics/usb-sticks" className="w-36" render={(props) => <RouterLink {...props} to={props.href ?? '/'} />}>
      <TopicTileIcon>
        <UsbIcon size={20} />
      </TopicTileIcon>
      <TopicTileTitle>USB sticks</TopicTileTitle>
    </TopicTile>
  ),
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'USB sticks' })).toHaveAttribute('href', '/topics/usb-sticks')
  },
})

/** The same grid on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'A grid of topics on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'topic-tile'), { fill: '#15142E' })
    await expect(canvas.getAllByRole('link')).toHaveLength(topics.length)
  },
})
