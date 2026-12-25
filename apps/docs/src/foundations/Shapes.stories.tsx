import preview from '../../.storybook/preview.tsx'
import { Cell, expectRows, Page, radius, Swatch, shadows, spacing, Table } from './parts.tsx'

/** Tailwind's 4px scale already holds every spacing value (spec 5.1): 10px is 2.5. */
const tailwindStep = (value: string): string => {
  const n = Number.parseFloat(value) / 4
  return `p-${n}, gap-${n}`
}

function Spacing() {
  return (
    <Page title="Spacing" intro="Base unit 4px. The names stay plain CSS variables; in classes, use Tailwind's own scale, so p-4 is 16px.">
      <Table label="Spacing tokens" head={['Sample', 'CSS variable', 'Tailwind', 'Value', 'Role']}>
        {spacing.map((s) => (
          <tr key={s.name}>
            <Cell>
              <div aria-hidden="true" className="h-3 rounded-xs bg-ink" style={{ width: `var(--${s.name})` }} />
            </Cell>
            <Cell mono>--{s.name}</Cell>
            <Cell mono>{tailwindStep(s.value)}</Cell>
            <Cell mono>{s.value}</Cell>
            <Cell>{s.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function Radius() {
  return (
    <Page title="Radius" intro="Corners are square. The names stay, so a class still says what the thing is. Only radio buttons and dots use full.">
      <Table label="Radius tokens" head={['Sample', 'Tailwind', 'CSS variable', 'Value', 'Element']}>
        {radius.map((r) => (
          <tr key={r.name}>
            <Cell>
              <Swatch className={`bg-wash rounded-${r.name}`} />
            </Cell>
            <Cell mono>rounded-{r.name}</Cell>
            <Cell mono>--radius-{r.name}</Cell>
            <Cell mono>{r.value}</Cell>
            <Cell>{r.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function Shadows() {
  return (
    <Page title="Shadows" intro="The first ones are edges, drawn as a shadow so they take no room. raised is the hard shadow of what lies above the page.">
      <Table label="Shadow tokens" head={['Sample', 'Tailwind', 'CSS variable', 'Value', 'Role']}>
        {shadows.map((s) => (
          <tr key={s.name}>
            <Cell>
              <div
                aria-hidden="true"
                className={`m-2 h-10 w-16 rounded-lg ${s.name.startsWith('inset-dark') || s.name === 'focus-night' ? 'bg-night-card' : 'bg-card'} shadow-${s.name}`}
              />
            </Cell>
            <Cell mono>shadow-{s.name}</Cell>
            <Cell mono>--shadow-{s.name}</Cell>
            <Cell mono>{s.value}</Cell>
            <Cell>{s.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

const meta = preview.meta({ title: 'Foundations/Spacing and shape' })

export const SpacingScale = meta.story({ name: 'Spacing', render: Spacing, play: expectRows('Spacing tokens', spacing.length) })
export const RadiusScale = meta.story({ name: 'Radius', render: Radius, play: expectRows('Radius tokens', radius.length) })
export const ShadowList = meta.story({ name: 'Shadows', render: Shadows, play: expectRows('Shadow tokens', shadows.length) })
