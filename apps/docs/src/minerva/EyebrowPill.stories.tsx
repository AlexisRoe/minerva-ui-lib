import { Heading } from 'minerva-ui-lib/components/heading'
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

/** Above the heading of a section, to say which part of Minerva it is about. */
export const OnPaper = meta.story({
  name: 'Above a heading on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex flex-col items-center gap-4 text-center">
      <EyebrowPill>Educate</EyebrowPill>
      <Heading level={2}>Short lessons for every team</Heading>
    </div>
  ),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('Educate'), { fill: '#FFFFFF', ink: '#000000', padding: '4px 8px', radius: '9999px', shadow })
  },
})

/** For a pill on a white card, where the white one could not be seen. */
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

/** When the section has a page of its own. The target is checked, as in `Link`. */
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

/** The same pill above a heading on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'Above a heading on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Educate')).toBeVisible()
  },
})
