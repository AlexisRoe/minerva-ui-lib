import { AlternativeAction, SuggestedAction } from 'minerva-ui-lib/night/suggested-action'
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/SuggestedAction',
  component: SuggestedAction,
  parameters: { layout: 'centered', grounds: ['night'] },
})

const suggested = fn()
const alternative = fn()

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="flex flex-wrap gap-2.5 rounded-xl bg-card p-6">
      <SuggestedAction onClick={suggested} alternative={<AlternativeAction onClick={alternative}>Mark as safe</AlternativeAction>}>
        Quarantine email
      </SuggestedAction>
    </div>
  ),
  play: async ({ canvas }) => {
    const first = canvas.getByRole('button', { name: 'Quarantine email' })
    const second = canvas.getByRole('button', { name: 'Mark as safe' })
    await expectMeasures(first, { padding: '12px 16px', radius: '12px', shadow: 'none', ink: '#FFFFFF' })
    await expect(getComputedStyle(first).backgroundImage).toBe('linear-gradient(rgb(99, 73, 234), rgb(135, 95, 224))')
    await expectMeasures(second, { padding: '12px 16px', radius: '12px', shadow: 'none', fill: 'rgba(255, 255, 255, 0.1)' })
    // The suggestion first, the alternative one Tab away.
    await userEvent.tab()
    await expect(first).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.tab()
    await expect(second).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(suggested).toHaveBeenCalledOnce()
    await expect(alternative).toHaveBeenCalledOnce()
  },
})
