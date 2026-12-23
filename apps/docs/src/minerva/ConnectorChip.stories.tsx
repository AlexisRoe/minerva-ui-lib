import { ConnectorChip } from 'minerva-ui-lib/minerva/connector-chip'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/ConnectorChip',
  component: ConnectorChip,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const connectors = [
  { name: 'Outlook add-on', href: '/connectors/outlook' },
  { name: 'Microsoft Exchange', href: '/connectors/exchange' },
  { name: 'Google', href: '/connectors/google' },
  { name: 'AWS', href: '/connectors/aws' },
]

const Chips = () => (
  <ul className="flex list-none flex-wrap gap-2.5">
    {connectors.map(({ name, href }) => (
      <li key={name}>
        <ConnectorChip href={href}>{name}</ConnectorChip>
      </li>
    ))}
  </ul>
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Chips />,
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'connector-chip'), { fill: 'rgba(255, 255, 255, 0.8)', ink: '#111111', padding: '0px 10px', radius: '7px' })
    await expect(slot(canvasElement, 'connector-chip')?.getBoundingClientRect().height).toBe(36)
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Outlook add-on' })).toHaveFocus()
  },
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Chips />,
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'connector-chip'), { fill: '#2C2D42', ink: '#FFFFFF', padding: '0px 10px', radius: '7px' })
  },
})
