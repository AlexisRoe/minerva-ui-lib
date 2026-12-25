import { Field, FieldDescription, FieldError, FieldItem, FieldLabel } from 'minerva-ui-lib/components/field'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/RadioGroup',
  component: RadioGroup,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** One choice from a few options that people see at once. Each option has its own label in a `FieldItem`. */
export const OnPaper = meta.story({
  name: 'One below the other',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="summary">
        <span id="summary" className="font-body text-label font-normal">
          Send a summary
        </span>
        <RadioGroup aria-labelledby="summary" defaultValue="week">
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="day" />
              Every day
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="week" />
              Every week
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="never" />
              Never
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldDescription>It covers your team only.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('radiogroup', { name: 'Send a summary' })).toHaveAccessibleDescription('It covers your team only.')
    const radio = (name: string) => canvas.getByRole('radio', { name })
    await userEvent.tab()
    await expect(radio('Every week')).toHaveFocus()
    await expect(getComputedStyle(radio('Every week')).outlineWidth).toBe('2px')
    await expect(getComputedStyle(radio('Every week')).backgroundColor).toBe('rgb(36, 36, 36)')
    await userEvent.keyboard('{ArrowDown}')
    await expect(radio('Never')).toHaveFocus()
    await expect(radio('Never')).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{ArrowDown}')
    await expect(radio('Every day')).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(canvas.getByText('Every week'))
    await expect(radio('Every week')).toHaveAttribute('aria-checked', 'true')
    await expect(radio('Every day')).toHaveAttribute('aria-checked', 'false')
    // The target is larger than the dot (spec 6.1, rule 5).
    await expect(Number.parseFloat(getComputedStyle(radio('Never'), '::after').height)).toBeGreaterThanOrEqual(24)
  },
})

/** For two or three options of one word each, where there is little room below. */
export const Row = meta.story({
  name: 'In a row',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field name="language">
        <span id="language" className="font-body text-label font-normal">
          Language of the feedback
        </span>
        <RadioGroup aria-labelledby="language" defaultValue="en" className="flex gap-6">
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="en" />
              English
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="de" />
              German
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement).getAllByRole('radio')
    await expect(first?.getBoundingClientRect().top).toBe(second?.getBoundingClientRect().top)
  },
})

/** When the choice matters, nothing is selected at first. This is what people see if they send the form without an answer. */
export const Invalid = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field invalid name="summary">
        <span id="summary-invalid" className="font-body text-label font-normal">
          Send a summary
        </span>
        <RadioGroup aria-labelledby="summary-invalid">
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="day" />
              Every day
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="week" />
              Every week
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="never" />
              Never
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldDescription>It covers your team only.</FieldDescription>
        <FieldError>Choose how often.</FieldError>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radiogroup', { name: 'Send a summary' })).toHaveAccessibleDescription(/Check this: Choose how often/)
    // The ring is on each option, not around the group.
    await expect(getComputedStyle(within(canvasElement).getByRole('radiogroup')).boxShadow).not.toContain('rgb(198, 40, 40)')
    await expect(getComputedStyle(within(canvasElement).getByRole('radio', { name: 'Never' })).boxShadow).toContain('rgb(198, 40, 40)')
  },
})

/** When someone else decides. The words and the reason stay readable. */
export const Disabled = meta.story({
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <Field disabled name="summary">
        <span id="summary-disabled" className="font-body text-label font-normal">
          Send a summary
        </span>
        <RadioGroup aria-labelledby="summary-disabled" defaultValue="day">
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="day" />
              Every day
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="week" />
              Every week
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel className="flex items-center gap-2">
              <RadioGroupItem value="never" />
              Never
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldDescription>Set by your organisation.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText('Never'))
    await expect(canvas.getByRole('radio', { name: 'Every day' })).toHaveAttribute('aria-checked', 'true')
    await expect(getComputedStyle(canvas.getByText('Never')).opacity).toBe('1')
  },
})

/** The same field in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(within(canvasElement).getByRole('radio', { name: 'Every week' })).backgroundColor).toBe('rgb(255, 255, 255)')
  },
})
