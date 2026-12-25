import { Container } from 'minerva-ui-lib/components/container'
import { Section } from 'minerva-ui-lib/components/section'
import { SectionHeader } from 'minerva-ui-lib/minerva/section-header'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Minerva/SectionHeader',
  component: SectionHeader,
  parameters: { grounds: ['paper', 'night'] },
})

const size = (element: HTMLElement): string => getComputedStyle(element).fontSize

/** At the top of a band of a website. */
export const OnPaper = meta.story({
  name: 'Opening a section',
  globals: { ground: 'paper', viewport: { value: 'w1280', isRotated: false } },
  render: () => (
    <Section aria-labelledby="report">
      <Container>
        <SectionHeader eyebrow="Report" title="See the risk, not the person" titleId="report">
          Every report helps, also the harmless ones.
        </SectionHeader>
      </Container>
    </Section>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'See the risk, not the person' })).toBeVisible()
    await expect(size(canvas.getByRole('heading', { level: 2 }))).toBe('44px')
    await expect(canvas.getByText('Report')).toBeVisible()
    // It lines up with the content below it.
    await expect(getComputedStyle(canvas.getByRole('heading', { level: 2 })).textAlign).toBe('start')
    await expect(canvas.getByText('Every report helps, also the harmless ones.')).toBeVisible()
  },
})

/** For a band that stands alone, with nothing below that starts at the left edge. */
export const Center = meta.story({
  name: 'In the middle',
  render: () => (
    <Container>
      <SectionHeader align="center" title="Further reading">
        Guides from public authorities.
      </SectionHeader>
    </Container>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole('heading')).textAlign).toBe('center')
  },
})

/** For a part of a section. The headline is smaller, and only the title is needed. */
export const PartOfASection = meta.story({
  name: 'A part of a section',
  render: () => (
    <Container>
      <SectionHeader level={3} title="For administrators" />
    </Container>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(size(canvas.getByRole('heading', { level: 3 }))).toBe('30px')
    // Nothing empty is left where the other lines would be.
    await expect(canvasElement.querySelector('[data-slot=section-header]')?.children).toHaveLength(1)
  },
})

/** The same opening on the dark ground. */
export const OnMidnight = OnPaper.extend({ name: 'Opening a section, dark', globals: { ground: 'night' } })

export const Narrow = OnPaper.extend({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { viewport: { value: 'w320', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(size(canvas.getByRole('heading', { level: 2 }))).toBe('30px')
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
