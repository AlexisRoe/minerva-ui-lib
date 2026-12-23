import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Input } from 'minerva-ui-lib/components/input'
import { Switch } from 'minerva-ui-lib/components/switch'
import { Text } from 'minerva-ui-lib/components/text'
import { ConnectorChip } from 'minerva-ui-lib/minerva/connector-chip'
import { type FormEvent, useRef, useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onPaper, PageFrame, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Connector settings', parameters: { grounds: ['paper'], ...viewParameters } })

function Setting({ label, description, initial }: { label: string; description: string; initial: boolean }) {
  const [on, setOn] = useState(initial)
  return (
    <Field>
      <div className="flex items-center justify-between gap-4">
        <FieldLabel>{label}</FieldLabel>
        <span className="flex items-center gap-2 text-label">
          <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <Switch checked={on} onCheckedChange={setOn} />
        </span>
      </div>
      <FieldDescription>{description}</FieldDescription>
    </Field>
  )
}

function Settings() {
  const [address, setAddress] = useState('')
  const [state, setState] = useState<'new' | 'invalid' | 'saved'>('new')
  const input = useRef<HTMLInputElement>(null)
  function save(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
    setState(valid ? 'saved' : 'invalid')
    if (!valid) input.current?.focus()
  }
  return (
    <PageFrame current="Docs" report={false}>
      <div className="flex flex-col gap-2">
        <Heading level={1} size="h3">
          Connectors
        </Heading>
        <Text>A connector lets Minerva receive reports and move emails to quarantine.</Text>
      </div>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle render={(props) => <h2 {...props} />}>Microsoft Exchange</CardTitle>
          <CardDescription>Changes to the switches take effect at once.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Setting label="Receive reports" description="Emails that people report in Outlook arrive in Minerva." initial />
          <Setting label="Move to quarantine" description="Minerva may move an email out of the inboxes after your decision." initial={false} />
          <form noValidate onSubmit={save} className="flex flex-col items-start gap-4 border-t border-border pt-6">
            <Field invalid={state === 'invalid'} className="w-full">
              <FieldLabel>Mailbox for reports</FieldLabel>
              <Input
                ref={input}
                type="email"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value)
                  setState('new')
                }}
              />
              <FieldDescription>Reported emails are copied to this address.</FieldDescription>
              <FieldError>Enter a full address, such as reports@example.com.</FieldError>
            </Field>
            <Button type="submit">Save mailbox</Button>
            <Text role="status" size="label">
              {state === 'saved' ? 'Saved.' : ''}
            </Text>
          </form>
        </CardContent>
      </Card>
      <section aria-labelledby="others" className="flex flex-col gap-3">
        <Heading level={2} size="title" id="others">
          Other connectors
        </Heading>
        <div className="flex flex-wrap gap-2.5">
          <ConnectorChip href="/connectors/google">Google</ConnectorChip>
          <ConnectorChip href="/connectors/aws">AWS</ConnectorChip>
        </div>
      </section>
    </PageFrame>
  )
}

export const Wide = meta.story({ name: 'At 1280px', globals: onPaper.wide, render: () => <Settings />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Settings />, play: () => expectView(320) })

const invalid = (width: 320 | 1280) =>
  async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Mailbox for reports' }), 'reports')
    await userEvent.click(canvas.getByRole('button', { name: 'Save mailbox' }))
    const input = canvas.getByRole('textbox', { name: 'Mailbox for reports' })
    await expect(input).toHaveFocus()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Check this:.*Enter a full address/)
    await expectView(width)
  }
export const Invalid = meta.story({ name: 'Form error at 1280px', globals: onPaper.wide, render: () => <Settings />, play: invalid(1280) })
export const InvalidNarrow = meta.story({ name: 'Form error at 320px', globals: onPaper.narrow, render: () => <Settings />, play: invalid(320) })

export const Saved = meta.story({
  name: 'Saved',
  globals: onPaper.wide,
  render: () => <Settings />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('switch', { name: 'Move to quarantine' }))
    await expect(canvas.queryByText('Off')).toBeNull()
    await userEvent.type(canvas.getByRole('textbox', { name: 'Mailbox for reports' }), 'reports@example.com{Enter}')
    await expect(canvas.getByText('Saved.')).toBeVisible()
  },
})
