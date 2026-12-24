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
function Setting({ label, initial, disabled = false, reason }: { label: string; initial: boolean; disabled?: boolean; reason?: string }) {
  const [on, setOn] = useState(initial)
  return (
    <Field disabled={disabled}>
      <div className="flex items-center justify-between gap-4">
        <FieldLabel>{label}</FieldLabel>
        <span className="flex items-center gap-2 font-body text-label font-light">
          <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
          <Switch checked={on} onCheckedChange={setOn} />
        </span>
      </div>
      {reason ? <FieldDescription>{reason}</FieldDescription> : null}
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

/** Off and on. Space and Enter switch it, and so does a click on the label. */
export const OnPaper = meta.story({
  name: 'Switch on Paper',
  globals: { ground: 'paper' },
  render: () => <Settings />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const addon = canvas.getByRole('switch', { name: 'Outlook add-on' })
    await expect(addon).toHaveAttribute('aria-checked', 'false')
    await expect(getComputedStyle(addon).backgroundColor).toBe('rgb(137, 137, 137)')
    await expect(getComputedStyle(addon).borderTopLeftRadius).toBe('9999px')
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
    await expect(getComputedStyle(summary).backgroundColor).toBe('rgb(36, 36, 36)')
    await expect(getComputedStyle(summary.querySelector('[data-slot="switch-thumb"]') as Element).backgroundColor).toBe('rgb(255, 255, 255)')
    // The target is at least 24px high (spec 6.1, rule 5).
    await expect(Number.parseFloat(getComputedStyle(summary, '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** On Midnight the track is white when on, and the knob Night Card (P4-2). */
export const OnMidnight = meta.story({
  name: 'Switch on Midnight',
  globals: { ground: 'night' },
  render: () => <Settings />,
  play: async ({ canvasElement }) => {
    const summary = within(canvasElement).getByRole('switch', { name: 'Weekly summary' })
    await expect(getComputedStyle(summary).backgroundColor).toBe('rgb(255, 255, 255)')
    await expect(getComputedStyle(summary.querySelector('[data-slot="switch-thumb"]') as Element).backgroundColor).toBe('rgb(21, 20, 46)')
    // The night focus ring is not hidden by the track's shadow.
    await expect(getComputedStyle(summary).boxShadow).toContain('inset')
    await userEvent.tab()
    await userEvent.tab()
    await expect(summary).toHaveFocus()
    await expect(getComputedStyle(summary).boxShadow).toContain('rgb(194, 146, 255) 0px 0px 0px 4px')
  },
})

/** Disabled: the switch dims, and the reason says why. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Setting label="Audit log" initial disabled reason="Required by your organisation." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const audit = within(canvasElement).getByRole('switch', { name: 'Audit log' })
    await expect(audit).toHaveAccessibleDescription('Required by your organisation.')
    await userEvent.click(within(canvasElement).getByText('Audit log'))
    await expect(audit).toHaveAttribute('aria-checked', 'true')
  },
})
