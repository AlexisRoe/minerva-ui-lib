import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { Eyebrow } from 'minerva-ui-lib/minerva/eyebrow'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/Eyebrow',
  component: Eyebrow,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** Above the heading of a section, to say which part of Minerva it is about. */
export const OnPaper = meta.story({
  name: 'Above a heading, light',
  globals: { ground: 'light' },
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <Eyebrow>Educate</Eyebrow>
      <Heading level={2}>Short lessons for every team</Heading>
    </div>
  ),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('Educate'), {
      fill: 'transparent',
      ink: '#000000',
      padding: '0px',
      radius: '0px',
      type: '12px / 700 / 20px / 0.6px',
    })
  },
})

/** With an edge, for a word that stands alone on a card. */
export const Outline = meta.story({
  name: 'Outline, on a white card',
  globals: { ground: 'light' },
  render: () => (
    <div className="rounded-xl bg-card p-6">
      <Eyebrow variant="outline">Report</Eyebrow>
    </div>
  ),
  play: async ({ canvas }) => {
    await expectMeasures(canvas.getByText('Report'), { ink: '#000000', padding: '2px 8px', gap: '4px', radius: '0px' })
  },
})

/** When the section has a page of its own. The target is checked, as in `Link`. */
export const AsLink = meta.story({
  name: 'As a link',
  render: () => <Eyebrow render={({ ref: _ref, ...props }) => <Link {...props} href="/educate" />}>Educate</Eyebrow>,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Educate' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link).toHaveAttribute('href', '/educate')
    await expect(getComputedStyle(link).textDecorationLine).toBe('none')
  },
})

/** The same word above a heading on the dark ground. */
export const OnMidnight = OnPaper.extend({
  name: 'Above a heading, dark',
  globals: { ground: 'dark' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Educate')).toBeVisible()
  },
})
