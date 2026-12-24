import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Cell, colors, expectRows, Page, Swatch, surfaces, Table } from './parts.tsx'

const value = (name: string): string => colors.find((c) => c.name === name)?.value ?? ''

function Surfaces() {
  return (
    <Page
      title="Surfaces and elevation"
      intro="Depth is carried three ways and they do not mix: shadow on Paper, insets inside controls, luminance steps on Midnight. Never mix the two grounds in one view."
    >
      <Table label="Surfaces" head={['Sample', 'Ground', 'Level', 'Token', 'Value', 'Purpose']}>
        {surfaces.map((s) => (
          <tr key={`${s.ground}-${s.level}`}>
            <Cell>
              <Swatch style={{ background: value(s.color) }} />
            </Cell>
            <Cell>{s.ground === 'paper' ? 'Paper' : 'Midnight'}</Cell>
            <Cell mono>{s.level}</Cell>
            <Cell mono>--color-{s.color}</Cell>
            <Cell mono>{value(s.color)}</Cell>
            <Cell>{s.purpose}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  )
}

function FocusRings() {
  return (
    <Page
      title="Focus rings"
      intro="Paper: a 2px Ink outline at 2px offset. Midnight: a 2px Violet Pale line after a 2px gap. Press Tab to see the ring on the button below."
    >
      <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-6 shadow-card">
        <button type="button" className="rounded-lg bg-primary px-3 py-2 text-label text-primary-foreground">
          Focus me
        </button>
        <p className="text-label text-card-foreground">Switch the ground in the toolbar to compare both rings.</p>
      </div>
    </Page>
  )
}

const meta = preview.meta({ title: 'Foundations/Surfaces' })

export const SurfaceLevels = meta.story({ name: 'Surfaces and elevation', render: Surfaces, play: expectRows('Surfaces', surfaces.length) })
export const Focus = meta.story({
  name: 'Focus rings',
  render: FocusRings,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Focus me' })).toHaveFocus()
  },
})
