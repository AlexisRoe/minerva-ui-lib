import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import * as icons from 'minerva-ui-lib/icons'
import { MailIcon, PaperclipIcon, SearchIcon } from 'minerva-ui-lib/icons'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Page } from './parts.tsx'

const meta = preview.meta({ title: 'Foundations/Icons', parameters: { grounds: ['paper', 'night'] } })

const all = Object.entries(icons)

/** To find the icon you need. Type a part of its name. */
export const Searchable = meta.story({
  name: 'All icons',
  render: function AllIcons() {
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
  },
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

/** Where the icon stands alone and means something, such as in a narrow column of a table. */
export const Labelled = meta.story({
  name: 'With a label',
  parameters: { layout: 'centered' },
  render: () => <PaperclipIcon label="Has an attachment" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Has an attachment' })).toBeVisible()
  },
})

/** Beside words that say the same. Leave out `label`, so screen readers don't say it twice. */
export const BesideWords = meta.story({
  name: 'Beside words',
  parameters: { layout: 'centered' },
  render: () => (
    <p className="flex items-center gap-2 text-label text-foreground">
      <PaperclipIcon />2 attachments
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getByText('2 attachments')).toBeVisible()
  },
})

/** 16 pixels in buttons, menus and lines of text. 20 pixels where the icon has more room, such as in a tile. */
export const Sizes = meta.story({
  name: 'Two sizes',
  parameters: { layout: 'centered' },
  render: () => (
    <div className="flex items-center gap-6 text-foreground">
      <SearchIcon />
      <MailIcon size={20} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('svg')].map((icon) => icon.getBoundingClientRect().width)
    await expect(widths).toEqual([16, 20])
  },
})
