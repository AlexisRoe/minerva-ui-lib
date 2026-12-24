import { Logo } from 'minerva-ui-lib/brand'
import { Link } from 'minerva-ui-lib/components/link'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Foundations/Logo',
  component: Logo,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const check = (ink: string) =>
  async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    const logos = [...canvasElement.querySelectorAll('svg')]
    await expect(logos[0]).toHaveAccessibleName('Minerva')
    await expect(logos[1]).toHaveAttribute('aria-hidden', 'true')
    for (const logo of logos) await expectMeasures(logo, { ink })
    // The simplified mark up to 32px, the master above.
    const marks = logos.filter((logo) => logo.dataset.variant === 'mark')
    await expect(marks.map((logo) => logo.getAttribute('viewBox'))).toEqual(['0 0 16 16', '0 0 16 16', '0 0 16 16', '0 0 84 76', '0 0 84 76'])
  }

/** Where Minerva introduces itself, such as on a sign-in page or in a footer. The title is its name for screen readers. */
export const WithName = meta.story({
  name: 'With the name',
  render: () => <Logo title="Minerva" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Minerva' })).toBeVisible()
  },
})

/** Where there is no room for the name, such as in a collapsed sidebar or on a phone. */
export const Mark = meta.story({
  name: 'The mark alone',
  render: () => <Logo variant="mark" title="Minerva" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Minerva' })).toHaveAttribute('data-variant', 'mark')
  },
})

/** In the bar of a website. The link has the name, so the logo needs no title. */
export const InLink = meta.story({
  name: 'In a link to the start page',
  render: () => (
    <Link href="/" aria-label="Minerva, start page">
      <Logo size={24} />
    </Link>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Minerva, start page' })).toBeVisible()
    await expect(canvas.queryByRole('img')).toBeNull()
  },
})

/** To choose a size. Small marks use a simpler drawing, so the owl stays clear. */
export const OnPaper = meta.story({
  name: 'Sizes on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex flex-col items-start gap-8 p-6">
      <Logo title="Minerva" size={48} />
      <Logo size={20} />
      <div className="flex items-end gap-6">
        {[16, 24, 32, 48, 76].map((size) => (
          <Logo key={size} variant="mark" size={size} />
        ))}
      </div>
    </div>
  ),
  play: check('#242424'),
})

/** The same sizes on Midnight. */
export const OnMidnight = OnPaper.extend({ name: 'Sizes on Midnight', globals: { ground: 'night' }, play: check('#FFFFFF') })
