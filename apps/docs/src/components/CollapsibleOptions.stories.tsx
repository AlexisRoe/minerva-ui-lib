/* For the owner's choice in the design review. The one chosen becomes the look of Collapsible, and this file goes. */
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Text } from 'minerva-ui-lib/components/text'
import { ChevronDownIcon, ChevronRightIcon, MinusIcon, PlusIcon } from 'minerva-ui-lib/icons'
import type { ReactElement, ReactNode } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Review/Collapsible, five options', parameters: { grounds: ['paper', 'night'] } })

const title = 'Technical details'
const text = "The sender's server is not on the list of allowed servers."
const base =
  'group/c flex min-h-9 cursor-pointer items-center gap-2 font-body text-label pointer-coarse:min-h-11 in-data-[ground=night]:focus-visible:shadow-focus-ring-night'
const turn = 'transition-[rotate] duration-200'

/** A. Text with a chevron at the left that turns. The quietest. */
const A = ({ open }: { open: boolean }): ReactElement => (
  <Collapsible defaultOpen={open}>
    <CollapsibleTrigger className={`${base} rounded-md font-medium hover:underline hover:underline-offset-4`}>
      <ChevronRightIcon className={`${turn} group-data-panel-open/c:rotate-90`} />
      {title}
    </CollapsibleTrigger>
    <CollapsibleContent className="pl-7 font-body text-label font-light">{text}</CollapsibleContent>
  </Collapsible>
)

/** B. A row between two lines, the chevron at the right, as in Accordion. */
const B = ({ open }: { open: boolean }): ReactElement => (
  <Collapsible defaultOpen={open} className="border-y border-border">
    <CollapsibleTrigger className={`${base} w-full justify-between rounded-md py-3 font-medium`}>
      {title}
      <ChevronDownIcon className={`${turn} group-data-panel-open/c:rotate-180`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="pb-3 font-body text-label font-light">{text}</CollapsibleContent>
  </Collapsible>
)

/** C. A card that holds the row and what it opens. The clearest. */
const C = ({ open }: { open: boolean }): ReactElement => (
  <Collapsible defaultOpen={open} className="rounded-lg bg-card text-card-foreground ring-1 ring-border">
    <CollapsibleTrigger className={`${base} w-full justify-between rounded-lg px-4 py-3 font-medium hover:bg-muted`}>
      {title}
      <ChevronDownIcon className={`${turn} group-data-panel-open/c:rotate-180`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="px-4 pt-1 pb-4 font-body text-label font-light">{text}</CollapsibleContent>
  </Collapsible>
)

/** D. A grey bar, and the content below it with a line at its side. */
const D = ({ open }: { open: boolean }): ReactElement => (
  <Collapsible defaultOpen={open}>
    <CollapsibleTrigger className={`${base} w-full justify-between rounded-lg bg-(--secondary-on-card) px-3 font-medium`}>
      {title}
      <ChevronDownIcon className={`${turn} group-data-panel-open/c:rotate-180`} />
    </CollapsibleTrigger>
    <CollapsibleContent className="mt-2 ml-3 border-l border-border pl-3 font-body text-label font-light">{text}</CollapsibleContent>
  </Collapsible>
)

/** E. A plus that becomes a minus. */
const E = ({ open }: { open: boolean }): ReactElement => (
  <Collapsible defaultOpen={open}>
    <CollapsibleTrigger className={`${base} rounded-md font-medium`}>
      <span className="flex size-6 items-center justify-center rounded-md ring-1 ring-border">
        <PlusIcon className="group-data-panel-open/c:hidden" />
        <MinusIcon className="hidden group-data-panel-open/c:block" />
      </span>
      {title}
    </CollapsibleTrigger>
    <CollapsibleContent className="pl-8 font-body text-label font-light">{text}</CollapsibleContent>
  </Collapsible>
)

const options: readonly { name: string; note: string; show: (props: { open: boolean }) => ReactNode }[] = [
  { name: 'A. Chevron at the left', note: 'The quietest. For a detail inside a text or a card.', show: A },
  { name: 'B. Between two lines', note: 'Like Accordion. For a wide column.', show: B },
  { name: 'C. A card', note: 'The clearest: one box holds the title and what it opens.', show: C },
  { name: 'D. A grey bar', note: 'Looks like something to press. Takes more room.', show: D },
  { name: 'E. Plus and minus', note: 'Shows the state without a turning arrow.', show: E },
]

function Options(): ReactElement {
  return (
    <div className="mx-auto grid max-w-3xl gap-8 p-6 text-foreground">
      {options.map(({ name, note, show: Show }) => (
        <section key={name} aria-label={name} className="flex flex-col gap-3">
          <div>
            <h2 className="font-body text-lead font-semibold">{name}</h2>
            <Text size="label">{note}</Text>
          </div>
          <div className="grid items-start gap-6 sm:grid-cols-2">
            <Show open={false} />
            <Show open />
          </div>
        </section>
      ))}
    </div>
  )
}

async function check({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  for (const { name } of options) {
    const [closed] = within(within(canvasElement).getByRole('region', { name })).getAllByRole('button')
    if (!closed) throw new Error(name)
    await expect(closed).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(closed)
    await expect(closed).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(closed)
  }
  ;(document.activeElement as HTMLElement | null)?.blur()
}

export const OnPaper = meta.story({ name: 'On Paper', globals: { ground: 'paper' }, render: () => <Options />, play: check })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Options />, play: check })
