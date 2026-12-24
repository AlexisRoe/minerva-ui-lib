import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { Text } from 'minerva-ui-lib/components/text'
import { UntrustedText } from 'minerva-ui-lib/security'
import { Fragment } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/CodeBlock',
  component: CodeBlock,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const record = 'v=DMARC1; p=reject; rua=mailto:reports@example.com; adkim=s; aspf=s'
const headers = ['From: Parcel service <service@par\u200Bcel.example.com>', 'Reply-To: desk@example.com', 'Subject: Your <b>parcel</b> is waiting']
const log = Array.from({ length: 30 }, (_, i) => `08:${String(i).padStart(2, '0')} checked message ${i + 1}`).join('\n')

/** Something to copy exactly, such as a command or a DNS record. Lines stay whole, and long ones scroll. */
export const OnPaper = meta.story({
  name: 'Something to copy',
  globals: { ground: 'paper' },
  render: () => (
    <CodeBlock aria-label="DNS record" className="w-72">
      {record}
    </CodeBlock>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('group', { name: 'DNS record' })
    await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth)
    await expect(getComputedStyle(within(box).getByText(record)).fontFamily).toContain('Roboto Mono')
    // The page itself never gets wider.
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
    // Tab stops at it, and the arrow keys scroll it.
    await waitFor(() => expect(box).toHaveAttribute('tabindex', '0'))
    await userEvent.tab()
    await expect(box).toHaveFocus()
  },
})

/** The headers of an email. `wrap` breaks long lines, so nothing is hidden at the edge. Each line is an `UntrustedText`, which shows hidden characters. */
export const Headers = meta.story({
  name: 'Lines from an email',
  render: () => (
    <CodeBlock aria-label="Email headers" wrap className="w-72">
      {headers.map((line) => (
        <Fragment key={line}>
          <UntrustedText text={line} />
          {'\n'}
        </Fragment>
      ))}
    </CodeBlock>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('group', { name: 'Email headers' })
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    await expect(box).toHaveTextContent('U+200B')
    // Markup from the email stays text.
    await expect(box).toHaveTextContent('<b>parcel</b>')
    await expect(box.querySelector('b')).toBeNull()
    // Each header starts on its own line.
    const tops = [...box.querySelectorAll('[data-slot=untrusted-text]')].map((line) => line.getBoundingClientRect().top)
    await expect(new Set(tops).size).toBe(headers.length)
  },
})

/** A long log beside other things. Give it a height that cuts through a line, so people see that there is more. */
export const Long = meta.story({
  name: 'A long log',
  render: () => (
    <CodeBlock aria-label="Log of the check" className="h-40 w-72">
      {log}
    </CodeBlock>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('group', { name: 'Log of the check' })
    await expect(box.clientHeight).toBe(160)
    await expect(box.scrollHeight).toBeGreaterThan(box.clientHeight)
  },
})

/** The same record in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** Where everything fits, Tab passes by. A heading beside it can give the name. */
export const Fits = meta.story({
  name: 'Everything fits',
  tags: ['test-only'],
  render: () => (
    <div className="flex w-72 flex-col gap-2">
      <Text id="command">Command</Text>
      <CodeBlock aria-labelledby="command">pnpm dev</CodeBlock>
      <CodeBlock aria-label="Nothing">{''}</CodeBlock>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('group', { name: 'Command' })
    await waitFor(() => expect(box).toHaveAttribute('tabindex', '-1'))
    await userEvent.tab()
    await expect(box).not.toHaveFocus()
  },
})
