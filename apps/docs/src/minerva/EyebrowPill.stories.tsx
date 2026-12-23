import { Link } from 'minerva-ui-lib/components/link'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/EyebrowPill',
  component: EyebrowPill,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const shadow = 'rgba(34, 42, 53, 0.05) 0px 4px 8px 0px'

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <EyebrowPill>Educate</EyebrowPill>,
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('Educate'), { fill: '#FFFFFF', ink: '#000000', padding: '4px 8px', radius: '9999px', shadow })
  },
})

export const Sunken = meta.story({
  name: 'Sunken, on a white card',
  globals: { ground: 'paper' },
  render: () => (
    <div className="rounded-xl bg-card p-6">
      <EyebrowPill variant="sunken">Report</EyebrowPill>
    </div>
  ),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('Report'), { fill: '#F5F5F5', ink: '#000000', padding: '4px 12px', gap: '4px', radius: '9999px', shadow })
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <EyebrowPill>Inspect</EyebrowPill> })

/** With `render` it is a link, checked as in Link. */
export const AsLink = meta.story({
  name: 'As a link',
  render: () => <EyebrowPill render={({ ref: _ref, ...props }) => <Link {...props} href="/educate" />}>Educate</EyebrowPill>,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Educate' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveAttribute('href', '/educate')
    await expect(getComputedStyle(link).textDecorationLine).toBe('none')
  },
})
