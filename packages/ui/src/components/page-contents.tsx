import { type ComponentProps, type ReactElement, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useIntersectionObserver } from '../hooks/use-intersection-observer.ts'
import { cn } from '../lib/cn.ts'
import { scrollerOf } from '../lib/scroller.ts'
import { Badge } from './badge.tsx'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible.tsx'
import { Link } from './link.tsx'
import { Text } from './text.tsx'

/*
 * shadcn has no contents of a page. The part in view is the last one whose start has passed a line in
 * the upper part of the window. The area above the line is endless, so a jump over several parts at
 * once still changes each of them. Without the observer the links stay plain links.
 */

/** Everything above a line at a quarter of the height. */
const ABOVE_THE_LINE = '1000000px 0px -75% 0px'
/** Scroll events of one jump follow each other faster than this, in milliseconds. */
const SAME_JUMP = 200

/** One part of the page. */
export interface PageContentsPart {
  /** The `id` of the element where the part starts, usually its `<section>`. Without spaces. */
  id: string
  /** The words of its heading. Your own words, never text from an email. */
  title: string
  /** One word about the part, such as "Changed". */
  badge?: string | undefined
}

/** Every prop of `<nav>`, except `children`, and these. */
export type PageContentsProps = Omit<ComponentProps<'nav'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** The parts, in the order of the page. Without any, nothing is shown. */
  parts: readonly PageContentsPart[]
}

/** Tells whether the start of one part has passed the line. */
function Watch({ id, root, onChange }: { id: string; root: HTMLElement | Document; onChange: (id: string, passed: boolean) => void }): null {
  const [ref, entry] = useIntersectionObserver({ threshold: 0, root, rootMargin: ABOVE_THE_LINE })
  const passed = entry?.isIntersecting
  useEffect(() => {
    ref(document.getElementById(id))
    return () => ref(null)
  }, [id, ref])
  useEffect(() => {
    if (passed !== undefined) onChange(id, passed)
  }, [id, passed, onChange])
  return null
}

/** The part somebody chose, until they scroll on. A short one at the end cannot reach the line. */
function useChosen(): [chosen: string | null, choose: (id: string) => void] {
  const [chosen, setChosen] = useState<{ id: string } | null>(null)
  useEffect(() => {
    if (!chosen) return
    let last = performance.now()
    const onScroll = (): void => {
      const now = performance.now()
      if (now - last > SAME_JUMP) setChosen(null)
      last = now
    }
    // Captured, because the scrolling of a box does not bubble.
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => document.removeEventListener('scroll', onScroll, { capture: true })
  }, [chosen])
  return [chosen?.id ?? null, (id) => setChosen({ id })]
}

function Links({
  parts,
  current,
  onChoose,
}: {
  parts: readonly PageContentsPart[]
  current: string | undefined
  onChoose: (id: string) => void
}): ReactElement {
  return (
    <ul className="flex list-none flex-col border-t border-border">
      {parts.map(({ id, title, badge }) => (
        <li key={id} className="border-b border-border">
          <Link
            href={`#${encodeURIComponent(id)}`}
            // In a frame, `<base target>` would send it to the page around.
            target="_self"
            aria-current={id === current ? 'location' : undefined}
            onClick={() => onChoose(id)}
            className={cn(
              'flex min-h-11 items-center justify-between gap-2 px-3 py-2 font-body text-label no-underline',
              id === current ? 'bg-primary font-bold text-primary-foreground' : 'hover:bg-accent',
            )}
          >
            <span className="min-w-0 wrap-break-word">{title}</span>
            {badge !== undefined && (
              <Badge variant="outline" className={id === current ? 'text-primary-foreground ring-primary-foreground' : undefined}>
                {badge}
              </Badge>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/**
 * Links to the parts of a long page, and marks the one in view. In a narrow window it is closed, and
 * opens on a press.
 * @renders `<nav>`
 */
export function PageContents({ parts, className, ...rest }: PageContentsProps): ReactElement | null {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'nav'>
  const { t } = useTranslation('ui')
  const [root, setRoot] = useState<HTMLElement | Document | null>(null)
  const [passed, setPassed] = useState<Readonly<Record<string, boolean>>>({})
  const [chosen, choose] = useChosen()
  const onChange = useCallback((id: string, now: boolean) => setPassed((all) => ({ ...all, [id]: now })), [])

  const ids = parts.map(({ id }) => id).join('\n')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const first = ids
      .split('\n')
      .map((id) => document.getElementById(id))
      .find((element) => element !== null)
    const scroller = first && scrollerOf(first)
    // The document and not the window, whose place in a frame would be that of the page around.
    setRoot(scroller === document.documentElement ? document : (scroller ?? null))
  }, [ids])

  if (parts.length === 0) return null
  // Before the first part starts, it is the one to read next.
  const seen = parts.filter(({ id }) => id in passed)
  const current = chosen ?? (seen.findLast(({ id }) => passed[id]) ?? seen[0])?.id
  const label = t('pageContents.label')
  const links = <Links parts={parts} current={current} onChoose={choose} />
  return (
    <nav data-slot="page-contents" aria-label={label} className={cn('min-w-0 print:hidden', className)} {...props}>
      {root && parts.map(({ id }) => <Watch key={id} id={id} root={root} onChange={onChange} />)}
      <div className="flex flex-col gap-3 max-lg:hidden">
        <Text size="name">{label}</Text>
        {links}
      </div>
      <Collapsible className="lg:hidden">
        <CollapsibleTrigger>{label}</CollapsibleTrigger>
        <CollapsibleContent>{links}</CollapsibleContent>
      </Collapsible>
    </nav>
  )
}
