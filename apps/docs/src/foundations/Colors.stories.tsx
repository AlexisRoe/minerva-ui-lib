import type { ReactNode } from 'react'
import preview from '../../.storybook/preview.tsx'
import { Cell, colors, contrastPairs, exceptionsFile, expectRows, gradients, measurePair, Page, Swatch, semantic, Table } from './parts.tsx'

const provisional = new Set(exceptionsFile.exceptions.map((e) => `${e.foreground} on ${e.background}`))

function contrastFor(name: string): string[] {
  return contrastPairs
    .filter((pair) => pair.fg === name)
    .flatMap(measurePair)
    .map(
      (r) =>
        `${r.ratio} on ${r.pair.bg.replace('gradient:', 'gradient ')} (${r.background})${provisional.has(`${r.foreground} on ${r.background}`) ? ', provisional' : ''}`,
    )
}

function Colors() {
  return (
    <Page
      title="Colours"
      intro="Every colour token. Use the token or the class, never the value. Pairs marked provisional are below WCAG AA; see Accessibility status."
    >
      <Table label="Colour tokens" head={['Sample', 'Name', 'CSS variable', 'Tailwind', 'Value', 'Role', 'Contrast']}>
        {colors.map((c) => (
          <tr key={c.name}>
            <Cell>
              <Swatch style={{ background: c.value }} />
            </Cell>
            <Cell>{c.label}</Cell>
            <Cell mono>--color-{c.name}</Cell>
            <Cell mono>{c.name === 'card' ? 'bg-white (Paper value of bg-card)' : `bg-${c.name}, text-${c.name}`}</Cell>
            <Cell mono>{c.value}</Cell>
            <Cell>{c.role}</Cell>
            <Cell>{contrastFor(c.name).join('; ') || '—'}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function Semantic() {
  return (
    <Page title="Semantic tokens" intro="Components use only these: colours, shadows and button fills. They switch with data-ground on <html>.">
      <Table label="Semantic tokens" head={['Paper', 'Midnight', 'CSS variable', 'Paper value', 'Midnight value', 'Role']}>
        {semantic.map((s) => (
          <tr key={s.name}>
            <Cell>{sample(s.paper)}</Cell>
            <Cell>{sample(s.night)}</Cell>
            <Cell mono>--{s.name}</Cell>
            <Cell mono>{s.paper}</Cell>
            <Cell mono>{s.night}</Cell>
            <Cell>{s.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function Gradients() {
  return (
    <Page title="Gradients" intro="Vertical gradients, top stop first. Plain CSS variables, used in background-image.">
      <Table label="Gradient tokens" head={['Sample', 'CSS variable', 'Stops', 'Role']}>
        {gradients.map((g) => (
          <tr key={g.name}>
            <Cell>
              <Swatch style={{ backgroundImage: `var(--gradient-${g.name})` }} />
            </Cell>
            <Cell mono>--gradient-{g.name}</Cell>
            <Cell mono>{g.stops.join(' → ')}</Cell>
            <Cell>{g.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

/** A swatch for a colour or gradient reference; shadows and `none` have no swatch. */
function sample(ref: string): ReactNode {
  if (ref === 'none' || ref.startsWith('shadow:')) return '—'
  if (ref.startsWith('gradient:')) return <Swatch style={{ backgroundImage: `var(--gradient-${ref.slice('gradient:'.length)})` }} />
  return <Swatch style={{ background: colors.find((c) => c.name === ref)?.value ?? ref }} />
}

const meta = preview.meta({ title: 'Foundations/Colours' })

export const Palette = meta.story({ render: Colors, play: expectRows('Colour tokens', colors.length) })
export const SemanticColours = meta.story({ name: 'Semantic', render: Semantic, play: expectRows('Semantic tokens', semantic.length) })
export const GradientList = meta.story({ name: 'Gradients', render: Gradients, play: expectRows('Gradient tokens', gradients.length) })
