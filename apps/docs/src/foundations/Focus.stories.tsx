import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Field, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { SafeLink } from 'minerva-ui-lib/security'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Cell, Page, semantic, Table } from './parts.tsx'

const meta = preview.meta({ title: 'Foundations/Focus rings', parameters: { grounds: ['paper', 'night'] } })

const used = semantic.filter(({ name }) => ['ring', 'focus-ring-night', 'destructive'].includes(name))

/** Shows where you are when you use a keyboard. Press Tab to go through the examples. */
export const OnPaper = meta.story({
  name: 'Light',
  render: () => (
    <Page title="Focus rings" intro="Press Tab. The ring comes with every control, so an app never sets or changes it.">
      <div className="flex max-w-sm flex-col items-start gap-6 rounded-xl bg-card p-6 text-card-foreground shadow-card">
        <Button>Report email</Button>
        <Field>
          <FieldLabel className="flex items-center gap-2">
            <Checkbox />
            Tell me what it was
          </FieldLabel>
        </Field>
        <Field className="w-full">
          <FieldLabel>Sender</FieldLabel>
          <Input />
        </Field>
        <Field invalid className="w-full">
          <FieldLabel>Help address</FieldLabel>
          <Input />
          <FieldError>Enter a full address, such as help@example.com.</FieldError>
        </Field>
        <SafeLink href="/help">How reporting works</SafeLink>
      </div>
      <Table label="Focus tokens" head={['CSS variable', 'Light', 'Dark', 'Role']}>
        {used.map((token) => (
          <tr key={token.name}>
            <Cell mono>--{token.name}</Cell>
            <Cell mono>{token.paper}</Cell>
            <Cell mono>{token.night}</Cell>
            <Cell>{token.role.replace(/ \((?:spec|ADR)[^)]*\)/g, '')}</Cell>
          </tr>
        ))}
      </Table>
    </Page>
  ),
  play: async ({ canvas, globals }) => {
    const controls = [
      canvas.getByRole('button', { name: 'Report email' }),
      canvas.getByRole('checkbox'),
      canvas.getByRole('textbox', { name: 'Sender' }),
      canvas.getByRole('textbox', { name: 'Help address' }),
      canvas.getByRole('link'),
    ]
    for (const control of controls) {
      await userEvent.tab()
      await expect(control).toHaveFocus()
      const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(control)
      // The dark ground draws the ring as a shadow. Its outline is see-through, for forced colours.
      if (globals.ground === 'night') await expect(boxShadow).not.toBe('none')
      else await expect(`${outlineStyle} ${outlineWidth}`).toBe('solid 2px')
    }
  },
})

/** The same controls on the dark ground, where a stack of light and dark rings keeps the contrast. */
export const OnMidnight = OnPaper.extend({ name: 'Dark', globals: { ground: 'night' } })
