import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from 'minerva-ui-lib/components/input-group'
import { ArrowUpIcon, GlobeIcon, MicIcon } from 'minerva-ui-lib/icons'
import type { FormEvent } from 'react'
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/InputGroup',
  component: InputGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const sent = fn()

function Fields({ invalid = false, disabled = false }: { invalid?: boolean; disabled?: boolean }) {
  return (
    <form
      className="flex w-72 flex-col gap-6 rounded-xl bg-card p-4 shadow-card"
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        sent()
      }}
    >
      <Field invalid={invalid} disabled={disabled}>
        <FieldLabel>Company domain</FieldLabel>
        <InputGroup>
          <InputGroupInput name="domain" />
          <InputGroupAddon>
            <GlobeIcon />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <InputGroupText>.example.com</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>{disabled ? 'Only an administrator can change this.' : 'The part before the dot.'}</FieldDescription>
        <FieldError>Enter the part before the dot.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Your question</FieldLabel>
        <InputGroup>
          <InputGroupTextarea name="question" />
          <InputGroupAddon align="block-end">
            <InputGroupText>200 characters</InputGroupText>
            <InputGroupButton size="icon-sm" aria-label="Dictate" className="ml-auto">
              <MicIcon />
            </InputGroupButton>
            <InputGroupButton type="submit" variant="primary" size="icon-sm" aria-label="Send" className="rounded-full">
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </form>
  )
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Fields />,
  play: async ({ canvas, canvasElement }) => {
    sent.mockClear()
    const group = slot(canvasElement, 'input-group')
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toHaveAccessibleDescription('The part before the dot.')
    await expectMeasures(group, { radius: '12px', fill: '#FFFFFF' })
    // As high as a plain Input.
    await expect(group?.getBoundingClientRect().height).toBe(42)
    // One ring, around the group.
    await userEvent.tab()
    await expect(domain).toHaveFocus()
    await expect(getComputedStyle(group as Element).outlineWidth).toBe('2px')
    await expect(getComputedStyle(domain).outlineStyle).toBe('none')
    // A click beside the words goes to the text: to an input and to a textarea.
    const question = canvas.getByRole('textbox', { name: 'Your question' })
    await userEvent.click(canvas.getByText('200 characters'))
    await expect(question).toHaveFocus()
    await userEvent.click(canvas.getByText('.example.com'))
    await expect(domain).toHaveFocus()
    // A button keeps its click, and only "Send" sends.
    await userEvent.click(canvas.getByRole('button', { name: 'Dictate' }))
    await expect(question).not.toHaveFocus()
    await expect(sent).not.toHaveBeenCalled()
    await userEvent.type(question, 'What is phishing?{Enter}Is it common?')
    await expect(question).toHaveValue('What is phishing?\nIs it common?')
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
    await expect(sent).toHaveBeenCalledOnce()
  },
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Fields />,
  play: async ({ canvasElement }) => {
    const group = slot(canvasElement, 'input-group')
    await userEvent.tab()
    await expectMeasures(group, {
      fill: '#15142E',
      shadow: 'rgb(43, 37, 75) 0px 0px 0px 2px, rgb(194, 146, 255) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px',
    })
  },
})

/** The ring of Input (ADR 0023), around the whole group. */
export const Invalid = meta.story({
  globals: { ground: 'paper' },
  render: () => <Fields invalid />,
  play: async ({ canvas, canvasElement }) => {
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toHaveAccessibleDescription(/Check this: Enter the part before the dot/)
    await expect(getComputedStyle(slot(canvasElement, 'input-group') as Element).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
    await expect(getComputedStyle(domain).boxShadow).not.toContain('198')
  },
})

/** On Midnight the invalid ring and the focus ring show together. */
export const InvalidOnMidnight = meta.story({
  name: 'Invalid on Midnight',
  globals: { ground: 'night' },
  render: () => <Fields invalid />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    const { boxShadow } = getComputedStyle(slot(canvasElement, 'input-group') as Element)
    await expect(boxShadow).toContain('0px 0px 0px 2px inset')
    await expect(boxShadow).toContain('rgb(43, 37, 75) 0px 0px 0px 2px')
  },
})

/** Disabled, with the written reason at full contrast (spec 5.3). */
export const Disabled = meta.story({
  globals: { ground: 'paper' },
  render: () => <Fields disabled />,
  play: async ({ canvas, canvasElement }) => {
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toBeDisabled()
    // Only the control dims.
    await expect(getComputedStyle(domain).opacity).toBe('0.5')
    await expect(getComputedStyle(slot(canvasElement, 'input-group') as Element).opacity).toBe('1')
  },
})
