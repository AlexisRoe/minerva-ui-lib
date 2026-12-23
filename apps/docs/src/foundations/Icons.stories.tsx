import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import * as icons from 'minerva-ui-lib/icons'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Page } from './parts.tsx'

const meta = preview.meta({ title: 'Foundations/Icons', parameters: { grounds: ['paper', 'night'] } })

const all = Object.entries(icons)

function Search() {
  const [query, setQuery] = useState('')
  const found = all.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <Page title="Icons" intro="Every icon, at 20 and 16px with a 1.5px stroke. Import one by its name from minerva-ui-lib/icons.">
      <SearchField aria-label="Search icons" value={query} onValueChange={setQuery} className="max-w-sm" />
      <p role="status" className="text-label">
        {found.length === 1 ? '1 icon' : `${found.length} icons`}
      </p>
      {found.length === 0 ? (
        <EmptyState>
          <EmptyStateHeader>
            <EmptyStateTitle>No icon has this name</EmptyStateTitle>
            <EmptyStateDescription>Try a shorter word.</EmptyStateDescription>
          </EmptyStateHeader>
        </EmptyState>
      ) : (
        <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {found.map(([name, Icon]) => (
            <li key={name} className="flex items-center gap-3 rounded-lg bg-card p-3 text-label text-card-foreground shadow-card">
              <Icon size={20} />
              <Icon />
              <span className="min-w-0 wrap-anywhere">{name}</span>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}

export const Searchable = meta.story({
  name: 'All icons',
  render: () => <Search />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(all.length)
    for (const svg of canvasElement.querySelectorAll('li svg')) {
      await expect(svg).toHaveAttribute('aria-hidden', 'true')
      // The stroke is 1.5px at both sizes: the drawing is 24 units wide.
      await expect((Number(svg.getAttribute('stroke-width')) * svg.getBoundingClientRect().width) / 24).toBeCloseTo(1.5)
    }
    await userEvent.type(canvas.getByRole('searchbox'), 'mail')
    await expect(canvas.getByRole('status')).toHaveTextContent('3 icons')
  },
})

export const Labelled = meta.story({
  name: 'With a label',
  parameters: { layout: 'centered' },
  render: () => <icons.PaperclipIcon label="Has an attachment" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Has an attachment' })).toBeVisible()
  },
})
