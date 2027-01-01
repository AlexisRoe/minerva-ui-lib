import { Badge, type BadgeVariant, type LabelColor } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Field, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Input } from 'minerva-ui-lib/components/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'minerva-ui-lib/components/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { XIcon } from 'minerva-ui-lib/icons'
import { UntrustedText } from 'minerva-ui-lib/security'
import { type FormEvent, type ReactElement, useId, useRef, useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

/* Labels that people name and colour themselves, beside the state from the backend (ADR 0060). */
const meta = preview.meta({ title: 'Patterns/Labels', parameters: { grounds: ['light', 'dark'], a11y: { context: 'body' } } })

interface Label {
  name: string
  color: LabelColor
}
interface Case {
  /** Minerva's own number. It names the row, because the subject is the attacker's text. */
  id: string
  subject: string
  state: { label: string; variant: BadgeVariant }
  labels: readonly Label[]
}

const NAME_LENGTH = 40
const urgent: Label = { name: 'Urgent', color: 'red' }
const finance: Label = { name: 'Finance', color: 'purple' }
const parcels: Label = { name: 'Parcels', color: 'orange' }
const colors: readonly { value: LabelColor; word: string }[] = [
  { value: 'red', word: 'Red' },
  { value: 'orange', word: 'Orange' },
  { value: 'yellow', word: 'Yellow' },
  { value: 'green', word: 'Green' },
  { value: 'blue', word: 'Blue' },
  { value: 'purple', word: 'Purple' },
  { value: 'gray', word: 'Gray' },
]

/* All invented. */
const cases: readonly Case[] = [
  { id: '4711', subject: 'Your parcel is waiting', state: { label: 'Suspicious', variant: 'suspicious' }, labels: [parcels, urgent] },
  {
    id: '4713',
    subject: 'Your new salary statement',
    state: { label: 'Waiting', variant: 'warning' },
    labels: [finance, { name: 'Ask Robin', color: 'yellow' }],
  },
  {
    id: '4714',
    subject: 'Invitation: budget review',
    state: { label: 'Released', variant: 'success' },
    labels: [finance, { name: 'Training', color: 'green' }],
  },
  {
    id: '4709',
    subject: 'News from the canteen',
    state: { label: 'Not checked', variant: 'error' },
    labels: [
      { name: 'Newsletter', color: 'gray' },
      { name: 'Berlin', color: 'blue' },
    ],
  },
]

/** The word comes from a person or an import, so it is shown as untrusted text. A long one wraps. */
function LabelBadge({ label, id }: { label: Label; id?: string }): ReactElement {
  return (
    <Badge color={label.color} className="max-w-full whitespace-normal">
      <UntrustedText id={id} text={label.name} maxLength={NAME_LENGTH} className="wrap-anywhere" />
    </Badge>
  )
}

function List({ rows }: { rows: readonly Case[] }): ReactElement {
  return (
    <Table aria-label="Cases">
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          <TableHead>State</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, subject, state, labels }) => (
          <TableRow key={id}>
            <TableCell className="w-full">
              <div className="flex flex-col gap-1">
                <UntrustedText text={subject} maxLength={80} className="wrap-anywhere" />
                <ul aria-label={`Labels of ${id}`} className="flex list-none flex-wrap gap-1.5">
                  {labels.map((label) => (
                    <li key={label.name} className="flex max-w-full">
                      <LabelBadge label={label} />
                    </li>
                  ))}
                </ul>
              </div>
            </TableCell>
            <TableCell className="align-top">
              <Badge variant={state.variant}>{state.label}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

interface LabelFormProps {
  labels: readonly Label[]
  onChange: (labels: readonly Label[]) => void
}

/** Each label with its own button to remove it, and a form to add one. The badge itself is nothing people press. */
function LabelForm({ labels, onChange }: LabelFormProps): ReactElement {
  const ids = useId()
  const [name, setName] = useState('')
  const [color, setColor] = useState<LabelColor>('red')
  const [error, setError] = useState<string>()
  const [message, setMessage] = useState('')
  const input = useRef<HTMLInputElement>(null)

  function add(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const wanted = name.trim()
    const taken = labels.some((label) => label.name.toLowerCase() === wanted.toLowerCase())
    const problem = wanted === '' ? 'Write a name for the label.' : taken ? 'This case has a label with this name. Choose another name.' : undefined
    setError(problem)
    input.current?.focus()
    if (problem) return
    onChange([...labels, { name: wanted, color }])
    setName('')
    setMessage('Label added')
  }
  function remove(gone: Label): void {
    onChange(labels.filter((label) => label !== gone))
    setMessage('Label removed')
    // The button is gone, so the focus needs a new place.
    input.current?.focus()
  }

  return (
    <div className="flex flex-col gap-4">
      <span id={`${ids}-remove`} hidden>
        Remove label
      </span>
      {labels.length > 0 ? (
        <ul aria-label="Labels of this case" className="flex list-none flex-wrap gap-x-4 gap-y-1">
          {labels.map((label, index) => (
            <li key={label.name} className="flex max-w-full items-center gap-1">
              <span className="flex min-w-0">
                <LabelBadge label={label} id={`${ids}-${index}`} />
              </span>
              <IconButton aria-labelledby={`${ids}-remove ${ids}-${index}`} onClick={() => remove(label)}>
                <XIcon />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <Text>This case has no labels.</Text>
      )}
      <form noValidate onSubmit={add} aria-label="New label" className="flex flex-col items-start gap-4 sm:flex-row">
        <Field invalid={error !== undefined} className="w-full sm:w-56">
          <FieldLabel>Name</FieldLabel>
          <Input
            ref={input}
            value={name}
            maxLength={NAME_LENGTH}
            autoComplete="off"
            onChange={(event) => {
              setName(event.target.value)
              setError(undefined)
            }}
          />
          <FieldError>{error}</FieldError>
        </Field>
        <Field className="w-full sm:w-40">
          <FieldLabel nativeLabel={false} render={<div />}>
            Colour
          </FieldLabel>
          <Select
            items={colors.map(({ value, word }) => ({ value, label: <Badge color={value}>{word}</Badge> }))}
            value={color}
            onValueChange={(next) => next !== null && setColor(next)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {colors.map(({ value, word }) => (
                <SelectItem key={value} value={value}>
                  <Badge color={value}>{word}</Badge>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Button type="submit" variant="secondary" className="sm:mt-7">
          Add label
        </Button>
      </form>
      <Text size="label" role="status">
        {message}
      </Text>
    </div>
  )
}

/** A list of cases, and the labels of the first one to change. */
function Labels({ start = cases }: { start?: readonly Case[] }): ReactElement {
  const [rows, setRows] = useState(start)
  const [first] = rows
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-4 py-8 sm:p-8">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Cases
        </Heading>
        <Text>Minerva sets the state, and it is filled. Labels are your own, and have a small square.</Text>
      </div>
      <List rows={rows} />
      {first && (
        <section aria-labelledby="change" className="flex flex-col gap-4">
          <Heading level={2} size="title" id="change">
            Labels of case {first.id}
          </Heading>
          <LabelForm labels={first.labels} onChange={(labels) => setRows(rows.map((row) => (row.id === first.id ? { ...row, labels } : row)))} />
        </section>
      )}
    </main>
  )
}

/** Nothing is wider than the window, the state is filled, and a label is not. */
async function check({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const page = document.documentElement
  await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth)
  const container = canvasElement.querySelector('[data-slot=table-container]') as Element
  await expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth)
  for (const square of canvasElement.querySelectorAll('[data-slot=badge-color]')) {
    await expect(getComputedStyle(square.parentElement as Element).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    await expect(square.getBoundingClientRect().width).toBe(10)
  }
}

/** People find their own labels in a list, and the state still stands out. */
export const Light = meta.story({ globals: { ground: 'light' }, render: () => <Labels />, play: check })
export const Dark = meta.story({ globals: { ground: 'dark' }, render: () => <Labels />, play: check })

const narrow = { value: 'w320', isRotated: false }
export const Narrow = Light.extend({ name: 'Light, 320px', globals: { ground: 'light', viewport: narrow } })
export const NarrowDark = Dark.extend({ name: 'Dark, 320px', globals: { ground: 'dark', viewport: narrow } })

/** Adds a label with the keyboard, and removes one. */
export const AddAndRemove = meta.story({
  name: 'Adding and removing',
  tags: ['test-only'],
  render: () => <Labels />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const form = within(canvas.getByRole('form', { name: 'New label' }))
    const own = (): string[] =>
      within(canvas.getByRole('list', { name: 'Labels of 4711' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent ?? '')
    const name = form.getByRole('textbox', { name: 'Name' })
    const add = form.getByRole('button', { name: 'Add label' })

    await userEvent.click(add)
    await expect(name).toHaveFocus()
    await expect(name).toHaveAccessibleDescription(/Write a name for the label/)
    await userEvent.type(name, 'urgent{Enter}')
    await expect(name).toHaveAccessibleDescription(/Choose another name/)

    await userEvent.clear(name)
    await userEvent.type(name, 'Follow up')
    form.getByRole('combobox', { name: 'Colour' }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('option', { name: 'Blue' }))
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    await userEvent.click(add)
    await expect(own()).toEqual(['Parcels', 'Urgent', 'Follow up'])
    await expect(canvas.getByRole('status')).toHaveTextContent('Label added')

    await userEvent.click(canvas.getByRole('button', { name: 'Remove label Urgent' }))
    await expect(own()).toEqual(['Parcels', 'Follow up'])
    await expect(name).toHaveFocus()
    await expect(canvas.getByRole('status')).toHaveTextContent('Label removed')
  },
})

/* A word of 64 characters, one with a hidden character, and a colour that an import brought along. */
const imported: readonly Case[] = [
  {
    id: '4711',
    subject: 'Your parcel is waiting',
    state: { label: 'Suspicious', variant: 'suspicious' },
    labels: [
      { name: 'Urgent'.repeat(11).slice(0, 64), color: 'green' },
      { name: 'PaypaI \u202E gnp', color: 'red' },
      { name: 'Imported', color: 'red;background:url(//example.com)' as LabelColor },
    ],
  },
]

/** Words from an import wrap, keep their letters, and show what is hidden in them. An unknown colour shows no square. */
export const FromAnImport = meta.story({
  name: 'From an import, 320px',
  tags: ['test-only'],
  globals: { viewport: narrow },
  render: () => <Labels start={imported} />,
  play: async (context) => {
    await check(context)
    const list = within(context.canvasElement).getByRole('list', { name: 'Labels of 4711' })
    await expect(list.querySelectorAll('[data-slot=badge]')).toHaveLength(3)
    await expect(list.querySelectorAll('[data-slot=badge-color]')).toHaveLength(2)
    await expect(list.innerHTML).not.toContain('example.com')
    await expect(list).toHaveTextContent('U+202E')
    for (const word of list.querySelectorAll('[data-slot=untrusted-text]')) await expect(getComputedStyle(word).textTransform).toBe('none')
  },
})
