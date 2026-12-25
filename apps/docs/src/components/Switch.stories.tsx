import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Switch } from 'minerva-ui-lib/components/switch'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Switch',
  component: Switch,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** The written state sits beside the switch, so it never depends on colour or position alone. */
function Setting({ label, initial }: { label: string; initial: boolean }) {
  const [on, setOn] = useState(initial)
  return (
    <Field>
      <div className="flex items-center justify-between gap-4">
        <FieldLabel>{label}</FieldLabel>
        <span className="flex items-center gap-2 font-body text-label font-normal">
          <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <Switch checked={on} onCheckedChange={setOn} />
        </span>
      </div>
    </Field>
  )
}

function Settings() {
  return (
    <div className="flex w-72 flex-col gap-4 rounded-xl bg-card p-6 shadow-card">
      <Setting label="Outlook add-on" initial={false} />
      <Setting label="Weekly summary" initial />
    </div>
  )
}

/** A setting that takes effect at once. The state is written beside it, and hidden from screen readers, which say it anyway. */
export const OnPaper = meta.story({
  name: 'With its state',
  globals: { ground: 'paper' },
  render: function OutlookAddOn() {
    const [on, setOn] = useState(false)
    return (
      <div className="w-72 rounded-xl bg-card p-6 shadow-card">
        <Field className="flex-row items-center gap-2">
          <FieldLabel className="mr-auto">Outlook add-on</FieldLabel>
          <span aria-hidden="true" className="font-body text-label font-normal">
            {on ? 'On' : 'Off'}
          </span>
          <Switch checked={on} onCheckedChange={setOn} />
        </Field>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('switch', { name: 'Outlook add-on' }))
    await expect(canvas.getByText('On')).toBeVisible()
    await expect(canvas.getByRole('switch', { name: 'Outlook add-on' })).toHaveAttribute('aria-checked', 'true')
  },
})

/** When the name alone does not say what will happen: add a `FieldDescription` with the consequence. */
export const WithDescription = meta.story({
  name: 'With its consequence',
  render: function WeeklySummary() {
    const [on, setOn] = useState(true)
    return (
      <div className="w-72 rounded-xl bg-card p-6 shadow-card">
        <Field>
          <div className="flex items-center gap-2">
            <FieldLabel className="mr-auto">Weekly summary</FieldLabel>
            <span aria-hidden="true" className="font-body text-label font-normal">
              {on ? 'On' : 'Off'}
            </span>
            <Switch checked={on} onCheckedChange={setOn} />
          </div>
          <FieldDescription>Every administrator gets one email on Monday.</FieldDescription>
        </Field>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('switch', { name: 'Weekly summary' })).toHaveAccessibleDescription(/on Monday/)
  },
})

/** When people cannot change the setting. The description says why. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled>
        <div className="flex items-center gap-2">
          <FieldLabel className="mr-auto">Audit log</FieldLabel>
          <span aria-hidden="true" className="font-body text-label font-normal">
            On
          </span>
          <Switch defaultChecked />
        </div>
        <FieldDescription>Required by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const audit = within(canvasElement).getByRole('switch', { name: 'Audit log' })
    await expect(audit).toHaveAccessibleDescription('Required by your organisation.')
    await userEvent.click(within(canvasElement).getByText('Audit log'))
    await expect(audit).toHaveAttribute('aria-checked', 'true')
  },
})

/** The same setting in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** Off and on. Space and Enter switch it, and so does a click on the label. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Settings />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const addon = canvas.getByRole('switch', { name: 'Outlook add-on' })
    await expect(addon).toHaveAttribute('aria-checked', 'false')
    await expect(getComputedStyle(addon).backgroundColor).toBe('rgb(137, 137, 137)')
    await expect(getComputedStyle(addon).borderTopLeftRadius).toBe('0px')
    await userEvent.tab()
    await expect(addon).toHaveFocus()
    await expect(getComputedStyle(addon).outlineWidth).toBe('2px')
    await userEvent.keyboard(' ')
    await expect(addon).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(addon).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(canvas.getByText('Outlook add-on'))
    await expect(addon).toHaveAttribute('aria-checked', 'true')
    await expect(canvas.queryByText('Off')).toBeNull()
    // On: an Ink track and a white knob (spec 5.3).
    const summary = canvas.getByRole('switch', { name: 'Weekly summary' })
    await expect(getComputedStyle(summary).backgroundColor).toBe('rgb(0, 0, 0)')
    await expect(getComputedStyle(summary.querySelector('[data-slot="switch-thumb"]') as Element).backgroundColor).toBe('rgb(255, 255, 255)')
    // The target is at least 24px high (spec 6.1, rule 5).
    await expect(Number.parseFloat(getComputedStyle(summary, '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** On Midnight the track is white when on, and the knob Night Card (P4-2). */
export const KeyboardOnMidnight = meta.story({
  name: 'Keyboard on Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  render: () => <Settings />,
  play: async ({ canvasElement }) => {
    const summary = within(canvasElement).getByRole('switch', { name: 'Weekly summary' })
    await expect(getComputedStyle(summary).backgroundColor).toBe('rgb(255, 255, 255)')
    await expect(getComputedStyle(summary.querySelector('[data-slot="switch-thumb"]') as Element).backgroundColor).toBe('rgb(20, 20, 20)')
    // The focus ring is a shadow on this ground, and nothing else draws one here.
    await expect(getComputedStyle(summary).boxShadow).toBe('none')
    await userEvent.tab()
    await userEvent.tab()
    await expect(summary).toHaveFocus()
    await expect(getComputedStyle(summary).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 4px')
  },
})
