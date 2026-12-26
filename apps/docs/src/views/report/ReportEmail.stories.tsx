import { expect, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, PageFrame, viewParameters } from '../frame.tsx'
import { ReportEmail } from './ReportEmail.tsx'

const meta = preview.meta({ title: 'Views/Report/Report an email', parameters: { grounds: ['light', 'dark'], ...viewParameters } })

const View = () => (
  <PageFrame current="/report" width="narrow">
    <ReportEmail />
  </PageFrame>
)

export const Wide = meta.story({ name: 'At 1280px', globals: atWidth.wide, render: () => <View />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: atWidth.narrow, render: () => <View />, play: () => expectView(320) })

export const Reported = meta.story({
  name: 'After reporting',
  globals: atWidth.wide,
  render: () => <View />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Report email' }))
    const thanks = within(canvasElement).getByText(/^Thanks for reporting this/)
    await expect(thanks).toBeVisible()
    await expect(thanks.parentElement).toHaveFocus()
    await expectView(1280)
  },
})
