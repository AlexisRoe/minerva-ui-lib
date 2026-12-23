import { Logo } from 'minerva-ui-lib/brand'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Foundations/Logo',
  component: Logo,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const Sizes = () => (
  <div className="flex flex-col items-start gap-8 p-6">
    <Logo title="Minerva" size={48} />
    <Logo size={20} />
    <div className="flex items-end gap-6">
      {[16, 24, 32, 48, 76].map((size) => (
        <Logo key={size} variant="mark" size={size} />
      ))}
    </div>
  </div>
)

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

export const OnPaper = meta.story({ name: 'On Paper', globals: { ground: 'paper' }, render: () => <Sizes />, play: check('#242424') })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Sizes />, play: check('#FFFFFF') })
