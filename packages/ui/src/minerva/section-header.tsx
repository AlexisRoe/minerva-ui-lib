import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { Heading } from '../components/heading.tsx'
import { Text } from '../components/text.tsx'
import { cn } from '../lib/cn.ts'
import { EyebrowPill } from './eyebrow-pill.tsx'

/* The opening of a band: DESIGN.md, Website layout, "Section". The grid of cards below it belongs to the app. */

/** Where the lines stand: in the middle of the band, or at its start. */
export type SectionHeaderAlign = 'center' | 'start'

const aligns: Record<SectionHeaderAlign, string> = {
  center: 'items-center text-center',
  start: 'items-start text-start',
}

/** Every prop of `<div>` except `title`, and these. */
export type SectionHeaderProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** The headline: what the section says, in a few words. */
  title: ReactNode
  /** The id of the headline. Give the `Section` the same one as `aria-labelledby`, so screen readers can name it. */
  titleId?: string | undefined
  /**
   * The place of the headline in the outline of the page. `3` is for a part of a section, and smaller.
   * @default 2
   */
  level?: 2 | 3 | undefined
  /** One or two words above the headline that name the section, such as "Report". Shown as an `EyebrowPill`. */
  eyebrow?: ReactNode
  /**
   * `center` for a band of a website. `start` where the content below starts at the left edge too, such as a list.
   * @default 'center'
   */
  align?: SectionHeaderAlign | undefined
  /** One supporting sentence below the headline. */
  children?: ReactNode
}

/**
 * Opens a section of a website: a name, a headline and one sentence. Put it first in a `Section`.
 * @renders `<div>` with a heading
 */
export function SectionHeader({ title, titleId, level = 2, eyebrow, align = 'center', className, children, ...props }: SectionHeaderProps): ReactElement {
  return (
    <div data-slot="section-header" data-align={align} className={cn('flex flex-col gap-4', aligns[align], className)} {...props}>
      {eyebrow ? <EyebrowPill>{eyebrow}</EyebrowPill> : null}
      <Heading level={level} size={level === 2 ? 'h2' : 'h3'} id={titleId} stepDown>
        {title}
      </Heading>
      {children ? <Text className="max-w-xl text-muted-foreground">{children}</Text> : null}
    </div>
  )
}
