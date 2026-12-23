import { UntrustedEmailAddress } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/UntrustedEmailAddress',
  component: UntrustedEmailAddress,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Invented addresses from hostile emails (spec 10.1). */
const samples = [
  { label: 'An ordinary address', address: 'service@parcel.example.com' },
  { label: 'Look-alike domain: a Cyrillic letter in place of a Latin "a"', address: 'support@ex\u0430mple.com' },
  { label: 'A zero-width space in the domain', address: 'support@exam\u200Bple.com' },
] as const

const Samples = () => (
  <ul className="flex w-72 flex-col gap-6 rounded-xl bg-card p-6 text-card-foreground shadow-card-ring sm:w-96">
    {samples.map((sample) => (
      <li key={sample.address} className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">{sample.label}</span>
        <UntrustedEmailAddress address={sample.address} className="text-label" />
      </li>
    ))}
  </ul>
)

async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.queryAllByRole('link')).toHaveLength(0)
  await expect(canvas.getByText('xn--exmple-4nf.com')).toBeVisible()
  await expect(canvas.getAllByText('International address, shown in its coded form (Punycode).')).toHaveLength(1)
  await expect(canvas.getByText('U+200B')).toBeVisible()
}

export const OnPaper = meta.story({ name: 'Hostile addresses on Paper', globals: { ground: 'paper' }, render: () => <Samples />, play })
export const OnMidnight = meta.story({ name: 'Hostile addresses on Midnight', globals: { ground: 'night' }, render: () => <Samples />, play })
