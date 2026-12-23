import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from 'minerva-ui-lib/components/avatar'
import { expect, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Avatar',
  component: Avatar,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#898989" d="M0 0h8v8H0z"/><path fill="#fff" d="M2 5h4v3H2zM3 2h2v2H3z"/></svg>'
const picture = `data:image/svg+xml,${encodeURIComponent(svg)}`

const sizes = ['sm', 'default', 'lg'] as const

function People() {
  return (
    <div className="flex flex-col gap-6 font-body text-label text-foreground">
      <div className="flex items-center gap-2.5">
        {sizes.map((size) => (
          <Avatar key={size} size={size}>
            <AvatarImage src={picture} alt="Ada Moreno" />
            <AvatarFallback>AM</AvatarFallback>
          </Avatar>
        ))}
        {sizes.map((size) => (
          <Avatar key={size} size={size}>
            <AvatarFallback>JK</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <div className="flex items-center gap-2.5">
        <AvatarGroup>
          {['AM', 'JK', 'LS'].map((name) => (
            <Avatar key={name}>
              <AvatarFallback>{name}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
        <span>6 people</span>
      </div>
    </div>
  )
}

/** The picture replaces the initials once it has loaded. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await waitFor(() => expect(canvas.getAllByRole('img', { name: 'Ada Moreno' })).toHaveLength(3))
  await waitFor(() => expect(canvas.getAllByText('AM')).toHaveLength(1))
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <People />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <People />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** A picture that cannot be loaded leaves the initials in place. */
export const Broken = meta.story({
  name: 'Picture that fails to load',
  render: () => (
    <Avatar size="lg">
      <AvatarImage src="data:image/png,broken" alt="Ada Moreno" />
      <AvatarFallback>AM</AvatarFallback>
    </Avatar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() => expect(canvas.getByText('AM')).toBeVisible())
    await new Promise((done) => setTimeout(done, 200))
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getByText('AM')).toBeVisible()
  },
})
