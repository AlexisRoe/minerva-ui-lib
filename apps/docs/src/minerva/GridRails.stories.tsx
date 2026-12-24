import { Container } from 'minerva-ui-lib/components/container'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Section } from 'minerva-ui-lib/components/section'
import { GridRails, SectionRule } from 'minerva-ui-lib/minerva/grid-rails'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/GridRails',
  component: GridRails,
  parameters: { grounds: ['paper', 'night'] },
})

const drawn = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  const [left, right] = canvasElement.querySelectorAll('[data-slot="grid-rail"]')
  const rule = slot(canvasElement, 'section-rule')
  const crosses = canvasElement.querySelectorAll('[data-slot="grid-cross"]')
  await expect(left?.getBoundingClientRect().width).toBe(1)
  await expect(rule?.getBoundingClientRect().height).toBe(1)
  // The middle of each plus is where the rule crosses the rail.
  await expect(crosses[0]?.getBoundingClientRect().left).toBe((left?.getBoundingClientRect().left ?? 0) - 4)
  await expect(crosses[1]?.getBoundingClientRect().right).toBe((right?.getBoundingClientRect().right ?? 0) + 4)
  await expect(rule).toHaveAttribute('aria-hidden', 'true')
  await expect(slot(canvasElement, 'grid-rails')).toHaveAttribute('aria-hidden', 'true')
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
}

const wide = { value: 'w1280', isRotated: false }

/** For a page of a website that presents something in sections. The rails come first, and a rule stands between two sections. */
export const OnPaper = meta.story({
  name: 'Between two sections on Paper',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="relative">
      <GridRails />
      <Section size="sm">
        <Container>
          <Heading level={2}>Report</Heading>
        </Container>
      </Section>
      <SectionRule />
      <Section size="sm">
        <Container>
          <Heading level={2}>Inspect</Heading>
        </Container>
      </Section>
    </div>
  ),
  play: async (context) => {
    await drawn(context)
    await expectMeasures(slot(context.canvasElement, 'section-rule'), { fill: 'rgba(20, 20, 20, 0.15)' })
  },
})

/** The same page on Midnight. */
export const OnMidnight = OnPaper.extend({ name: 'Between two sections on Midnight', globals: { ground: 'night' }, play: drawn })

export const Narrow = OnPaper.extend({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { viewport: { value: 'w320', isRotated: false } },
  play: drawn,
})
