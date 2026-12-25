import { Alert, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from 'minerva-ui-lib/components/avatar'
import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { SidebarInset, SidebarProvider } from 'minerva-ui-lib/components/sidebar'
import { Table, TableBody, TableCell, TableRow } from 'minerva-ui-lib/components/table'
import { FeatureCard } from 'minerva-ui-lib/minerva/feature-card'
import { StatCard, StatCardContent, StatCardHeader } from 'minerva-ui-lib/minerva/stat-card'
import { expect, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
// Drawn: Storybook is public, so no photo of a real person.
import picture from './portrait.svg'

const meta = preview.meta({
  title: 'Components/Avatar',
  component: Avatar,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const sizes = ['sm', 'default', 'lg'] as const

/** Every size with a picture, initials and neither, and a group. */
function People() {
  return (
    <div className="flex flex-col gap-6 font-body text-label text-foreground">
      <div className="flex flex-wrap items-center gap-2.5">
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
        {sizes.map((size) => (
          <Avatar key={size} size={size}>
            <AvatarFallback />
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

/** A colleague beside their name. The name is there in words, so the picture is hidden from screen readers. */
export const WithName = meta.story({
  name: 'Beside a name',
  render: () => (
    <div className="flex items-center gap-2.5 font-body text-label font-normal">
      <Avatar>
        <AvatarImage src={picture} alt="" />
        <AvatarFallback aria-hidden="true">AM</AvatarFallback>
      </Avatar>
      <span>Ada Moreno</span>
    </div>
  ),
})

/** For someone without a picture. Where there is no room for the name, screen readers still get it. */
export const Initials = meta.story({
  name: 'Initials',
  render: () => (
    <Avatar>
      <AvatarFallback>
        <span aria-hidden="true">AM</span>
        <span className="sr-only">Ada Moreno</span>
      </AvatarFallback>
    </Avatar>
  ),
})

/** For an account without a picture and without initials, such as a shared mailbox. */
export const NoInitials = meta.story({
  name: 'Without initials',
  render: () => (
    <div className="flex items-center gap-2.5 font-body text-label font-normal">
      <Avatar>
        <AvatarFallback />
      </Avatar>
      <span>Reports mailbox</span>
    </div>
  ),
})

/** `sm` for dense lists, `default` for most places, and `lg` where the person is the subject. */
export const Sizes = meta.story({
  name: 'Sizes',
  render: () => (
    <div className="flex items-center gap-2.5">
      <Avatar size="sm">
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
    </div>
  ),
})

/** The people who belong to one thing. Say how many there are in words. */
export const SeveralPeople = meta.story({
  name: 'Group',
  render: () => (
    <div className="flex items-center gap-2.5 font-body text-label font-normal">
      <AvatarGroup aria-hidden="true">
        <Avatar>
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>JK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>LS</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
      <span>6 people</span>
    </div>
  ),
})

export const OnPaper = meta.story({
  name: 'On Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <People />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})

/** A picture that cannot be loaded leaves the initials in place. */
export const Broken = meta.story({
  name: 'Picture that fails to load',
  tags: ['test-only'],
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

const Group = () => (
  <AvatarGroup>
    <Avatar>
      <AvatarFallback>AM</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarFallback>JK</AvatarFallback>
    </Avatar>
  </AvatarGroup>
)

/** The first opaque fill behind an element. */
function fillBehind(element: Element): string {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const { backgroundColor } = getComputedStyle(parent)
    if (backgroundColor.startsWith('rgb(')) return backgroundColor
  }
  throw new Error('Nothing is painted behind it')
}

/** Each surface tells the group its colour, also inside another surface or ground. */
export const Surfaces = meta.story({
  name: 'On every surface',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Group />
      <Card>
        <CardContent>
          <Group />
        </CardContent>
      </Card>
      <FeatureCard>
        <Group />
        <section data-ground="night" className="rounded-lg bg-background p-4">
          <Group />
        </section>
      </FeatureCard>
      <StatCard>
        <StatCardHeader>
          <Group />
        </StatCardHeader>
        <StatCardContent>
          <Group />
        </StatCardContent>
      </StatCard>
      <Alert>
        <AlertTitle>
          <Group />
        </AlertTitle>
      </Alert>
      <Card>
        <Table aria-label="Teams">
          <TableBody>
            <TableRow data-selected>
              <TableCell>
                <Group />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
      <SidebarProvider>
        <SidebarInset>
          <Group />
        </SidebarInset>
      </SidebarProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll('[data-slot=avatar-group]')]
    await expect(groups).toHaveLength(9)
    for (const group of groups) {
      await expect(getComputedStyle(group.firstElementChild as Element).boxShadow).toContain(`${fillBehind(group)} 0px 0px 0px 2px`)
    }
  },
})
