import { Logo } from 'minerva-ui-lib/brand'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onPaper, viewParameters } from './frame.tsx'
import { ReportEmail } from './ReportEmail.tsx'

const meta = preview.meta({ title: 'Views/Outlook task pane', parameters: { grounds: ['paper'], ...viewParameters } })

/** The same flow as "Report an email", without the navigation: the pane is 320px wide. */
const Pane = () => (
  <main className="flex flex-col gap-6 p-4">
    <Logo size={24} title="Minerva" />
    <ReportEmail />
  </main>
)

export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Pane />, play: () => expectView(320) })
export const Wide = meta.story({ name: 'At 1280px', globals: onPaper.wide, render: () => <Pane />, play: () => expectView(1280) })
export const Reported = meta.story({
  name: 'After reporting',
  globals: onPaper.narrow,
  render: () => <Pane />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Report email' }))
    await expect(within(canvasElement).getByText(/^Thanks for reporting this/)).toBeVisible()
    await expectView(320)
  },
})
