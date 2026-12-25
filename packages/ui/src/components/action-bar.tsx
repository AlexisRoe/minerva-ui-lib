import { useRender } from '@base-ui/react/use-render'
import { type ComponentProps, createContext, type ReactElement, type RefObject, use, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no such bar. The names follow its Alert and Card, and `finalFocus` is the name Base UI
 * uses for a dialog. It is one element that stays in the page: closed, it is an empty box that holds
 * the live region, because screen readers miss a region that appears together with its text.
 *
 * What the bar covers can only be measured, so it sets the scroll padding of the box it scrolls in
 * (ADR 0049).
 */

/** Room between the bar and what is scrolled into view above it, for the focus ring. */
const GAP = 8
/** Behaviour defaults: how long a message must stay the same before it is read, and when it was read for sure. */
const READ_AFTER = 1000
const EMPTY_AFTER = 5000

const AnnounceContext = createContext<(message: string) => void>(() => undefined)

/** Reads a message once it has settled, so nobody hears one for every key press. */
function useAnnouncement(): { spoken: string; announce: (message: string) => void } {
  const [spoken, setSpoken] = useState('')
  const wanted = useRef('')
  const said = useRef('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const announce = useCallback((message: string): void => {
    if (message === wanted.current) return
    wanted.current = message
    clearTimeout(timer.current)
    if (message === '') {
      said.current = ''
      setSpoken('')
      return
    }
    timer.current = setTimeout(() => {
      if (message !== said.current) setSpoken(message)
      said.current = message
      // Otherwise people who read line by line would meet the message twice.
      timer.current = setTimeout(() => setSpoken(''), EMPTY_AFTER)
    }, READ_AFTER)
  }, [])
  return { spoken, announce }
}

/** The box whose edge a sticky element keeps to. */
function scrollerOf(element: HTMLElement): HTMLElement {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (!['visible', 'clip'].includes(getComputedStyle(parent).overflowY)) return parent
  }
  return document.documentElement
}

const pixels = (length: string): number => Number.parseFloat(length) || 0

/** How much a `BottomNav` in the same box takes away at the bottom. */
function heightOfBottomNav(scroller: HTMLElement): number {
  const nav = scroller.querySelector<HTMLElement>('[data-slot="bottom-nav"]')
  if (!nav || nav.offsetHeight === 0) return 0
  const { position, bottom } = getComputedStyle(nav)
  return position === 'sticky' || position === 'fixed' ? nav.offsetHeight + pixels(bottom) : 0
}

/** Keeps the bar above `BottomNav`, and what has the focus above the bar. */
function useRoomAbove(root: RefObject<HTMLElement | null>, open: boolean): void {
  useLayoutEffect(() => {
    const bar = root.current
    const content = bar?.parentElement
    if (!open || !bar || !content) return
    const scroller = scrollerOf(bar)
    const before = scroller.style.scrollPaddingBottom
    let height = 0
    let pressed = false
    let frame = 0

    /** Scrolls only if the bar covers what has the focus or, after Tab, if the top edge cuts its row. */
    const reveal = (tabbed = false): void => {
      const focused = document.activeElement
      if (!focused || bar.contains(focused) || !content.contains(focused)) return
      // The whole row, because its words say what the checkbox is for.
      const row = focused.closest('tr, [role="row"]') ?? focused
      const { top, bottom } = row.getBoundingClientRect()
      const over = bar.getBoundingClientRect()
      const edge = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top
      const covered = bottom > over.top && top < over.bottom
      const cut = tabbed && top < edge && bottom > edge
      if (!(covered || cut)) return
      row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      // For a row higher than the room above the bar.
      focused.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    const measure = (): void => {
      bar.style.setProperty('--action-bar-below', `${heightOfBottomNav(scroller)}px`)
      height = bar.offsetHeight
      const { position, bottom } = getComputedStyle(bar)
      const inside = scroller === document.documentElement ? 0 : pixels(getComputedStyle(scroller).paddingBottom)
      scroller.style.scrollPaddingBottom = position === 'sticky' ? `${Math.ceil(height + pixels(bottom) + inside + GAP)}px` : before
      reveal()
    }

    const onFocus = (): void => {
      cancelAnimationFrame(frame)
      // After the browser has scrolled by itself. Never between press and release: the click would miss.
      frame = requestAnimationFrame(() => !pressed && reveal(true))
    }
    const onClick = (): void => reveal()
    const onPress = (): void => {
      pressed = true
    }
    const onRelease = (): void => {
      pressed = false
    }

    bar.style.minHeight = ''
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    const nav = scroller.querySelector('[data-slot="bottom-nav"]')
    if (nav) observer.observe(nav)
    window.addEventListener('resize', measure)
    content.addEventListener('focusin', onFocus)
    document.addEventListener('mousedown', onPress, true)
    document.addEventListener('mouseup', onRelease, true)
    document.addEventListener('click', onClick)
    return () => {
      // At the end of a page a shorter page would jump, so the place stays.
      bar.style.minHeight = `${height}px`
      scroller.style.scrollPaddingBottom = before
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', measure)
      content.removeEventListener('focusin', onFocus)
      document.removeEventListener('mousedown', onPress, true)
      document.removeEventListener('mouseup', onRelease, true)
      document.removeEventListener('click', onClick)
    }
  }, [root, open])
}

/** Moves the focus to its target when the bar goes away with the button that had it. */
function useFocusAfter(root: RefObject<HTMLElement | null>, open: boolean, finalFocus: RefObject<HTMLElement | null>): void {
  const target = useRef(finalFocus)
  useLayoutEffect(() => {
    target.current = finalFocus
  })
  useLayoutEffect(() => {
    const bar = root.current
    if (!open || !bar) return
    // Remembered, because a button that is disabled while it saves has lost the focus before.
    let last = bar.contains(document.activeElement)
    const onFocus = (event: FocusEvent): void => {
      last = event.target instanceof Node && bar.contains(event.target)
    }
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('focusin', onFocus)
      if (!last) return
      // Once the page has changed. An app that has moved the focus itself wins.
      queueMicrotask(() => {
        const now = document.activeElement
        const element = target.current.current
        if (!element || (now && now !== document.body && !bar.contains(now))) return
        element.focus()
        if (document.activeElement === element) return
        // A heading takes focus from a script only. Tab still skips it.
        element.tabIndex = -1
        element.focus()
      })
    }
  }, [root, open])
}

/** Every prop of `<section>`, and these. */
export type ActionBarProps = ComponentProps<'section'> & {
  /** Names the bar for screen readers, such as "Selected emails" or "Unsaved changes". */
  'aria-label': string
  /**
   * Whether there is something to decide. Keep the bar in the page and change this, so that its
   * message is read and nothing jumps.
   */
  open: boolean
  /**
   * What gets the focus when the bar closes after one of its actions, such as the title of the page.
   * It stays where it is if people were somewhere else.
   */
  finalFocus: RefObject<HTMLElement | null>
}

/**
 * Says what is waiting for a decision, and offers the actions. It stays at the bottom of the window
 * while its content scrolls. Make it the last thing beside that content.
 * @renders `<section>`
 */
export function ActionBar({ open, finalFocus, className, children, ref, 'aria-label': label, ...props }: ActionBarProps): ReactElement {
  const root = useRef<HTMLElement>(null)
  const { spoken, announce } = useAnnouncement()
  useRoomAbove(root, open)
  useFocusAfter(root, open, finalFocus)
  const element = useRender({
    defaultTagName: 'section',
    ref: ref ? [root, ref] : root,
    props: {
      'data-slot': 'action-bar',
      'data-open': open ? '' : undefined,
      'aria-label': open ? label : undefined,
      // Safari gives a pressed button no focus. This way it stays in the bar.
      tabIndex: open ? -1 : undefined,
      ...props,
      className: open
        ? cn(
            '@container sticky z-10 bg-card [--behind:var(--card)] p-4 text-card-foreground shadow-raised ring-2 ring-border ring-inset sm:px-5',
            // Above the line that some phones draw at the bottom of the screen, and above BottomNav.
            'bottom-[max(calc(var(--action-bar-below,0px)+--spacing(3)),env(safe-area-inset-bottom))] sm:bottom-[max(calc(var(--action-bar-below,0px)+--spacing(4)),env(safe-area-inset-bottom))]',
            // Zoomed in a lot, the bar would leave no room for the content.
            'max-sm:[@media(max-height:30rem)]:relative max-sm:[@media(max-height:30rem)]:bottom-auto',
            'print:static print:break-inside-avoid print:shadow-none',
            className,
          )
        : 'relative print:hidden',
      children: (
        <>
          {open && (
            <AnnounceContext value={announce}>
              <div className="grid grid-cols-1 items-center @lg:grid-cols-[minmax(12rem,1fr)_auto] @lg:gap-x-6">{children}</div>
            </AnnounceContext>
          )}
          <span role="status" data-slot="action-bar-status" className="sr-only">
            {spoken}
          </span>
        </>
      ),
    },
  })
  return element as ReactElement
}

/** Every prop of `<p>`. */
export type ActionBarMessageProps = ComponentProps<'p'>

/**
 * What the actions work on, such as "2 of 5 selected". Screen readers hear it when it has changed,
 * after a short pause.
 * @renders `<p>`
 */
export function ActionBarMessage({ className, ref, ...props }: ActionBarMessageProps): ReactElement {
  const announce = use(AnnounceContext)
  const words = useRef<HTMLParagraphElement>(null)
  useEffect(() => announce(words.current?.textContent ?? ''))
  useEffect(() => () => announce(''), [announce])
  return useRender({
    defaultTagName: 'p',
    ref: ref ? [words, ref] : words,
    props: { 'data-slot': 'action-bar-message', ...props, className: cn('col-start-1 min-w-0 wrap-break-word font-body text-body font-bold', className) },
  }) as ReactElement
}

/** Every prop of `<div>`. */
export type ActionBarDescriptionProps = ComponentProps<'div'>

/**
 * One more sentence, such as "You can undo this for 30 days.", or a link.
 * @renders `<div>`
 */
export function ActionBarDescription({ className, ...props }: ActionBarDescriptionProps): ReactElement {
  return (
    <div data-slot="action-bar-description" className={cn('col-start-1 mt-1 min-w-0 wrap-break-word font-body text-label font-normal', className)} {...props} />
  )
}

/** Every prop of `<div>`. */
export type ActionBarActionsProps = ComponentProps<'div'>

/**
 * One primary `Button`, then the alternatives. They stand under the message where there is little room.
 * @renders `<div>`
 */
export function ActionBarActions({ className, ...props }: ActionBarActionsProps): ReactElement {
  return (
    <div
      data-slot="action-bar-actions"
      className={cn('mt-3 flex flex-wrap gap-2.5 @lg:col-start-2 @lg:row-span-2 @lg:row-start-1 @lg:mt-0 @lg:justify-end print:hidden', className)}
      {...props}
    />
  )
}
