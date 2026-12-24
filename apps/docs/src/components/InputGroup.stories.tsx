import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from 'minerva-ui-lib/components/input-group'
import { ArrowUpIcon, CopyIcon, GlobeIcon, MicIcon } from 'minerva-ui-lib/icons'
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

function Fields() {
  return (
    <form
      className="flex w-72 flex-col gap-6 rounded-xl bg-card p-4 shadow-card"
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        sent()
      }}
    >
      <Field>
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
        <FieldDescription>The part before the dot.</FieldDescription>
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

/** An icon before the text and a unit or a domain after it, so people type only what is missing. */
export const OnPaper = meta.story({
  name: 'Icon and words',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field>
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
        <FieldDescription>The part before the dot.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('textbox', { name: 'Company domain' })).toHaveAccessibleDescription('The part before the dot.')
    // The addons come after the input in the code, and stand on both sides of it.
    const [icon, words] = canvasElement.querySelectorAll('[data-slot=input-group-addon]')
    const left = (element: Element | null | undefined) => element?.getBoundingClientRect().left ?? Number.NaN
    await expect(left(icon)).toBeLessThan(left(slot(canvasElement, 'input-group-control')))
    await expect(left(words)).toBeGreaterThan(left(slot(canvasElement, 'input-group-control')))
  },
})

/** A question that people write and send in one place. `block-end` puts the buttons in a row below the text, and `icon-sm` fits that row. */
export const Question = meta.story({
  name: 'Buttons below the text',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field>
        <FieldLabel>Your question</FieldLabel>
        <InputGroup>
          <InputGroupTextarea name="question" className="max-h-60" />
          <InputGroupAddon align="block-end">
            <InputGroupButton size="icon-sm" aria-label="Dictate">
              <MicIcon />
            </InputGroupButton>
            <InputGroupButton type="submit" variant="primary" size="icon-sm" aria-label="Send" className="ml-auto rounded-full">
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const send = canvas.getByRole('button', { name: 'Send' })
    await expect(send).toHaveAttribute('type', 'submit')
    await expect(canvas.getByRole('button', { name: 'Dictate' })).toHaveAttribute('type', 'button')
    await expect(send.getBoundingClientRect().height).toBe(32)
    await expect(send.getBoundingClientRect().top).toBeGreaterThan(canvas.getByRole('textbox', { name: 'Your question' }).getBoundingClientRect().top)
  },
})

/** Says above the text what it is for or who reads it. `block-start` puts it in a row of its own. */
export const RowAbove = meta.story({
  name: 'Row above the text',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <InputGroup>
        <InputGroupTextarea aria-label="Reply to the reporter" />
        <InputGroupAddon align="block-start">
          <InputGroupText>To the reporter</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByRole('textbox', { name: 'Reply to the reporter' })
    await expect(canvas.getByText('To the reporter').getBoundingClientRect().bottom).toBeLessThanOrEqual(text.getBoundingClientRect().top)
  },
})

/** A small step that belongs to the text, on the same line. `xs` is the default size of a button with words. */
export const ButtonXs = meta.story({
  name: 'Button on the line (xs)',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field>
        <FieldLabel>Mail server</FieldLabel>
        <InputGroup>
          <InputGroupInput name="server" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="xs">Test</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Test' })).toHaveAttribute('data-size', 'xs')
    // The button does not make the field higher than others.
    await expect(slot(canvasElement, 'input-group')?.getBoundingClientRect().height).toBe(36)
  },
})

/** The main action of the field, in words, in the row below the text. `sm` is easier to hit than `xs`. */
export const ButtonSm = meta.story({
  name: 'Button in a row (sm)',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field>
        <FieldLabel>Note for the reporter</FieldLabel>
        <InputGroup>
          <InputGroupTextarea name="note" />
          <InputGroupAddon align="block-end">
            <InputGroupButton type="submit" size="sm" variant="secondary" className="ml-auto">
              Send note
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Send note' })).toHaveAttribute('data-size', 'sm')
  },
})

/** A well-known icon on the line of the text, such as "Copy". It needs an `aria-label`. */
export const IconXs = meta.story({
  name: 'Icon button on the line (icon-xs)',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field>
        <FieldLabel>Reporting address</FieldLabel>
        <InputGroup>
          <InputGroupInput readOnly defaultValue="report@example.com" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label="Copy address">
              <CopyIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { width, height } = canvas.getByRole('button', { name: 'Copy address' }).getBoundingClientRect()
    await expect([width, height]).toEqual([24, 24])
    await expect(slot(canvasElement, 'input-group')?.getBoundingClientRect().height).toBe(36)
  },
})

/** After a check found a mistake. The ring goes around everything that belongs to the field. */
export const Invalid = meta.story({
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field invalid>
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
        <FieldDescription>The part before the dot.</FieldDescription>
        <FieldError>Enter the part before the dot.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toHaveAccessibleDescription(/Check this: Enter the part before the dot/)
    await expect(getComputedStyle(slot(canvasElement, 'input-group') as Element).boxShadow).toBe('rgb(198, 40, 40) 0px 0px 0px 2px inset')
    await expect(getComputedStyle(domain).boxShadow).not.toContain('198')
  },
})

/** When people cannot change the text. What stands beside it stays readable; disable buttons in the group too. */
export const Disabled = meta.story({
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <Field disabled>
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
        <FieldDescription>Only an administrator can change this.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toBeDisabled()
    // Only the control dims.
    await expect(getComputedStyle(domain).opacity).toBe('0.5')
    await expect(getComputedStyle(slot(canvasElement, 'input-group') as Element).opacity).toBe('1')
  },
})

/** The same field in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    const group = slot(canvasElement, 'input-group')
    await userEvent.tab()
    await expectMeasures(group, {
      fill: '#15142E',
      shadow: 'rgb(43, 37, 75) 0px 0px 0px 2px, rgb(194, 146, 255) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px',
    })
  },
})

/** Focus, clicks beside the text, and what sends the form. */
export const Form = meta.story({
  name: 'In a form',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Fields />,
  play: async ({ canvas, canvasElement }) => {
    sent.mockClear()
    const group = slot(canvasElement, 'input-group')
    const domain = canvas.getByRole('textbox', { name: 'Company domain' })
    await expect(domain).toHaveAccessibleDescription('The part before the dot.')
    await expectMeasures(group, { radius: '12px', fill: '#FFFFFF' })
    // As high as a plain Input.
    await expect(group?.getBoundingClientRect().height).toBe(36)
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

/** On Midnight the invalid ring and the focus ring show together. */
export const InvalidOnMidnight = Invalid.extend({
  name: 'Invalid on Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    const { boxShadow } = getComputedStyle(slot(canvasElement, 'input-group') as Element)
    await expect(boxShadow).toContain('0px 0px 0px 2px inset')
    await expect(boxShadow).toContain('rgb(43, 37, 75) 0px 0px 0px 2px')
  },
})
