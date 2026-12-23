import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from 'minerva-ui-lib/components/pagination'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const page = (n: number) => `/reports?page=${n}`

function Reports() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={page(1)} />
        </PaginationItem>
        {[1, 2, 3].map((n) => (
          <PaginationItem key={n}>
            <PaginationLink href={page(n)} isActive={n === 2}>
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href={page(3)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

async function check(canvasElement: HTMLElement): Promise<void> {
  const nav = within(within(canvasElement).getByRole('navigation', { name: 'Pagination' }))
  // Real links, not buttons, in the order people read them.
  const links = nav.getAllByRole('link')
  await expect(nav.queryByRole('button')).toBeNull()
  await expect(links).toHaveLength(5)
  await expect(links[0]).toHaveAccessibleName('Go to previous page')
  await expect(links[4]).toHaveAccessibleName('Go to next page')
  await expect(nav.getByRole('link', { current: 'page' })).toHaveTextContent('2')
  await expect(nav.getByText('More pages')).toBeInTheDocument()
  for (const link of links) {
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link.getBoundingClientRect().width).toBeGreaterThanOrEqual(36)
  }
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Reports />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Reports />,
  play: async ({ canvasElement }) => check(canvasElement),
})
