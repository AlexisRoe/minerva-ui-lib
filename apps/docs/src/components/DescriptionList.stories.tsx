import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/DescriptionList',
  component: DescriptionList,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const longAddress = `${'parcel-service-'.repeat(5)}team@example.com`

const top = (element: HTMLElement) => Math.round(element.getBoundingClientRect().top)

/** Name and value in one line, and a long address stays inside the list. */
async function sideBySide(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getAllByRole('term')).toHaveLength(3)
  await expect(canvas.getAllByRole('definition')).toHaveLength(4)
  await expect(top(canvas.getByText('Monday, 9:41'))).toBe(top(canvas.getByText('Received')))
  const list = canvasElement.querySelector('dl') as HTMLElement
  await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
}

/** The details of one email. A name can have several values, and a long address stays inside the list. */
export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => (
    <div className="w-[32rem] rounded-xl bg-card px-6 py-3.5 shadow-card">
      <DescriptionList>
        <DescriptionItem>
          <DescriptionTerm>Sender</DescriptionTerm>
          <DescriptionDetails>
            <UntrustedText text={longAddress} />
          </DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Received</DescriptionTerm>
          <DescriptionDetails>Monday, 9:41</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Reported by</DescriptionTerm>
          <DescriptionDetails>Sales</DescriptionDetails>
          <DescriptionDetails>Accounting</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
  play: async ({ canvasElement }) => sideBySide(canvasElement),
})

/** In a drawer or a side panel. Each value stands below its name, and you write no other code. */
export const Narrow = meta.story({
  name: 'Narrow',
  render: () => (
    <div className="w-64 rounded-xl bg-card px-6 py-3.5 shadow-card">
      <DescriptionList>
        <DescriptionItem>
          <DescriptionTerm>Sender</DescriptionTerm>
          <DescriptionDetails>
            <UntrustedText text={longAddress} />
          </DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Received</DescriptionTerm>
          <DescriptionDetails>Monday, 9:41</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Reported by</DescriptionTerm>
          <DescriptionDetails>Sales</DescriptionDetails>
          <DescriptionDetails>Accounting</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(top(canvas.getByText('Monday, 9:41'))).toBeGreaterThan(top(canvas.getByText('Received')))
    const list = canvasElement.querySelector('dl') as HTMLElement
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
  },
})

/** The same details in a Midnight view, where people examine the email. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => sideBySide(canvasElement),
})
