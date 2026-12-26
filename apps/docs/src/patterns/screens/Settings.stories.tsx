import { ActionBar, ActionBarActions, ActionBarDescription, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import { Field, FieldDescription, FieldError, FieldItem, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Input } from 'minerva-ui-lib/components/input'
import { PageContents } from 'minerva-ui-lib/components/page-contents'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
import { Text } from 'minerva-ui-lib/components/text'
import { type FormEvent, type ReactElement, type ReactNode, useRef, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, PageFrame, viewParameters } from '../../views/frame.tsx'

const meta = preview.meta({ title: 'Patterns/Screens/Settings', parameters: { grounds: ['paper', 'night'], ...viewParameters } })

interface Values {
  company: string
  help: string
  summary: string
  copy: boolean
  keep: string
}
const saved: Values = { company: 'Northwind Trading', help: 'help@example.com', summary: 'week', copy: true, keep: '90' }
const names: Record<keyof Values, string> = {
  company: 'Company name',
  help: 'Help address',
  summary: 'Summary by email',
  copy: 'Copy to the team lead',
  keep: 'Keep reported emails',
}
const summaries: Record<string, string> = { day: 'Every day', week: 'Every week', never: 'Never' }
const periods: Record<string, string> = { '30': '30 days', '90': '90 days', '365': 'One year' }

const parts: readonly { id: string; title: string; fields: readonly (keyof Values)[] }[] = [
  { id: 'company', title: 'Company', fields: ['company', 'help'] },
  { id: 'messages', title: 'Messages', fields: ['summary', 'copy'] },
  { id: 'storage', title: 'Storage', fields: ['keep'] },
  { id: 'final', title: 'Final actions', fields: [] },
]

function Part({ id, text, children }: { id: string; text: string; children: ReactNode }): ReactElement {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-8 flex-col gap-6 border-t border-border pt-8">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="title" id={`${id}-title`}>
          {parts.find((part) => part.id === id)?.title}
        </Heading>
        <Text>{text}</Text>
      </div>
      {children}
    </section>
  )
}

/** What a changed field held before. A description of the field, so it is read with it. */
function Before({ shown, children }: { shown: boolean; children: ReactNode }): ReactElement | null {
  return shown ? (
    <FieldDescription className="wrap-anywhere text-label text-foreground">
      <strong>Not saved yet.</strong> Before: {children}
    </FieldDescription>
  ) : null
}

function Choice({
  name,
  options,
  value,
  onChange,
  children,
}: {
  name: 'summary' | 'keep'
  options: Record<string, string>
  value: string
  onChange: (value: string) => void
  children: ReactNode
}): ReactElement {
  return (
    <Field>
      <Text size="name" id={`${name}-name`}>
        {names[name]}
      </Text>
      <RadioGroup aria-labelledby={`${name}-name`} value={value} onValueChange={(next) => onChange(String(next))}>
        {Object.entries(options).map(([key, text]) => (
          <FieldItem key={key}>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value={key} />
              {text}
            </FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
      {children}
    </Field>
  )
}

function DeleteAll(): ReactElement {
  return (
    <Dialog variant="alert">
      <DialogTrigger render={<Button variant="secondary" />}>Delete all reports…</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete all 1,284 reports?</DialogTitle>
          <DialogDescription>
            The reports, their results and the figures for teams are gone for good. Emails in the inboxes stay. Lessons stay.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Keep the reports</DialogClose>
          <DialogClose render={<Button variant="destructive" />}>Delete 1,284 reports</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SettingsPage({ initial = saved }: { initial?: Values }): ReactElement {
  const [base, setBase] = useState(saved)
  const [now, setNow] = useState(initial)
  const [done, setDone] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const help = useRef<HTMLInputElement>(null)
  const changed = (Object.keys(names) as (keyof Values)[]).filter((key) => now[key] !== base[key])
  const is = (key: keyof Values): boolean => changed.includes(key)
  const set = (part: Partial<Values>): void => {
    setNow({ ...now, ...part })
    setDone(false)
    setInvalid(false)
  }
  function save(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const wrong = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(now.help)
    setInvalid(wrong)
    if (wrong) {
      help.current?.focus()
      return
    }
    setBase(now)
    setDone(true)
  }
  return (
    <PageFrame current="/settings">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3" ref={title}>
          Settings
        </Heading>
        <Text>Nothing on this page changes until you save.</Text>
        <Text role="status" className="font-bold">
          {done && changed.length === 0 ? 'Saved. The new settings apply now.' : ''}
        </Text>
      </div>
      <div className="grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
        <PageContents
          className="self-start lg:sticky lg:top-8"
          parts={parts.map(({ id, title: name, fields }) => ({ id, title: name, badge: fields.some(is) ? 'Changed' : undefined }))}
        />
        <form noValidate aria-label="Settings" className="flex min-w-0 flex-col gap-10" onSubmit={save}>
          <Part id="company" text="Employees see this in every answer to a report.">
            <Field>
              <FieldLabel>{names.company}</FieldLabel>
              <Input value={now.company} onChange={(event) => set({ company: event.target.value })} />
              <Before shown={is('company')}>{base.company}</Before>
            </Field>
            <Field invalid={invalid}>
              <FieldLabel>{names.help}</FieldLabel>
              <Input ref={help} type="email" value={now.help} onChange={(event) => set({ help: event.target.value })} />
              <FieldDescription>People write to this address when they need a person.</FieldDescription>
              <Before shown={is('help')}>{base.help}</Before>
              <FieldError>Enter a full address, such as help@example.com.</FieldError>
            </Field>
          </Part>
          <Part id="messages" text="What Minerva sends, and to whom.">
            <Choice name="summary" options={summaries} value={now.summary} onChange={(summary) => set({ summary })}>
              <Before shown={is('summary')}>{summaries[base.summary]}</Before>
            </Choice>
            <Field>
              <FieldLabel className="flex items-center gap-2">
                <Checkbox checked={now.copy} onCheckedChange={(copy) => set({ copy })} />
                {names.copy}
              </FieldLabel>
              <FieldDescription>Figures of the team only. Nobody is named.</FieldDescription>
              <Before shown={is('copy')}>{base.copy ? 'on' : 'off'}</Before>
            </Field>
          </Part>
          <Part id="storage" text="After this time Minerva deletes the email and keeps only the figures.">
            <Choice name="keep" options={periods} value={now.keep} onChange={(keep) => set({ keep })}>
              <Before shown={is('keep')}>{periods[base.keep]}</Before>
            </Choice>
          </Part>
          <Part id="final" text="These happen at once and cannot be undone. Each one asks you first.">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
                <Heading level={3} size="lead">
                  Delete all reports
                </Heading>
                <Text size="label">1,284 reports since March. The figures for teams go with them.</Text>
              </div>
              <DeleteAll />
            </div>
          </Part>
          <ActionBar aria-label="Unsaved changes" open={changed.length > 0} finalFocus={title}>
            <ActionBarMessage>{changed.length === 1 ? '1 change is not saved' : `${changed.length} changes are not saved`}</ActionBarMessage>
            <ActionBarDescription>{changed.map((key) => names[key]).join(', ')}</ActionBarDescription>
            <ActionBarActions>
              <Button type="submit">Save changes</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setNow(base)
                  setInvalid(false)
                }}
              >
                Discard
              </Button>
            </ActionBarActions>
          </ActionBar>
        </form>
      </div>
    </PageFrame>
  )
}

const unsaved: Values = { ...saved, help: 'support@example.com', summary: 'day' }
const barOf = (canvasElement: HTMLElement) => within(canvasElement).queryByRole('region', { name: 'Unsaved changes' })

/**
 * What did I change, and does it count yet? For a page with several settings that are saved together. The contents show
 * where something changed, each field says what it held before, and one bar saves or discards all of it. A single
 * switch that works at once needs none of this.
 */
export const Unsaved = meta.story({
  name: 'Unsaved changes',
  globals: atWidth.wide,
  render: () => <SettingsPage initial={unsaved} />,
  play: async ({ canvas, canvasElement }) => {
    const help = canvas.getByRole('textbox', { name: 'Help address' })
    await expect(help).toHaveAccessibleDescription(/Not saved yet\. Before: help@example\.com/)
    await expect(canvas.getByRole('radiogroup', { name: 'Summary by email' })).toHaveAccessibleDescription(/Before: Every week/)
    await expect(canvas.getAllByRole('link', { name: /Changed$/ }).map((link) => link.textContent)).toEqual(['CompanyChanged', 'MessagesChanged'])
    await expect(barOf(canvasElement)).toHaveTextContent('2 changes are not saved')
    await expectView(1280)
  },
})

/** With the keyboard only: change, discard, change again, save. */
export const DiscardAndSave = meta.story({
  name: 'Discard, then save',
  globals: atWidth.wide,
  render: () => <SettingsPage />,
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { name: 'Settings' })
    const company = canvas.getByRole('textbox', { name: 'Company name' })
    await expect(barOf(canvasElement)).toBeNull()
    company.focus()
    await userEvent.keyboard(' Ltd')
    await expect(company).toHaveAccessibleDescription('Not saved yet. Before: Northwind Trading')
    canvas.getByRole('checkbox', { name: 'Copy to the team lead' }).focus()
    await userEvent.keyboard(' ')
    await expect(barOf(canvasElement)).toHaveTextContent('2 changes are not saved')
    canvas.getByRole('button', { name: 'Discard' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(title).toHaveFocus())
    await expect(company).toHaveValue('Northwind Trading')
    await expect(canvas.getByRole('checkbox', { name: 'Copy to the team lead' })).toBeChecked()
    await expect(canvas.queryByText('Not saved yet.')).toBeNull()
    await expect(barOf(canvasElement)).toBeNull()

    company.focus()
    await userEvent.keyboard(' Ltd')
    canvas.getByRole('button', { name: 'Save changes' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(title).toHaveFocus())
    await expect(company).toHaveValue('Northwind Trading Ltd')
    await expect(canvas.getByText('Saved. The new settings apply now.')).toBeVisible()
  },
})

/** The message stands at the field, and the bar stays until the form is right. */
export const Invalid = meta.story({
  name: 'An address that is not complete',
  globals: atWidth.wide,
  render: () => <SettingsPage initial={{ ...saved, help: 'support' }} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }))
    const help = canvas.getByRole('textbox', { name: 'Help address' })
    await waitFor(() => expect(help).toHaveFocus())
    await expect(help).toHaveAccessibleDescription(/Check this:.*Enter a full address/)
    await expect(barOf(canvasElement)).toBeVisible()
  },
})

export const Narrow = meta.story({
  name: 'At 320px',
  globals: atWidth.narrow,
  render: () => <SettingsPage initial={unsaved} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'On this page' })).toHaveAttribute('aria-expanded', 'false')
    await expectView(320)
  },
})

export const Dark = meta.story({
  name: 'Dark',
  globals: onMidnight.wide,
  render: () => <SettingsPage initial={unsaved} />,
  play: () => expectView(1280),
})
