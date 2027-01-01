import { Label } from 'minerva-ui-lib/components/label'
import { Switch } from 'minerva-ui-lib/components/switch'
import { type Finding, FindingList } from 'minerva-ui-lib/minerva/finding-list'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { atWidth, hostile, onMidnight, onPaper } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Minerva/FindingList', component: FindingList, parameters: { layout: 'padded', grounds: ['light', 'dark'] } })

/* Invented. In an app the findings, their states and their order come from the backend. */
const findings: readonly Finding[] = [
  { number: 1, state: 'passed', summary: 'The signature of the domain is valid', place: 'Headers' },
  { number: 2, state: 'suspicious', summary: 'Replies go to another domain', place: 'Headers' },
  { number: 3, state: 'passed', summary: 'The attachment holds no program', place: 'Attachments' },
  { number: 4, state: 'suspicious', summary: 'A link leads to a page that asks for a password', place: 'Links' },
  { number: 5, state: 'warning', summary: 'Twelve people in your company got the same email' },
]

function Choose({ shown }: { shown: readonly Finding[] }) {
  const [selected, setSelected] = useState<number>()
  return (
    <FindingList className="max-w-xl" aria-label="Findings" findings={shown} selected={selected} onSelect={setSelected} empty="Minerva has no findings yet." />
  )
}

/** Press one: the app decides what opens, and the list marks it. */
export const Light = meta.story({
  name: 'Findings, light',
  globals: onPaper.wide,
  render: () => <Choose shown={findings} />,
  play: async ({ canvas }) => {
    const entry = canvas.getByRole('button', { name: 'Finding 2: Replies go to another domain Suspicious Headers' })
    await expect(entry).not.toHaveAttribute('aria-current')
    await userEvent.click(entry)
    await expect(entry).toHaveAttribute('aria-current', 'true')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(entry).not.toHaveAttribute('aria-current')
    await expect(canvas.getByRole('button', { name: /^Finding 3/ })).toHaveAttribute('aria-current', 'true')
    for (const word of ['Check passed', 'Suspicious', 'Warning']) await expect(canvas.getAllByText(word)[0]).toBeVisible()
  },
})

/** The same list on the dark ground. */
export const Dark = meta.story({
  name: 'Findings, dark',
  globals: onMidnight.wide,
  render: () => <FindingList className="max-w-xl" aria-label="Findings" findings={findings} selected={2} onSelect={() => undefined} empty="-" />,
  play: async ({ canvas }) => expect(canvas.getByRole('button', { name: /^Finding 2/ })).toHaveAttribute('aria-current', 'true'),
})

function Filtered() {
  const [all, setAll] = useState(false)
  const shown = all ? findings : findings.filter(({ state }) => state !== 'passed')
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <Label>
        <Switch checked={all} onCheckedChange={setAll} />
        Show passed checks
      </Label>
      <FindingList aria-label="Findings" findings={shown} onSelect={() => undefined} empty="Nothing matches this filter." />
    </div>
  )
}

/** A filter leaves numbers out. The others keep theirs, because the same numbers stand in the email. */
export const WithFilter = meta.story({
  name: 'With a filter',
  render: () => <Filtered />,
  play: async ({ canvas }) => {
    const numbers = (): number[] => canvas.getAllByRole<HTMLLIElement>('listitem').map(({ value }) => value)
    await expect(numbers()).toEqual([2, 4, 5])
    await userEvent.click(canvas.getByRole('switch'))
    await expect(numbers()).toEqual([1, 2, 3, 4, 5])
  },
})

/** No finding: the app says what is true. "No findings" does not mean that an email is safe. */
export const Empty = meta.story({
  name: 'Nothing to show',
  render: () => <Choose shown={[]} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Minerva has no findings yet.')).toBeVisible()
    await expect(canvas.queryByRole('list')).toBeNull()
  },
})

/** Findings quote the email. Everything stays text, hidden characters are marked, and long text wraps or is cut. */
export const FromOutside = meta.story({
  name: 'Text from outside',
  globals: atWidth.narrow,
  render: () => (
    <Choose
      shown={[
        { number: 1, state: 'suspicious', summary: `The sender calls itself "${hostile.sender}"`, place: 'Headers' },
        { number: 2, state: 'suspicious', summary: `The name ${hostile.attachments[0]} hides a program`, place: `${'folder'.repeat(12)}\u202E` },
        { number: 3, state: 'warning', summary: 'very-long-word'.repeat(30) },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/<button>Mark as safe/)).toBeVisible()
    await expect(canvas.getAllByRole('button')).toHaveLength(3)
    await expect(canvasElement.textContent).not.toContain('\u202E')
    await expect(canvas.getByText(/^Shortened/)).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
