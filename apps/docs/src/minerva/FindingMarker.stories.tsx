import { Text } from 'minerva-ui-lib/components/text'
import { FindingMarker } from 'minerva-ui-lib/minerva/finding-marker'
import { UntrustedEmailAddress } from 'minerva-ui-lib/security'
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/FindingMarker', component: FindingMarker, parameters: { layout: 'padded', grounds: ['light', 'dark'] } })

const onPress = fn()

/** Beside the value a finding is about. Pressing it opens the finding. */
export const Buttons = meta.story({
  name: 'Opens the finding, light',
  globals: { ground: 'light' },
  render: () => (
    <div className="flex flex-wrap items-center gap-3 font-body text-body">
      <UntrustedEmailAddress address="parcel@collect.example.net" />
      <span className="flex gap-2 pointer-coarse:gap-5">
        <FindingMarker number={2} state="suspicious" summary="Replies go to another domain" onClick={onPress} />
        <FindingMarker number={3} state="warning" summary="Nobody in your company has written to this address before" onClick={onPress} />
        <FindingMarker number={6} state="passed" summary="The address exists" onClick={onPress} />
      </span>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    onPress.mockClear()
    await expect(canvas.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Finding 2: Replies go to another domain',
      'Finding 3: Nobody in your company has written to this address before',
      'Finding 6: The address exists',
    ])
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: /^Finding 2/ })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(canvas.getByRole('button', { name: /^Finding 6/ }))
    await expect(onPress).toHaveBeenCalledTimes(2)
    await expectMeasures(slot(canvasElement, 'finding-marker'), { fill: '#6B21C8', ink: '#FFFFFF', radius: '0px' })
  },
})

/** Beside words that say the same. It is decoration: screen readers and the Tab key pass it by. */
export const Decoration = meta.story({
  name: 'Beside words',
  render: () => (
    <div className="flex flex-col gap-3">
      <Text className="flex items-baseline gap-3">
        <FindingMarker number={2} state="suspicious" /> Suspicious: replies go to another domain.
      </Text>
      <Text className="flex items-baseline gap-3">
        <FindingMarker number={3} state="warning" /> Warning: nobody has written to this address before.
      </Text>
      <Text className="flex items-baseline gap-3">
        <FindingMarker number={128} state="passed" /> Check passed: the signature is valid.
      </Text>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(slot(canvasElement, 'finding-marker')).toHaveAttribute('aria-hidden', 'true')
  },
})

/** The same buttons on the dark ground. */
export const Dark = Buttons.extend({
  name: 'Opens the finding, dark',
  globals: { ground: 'dark' },
  play: async ({ canvas }) => expect(canvas.getAllByRole('button')).toHaveLength(3),
})
