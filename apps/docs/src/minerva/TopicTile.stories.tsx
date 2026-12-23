import { BookOpenIcon, DoorOpenIcon, GlobeIcon, KeyRoundIcon, MailWarningIcon, UsbIcon } from 'minerva-ui-lib/icons'
import { TopicTile, TopicTileIcon, TopicTileTitle } from 'minerva-ui-lib/minerva/topic-tile'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/TopicTile',
  component: TopicTile,
  parameters: { grounds: ['paper', 'night'] },
})

const topics = [
  { name: 'Phishing', href: '/topics/phishing', Icon: MailWarningIcon },
  { name: 'Passwords', href: '/topics/passwords', Icon: KeyRoundIcon },
  { name: 'Safe browsing', href: '/topics/safe-browsing', Icon: GlobeIcon },
  { name: 'USB sticks', href: '/topics/usb-sticks', Icon: UsbIcon },
  { name: 'Tailgating', href: '/topics/tailgating', Icon: DoorOpenIcon },
  { name: 'Security terms', href: '/topics/security-terms', Icon: BookOpenIcon },
]

function Topics() {
  return (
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
  )
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Topics />,
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'topic-tile'), {
      fill: '#FFFFFF',
      padding: '28px 8px',
      radius: '16px',
      gap: '24px',
      shadow: 'rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px',
    })
    await expectMeasures(slot(canvasElement, 'topic-tile-title'), { type: '14px / 600 / 18.2px / normal', ink: '#242424', family: 'Inter' })
    await expect(slot(canvasElement, 'topic-tile-icon')?.getBoundingClientRect().height).toBe(20)
    // Each tile is one link, named by its title.
    for (const { name } of topics) {
      await userEvent.tab()
      await expect(canvas.getByRole('link', { name })).toHaveFocus()
    }
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Topics /> })
