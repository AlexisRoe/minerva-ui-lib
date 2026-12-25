import { CompareCard, type CompareCardParts, CompareCards } from 'minerva-ui-lib/security'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/CompareCard',
  component: CompareCard,
  subcomponents: { CompareCards },
  parameters: { grounds: ['paper', 'night'] },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-2xl p-4">
        <h1 className="sr-only">Where to look in an address</h1>
        <Story />
      </main>
    ),
  ],
})

/** For a lesson on forged senders. Both contain the familiar name, but only one belongs to the company. */
export const EmailAddresses = meta.story({
  name: 'Email addresses',
  render: () => (
    <CompareCards>
      <CompareCard
        title="The real one"
        value="service@mail.northwind.example"
        parts={[
          { label: 'Can be anything', text: 'service@mail.' },
          { label: 'The domain', text: 'northwind.example', emphasis: true },
        ]}
      />
      <CompareCard
        title="The copy"
        value="service@northwind.parcels.example"
        parts={[
          { label: 'Can be anything', text: 'service@northwind.' },
          { label: 'The domain', text: 'parcels.example', emphasis: true },
        ]}
      />
    </CompareCards>
  ),
  play: async ({ canvas }) => {
    const copy = within(canvas.getByRole('region', { name: 'The copy' }))
    await expect(copy.getAllByRole('term').map((term) => term.textContent)).toEqual(['Can be anything', 'The domain'])
    await expect(copy.getAllByRole('definition').map((text) => text.textContent)).toEqual(['service@northwind.', 'parcels.example'])
    // The line and the weight carry the emphasis, not a colour.
    const [before, domain] = copy.getAllByRole('definition') as [HTMLElement, HTMLElement]
    const line = (part: HTMLElement): string => getComputedStyle(part.parentElement as HTMLElement).borderTopWidth
    await expect([line(before), line(domain)]).toEqual(['2px', '4px'])
    await expect(Number(getComputedStyle(domain).fontWeight)).toBeGreaterThan(Number(getComputedStyle(before).fontWeight))
    // The thicker line does not push its name down, so the names of parts side by side are level.
    const drop = (part: HTMLElement): number =>
      (part.previousElementSibling as Element).getBoundingClientRect().top - (part.parentElement as Element).getBoundingClientRect().top
    await expect(drop(domain)).toBe(drop(before))
    // Text to read: the Tab key finds nothing in it.
    await userEvent.tab()
    await expect(document.activeElement?.closest('[data-slot="compare-cards"]') ?? null).toBeNull()
  },
})

/** For the links in an email. What follows the domain does not count either. */
export const WebLinks = meta.story({
  name: 'Web links',
  render: () => (
    <CompareCards>
      <CompareCard
        kind="url"
        title="The real one"
        value="https://www.northwind.example/parcels"
        parts={[
          { label: 'Can be anything', text: 'https://www.' },
          { label: 'The domain', text: 'northwind.example', emphasis: true },
          { label: 'The page', text: '/parcels' },
        ]}
      />
      <CompareCard
        kind="url"
        title="The copy"
        value="https://northwind.parcels.example/northwind"
        parts={[
          { label: 'Can be anything', text: 'https://northwind.' },
          { label: 'The domain', text: 'parcels.example', emphasis: true },
          { label: 'The page', text: '/northwind' },
        ]}
      />
    </CompareCards>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole('link')).toHaveLength(0)
    await expect(canvas.queryAllByRole('button')).toHaveLength(0)
    await expect(canvas.getAllByRole('definition')).toHaveLength(6)
  },
})

/** Looks like the Latin letter i. */
const CYRILLIC_I = '\u0456'

/** When the copy uses a letter that only looks right. The part shows it in its coded form, as the whole address does. */
export const LookAlike = meta.story({
  name: 'A look-alike letter',
  render: () => (
    <CompareCard
      title="The copy"
      value={`service@mail.northw${CYRILLIC_I}nd.example`}
      parts={[
        { label: 'Can be anything', text: 'service@mail.' },
        { label: 'The domain', text: `northw${CYRILLIC_I}nd.example`, emphasis: true },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('definition')[1]).toHaveTextContent(/^xn--[a-z0-9-]+\.example$/)
    await expect(canvas.getByText('International address, shown in its coded form (Punycode).')).toBeVisible()
  },
})

const longParts: CompareCardParts = [
  { label: 'Can be anything', text: `service@${'northwindmail.'.repeat(12)}` },
  { label: 'The domain', text: 'parcels-of-today.example', emphasis: true },
]

/** Forged addresses are often long, so that the end is out of sight. Here every character stays readable. */
export const LongAddress = meta.story({
  name: 'A very long address',
  render: () => (
    <div className="w-72">
      <CompareCard title="The copy" value={longParts.map(({ text }) => text).join('')} parts={longParts} />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('region', { name: 'The copy' })
    const parts = canvas.getAllByRole('definition')
    await expect(parts.map((part) => part.textContent).join('')).toHaveLength(200)
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    const edge = card.getBoundingClientRect().right
    for (const part of parts) await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(edge)
  },
})

/** When the parts are not the whole address, the card shows only the address, so nobody learns something wrong. */
export const PartsThatDoNotFit = meta.story({
  name: 'Parts that do not fit',
  render: () => (
    <CompareCard
      title="The copy"
      value="service@northwind.parcels.example"
      parts={[
        { label: 'Can be anything', text: 'service@' },
        { label: 'The domain', text: 'northwind.example', emphasis: true },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole('term')).toHaveLength(0)
    await expect(canvas.getByRole('region', { name: 'The copy' })).toHaveTextContent('service@northwind.parcels.example')
  },
})

/** The same lesson on the dark ground. */
export const Dark = EmailAddresses.extend({ name: 'Dark', globals: { ground: 'night' } })
