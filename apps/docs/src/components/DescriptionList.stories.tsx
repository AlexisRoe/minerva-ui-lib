import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/DescriptionList',
  component: DescriptionList,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const longAddress = `${'parcel-service-'.repeat(5)}team@example.com`

function Email({ width }: { width: string }) {
  return (
    <div className={`${width} rounded-xl bg-card px-6 py-3.5 shadow-card`}>
      <DescriptionList>
        <DescriptionItem>
          <DescriptionTerm>Sender</DescriptionTerm>
          <DescriptionDetails>{longAddress}</DescriptionDetails>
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
  )
}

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

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Email width="w-[32rem]" />,
  play: async ({ canvasElement }) => sideBySide(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Email width="w-[32rem]" />,
  play: async ({ canvasElement }) => sideBySide(canvasElement),
})

/** In a narrow place the value stands below its name. */
export const Narrow = meta.story({
  name: 'Narrow',
  render: () => <Email width="w-64" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(top(canvas.getByText('Monday, 9:41'))).toBeGreaterThan(top(canvas.getByText('Received')))
    const list = canvasElement.querySelector('dl') as HTMLElement
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
  },
})
