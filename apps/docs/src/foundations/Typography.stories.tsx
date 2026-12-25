import preview from '../../.storybook/preview.tsx'
import { Cell, expectRows, fonts, Page, Table, text, tracking, weights } from './parts.tsx'

const px = (n: number): string => `${n}px`

function Scale() {
  return (
    <Page
      title="Typography"
      intro="Every text role in its real font, weight and line height. text-<role> sets size, line height and tracking; set the font and weight beside it."
    >
      <Table label="Text roles" head={['Sample', 'Role', 'Tailwind', 'Size', 'Line height', 'Tracking', 'Font and weight']}>
        {text.map((t) => (
          <tr key={t.name}>
            <Cell>
              <span className={`font-${t.font} text-${t.name} block whitespace-nowrap`} style={{ fontWeight: t.weight }}>
                Report email
              </span>
            </Cell>
            <Cell>{t.label}</Cell>
            <Cell mono>text-{t.name}</Cell>
            <Cell mono>
              {px(t.size)} · {t.size / 16}rem
            </Cell>
            <Cell mono>{px(t.lineHeight)}</Cell>
            <Cell mono>{t.letterSpacing === undefined ? 'normal' : px(t.letterSpacing)}</Cell>
            <Cell mono>
              font-{t.font} · {t.weight}
            </Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function Families() {
  return (
    <Page
      title="Font families"
      intro="Arial Black and Helvetica or Arial come from the device. Roboto Mono is self-hosted as woff2 under the SIL Open Font License 1.1. No request to a third party."
    >
      <Table label="Font tokens" head={['Sample', 'Tailwind', 'Stack', 'Weights', 'Role']}>
        {fonts.map((f) => (
          <tr key={f.name}>
            <Cell>
              <span className={`font-${f.name} text-body`} style={{ fontWeight: f.weights[0] }}>
                Aa Gg 0123
              </span>
            </Cell>
            <Cell mono>font-{f.name}</Cell>
            <Cell mono>{f.family}</Cell>
            <Cell mono>{f.weights.join(', ')}</Cell>
            <Cell>{f.role}</Cell>
          </tr>
        ))}
      </Table>
      <Table label="Weight tokens" head={['Sample', 'Tailwind', 'Value', 'Role']}>
        {weights.map((w) => (
          <tr key={w.name}>
            <Cell>
              <span className="font-body text-body" style={{ fontWeight: w.value }}>
                Report email
              </span>
            </Cell>
            <Cell mono>font-{w.name}</Cell>
            <Cell mono>{w.value}</Cell>
            <Cell>{w.role}</Cell>
          </tr>
        ))}
      </Table>
      <Table label="Tracking tokens" head={['Tailwind', 'Value', 'Role']}>
        {tracking.map((t) => (
          <tr key={t.name}>
            <Cell mono>tracking-{t.name}</Cell>
            <Cell mono>{t.value}</Cell>
            <Cell>{t.role}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

const meta = preview.meta({ title: 'Foundations/Typography' })

export const TypeScale = meta.story({ name: 'Type scale', render: Scale, play: expectRows('Text roles', text.length) })
export const FontFamilies = meta.story({
  name: 'Families and tracking',
  render: Families,
  play: async (context) => {
    await expectRows('Font tokens', fonts.length)(context)
    await expectRows('Tracking tokens', tracking.length)(context)
  },
})
