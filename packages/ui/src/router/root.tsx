import { CircleAlert, FileQuestionMark } from 'lucide-react'
import { type ReactElement, type RefObject, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, Link, Outlet, ScrollRestoration, useLocation, useMatches, useRouteError } from 'react-router'
import { Button, buttonVariants } from '../components/button.tsx'
import { Spinner } from '../components/spinner.tsx'
import { StatusPage } from '../lib/status-page.tsx'

/** What a title function gets: the route's parameters and what its loader returned. */
export interface PageMatch {
  /** The parts of the path, such as `id` in `/reports/:id`. */
  params: Readonly<Record<string, string | undefined>>
  /** What the route's `loader` returned. */
  loaderData: unknown
}

/** The `handle` of a route: `handle: { title: 'Reports' } satisfies PageHandle`. */
export interface PageHandle {
  /** The page's name in the browser tab. A function can translate it, or read the loader's data. */
  title?: string | ((match: PageMatch) => string) | undefined
}

/** Marks the library's own not-found route, whose title comes from the `ui` namespace. */
export const notFoundHandle: { notFound: true } = { notFound: true }

function fullTitle(page: string | undefined, appName: string): string {
  return page ? `${page} · ${appName}` : appName
}

function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title
  }, [title])
}

function focusHeading(heading: HTMLElement): void {
  // A heading takes focus from a script only. Tab still skips it.
  if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
  // ScrollRestoration decides the scroll position.
  heading.focus({ preventScroll: true })
}

const findHeading = (): HTMLElement | null => document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('h1')

/**
 * Moves focus to the heading of a new page, so screen readers announce it and Tab starts there. Not
 * on the first page, where the browser does this, and not when only the query or the hash changed.
 * A page that is still loading its data gets focus when its heading appears, unless the person
 * has moved on by then.
 */
function useFocusOnNavigation(): void {
  const { pathname, hash } = useLocation()
  const last = useRef(pathname)
  useEffect(() => {
    if (last.current === pathname) return
    last.current = pathname
    if (hash !== '') return
    const heading = findHeading()
    if (heading) {
      focusHeading(heading)
      return
    }
    const before = document.activeElement
    const observer = new MutationObserver(() => {
      const late = findHeading()
      const movedOn = document.activeElement !== before && document.activeElement !== document.body
      if (!(late || movedOn)) return
      observer.disconnect()
      if (late && !movedOn) focusHeading(late)
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, hash])
}

function usePageTitle(): string | undefined {
  const { t } = useTranslation('ui')
  const matches = useMatches()
  for (const { handle, params, loaderData } of matches.toReversed()) {
    if (handle === notFoundHandle) return t('notFoundPage.title')
    const title = (handle as PageHandle | undefined)?.title
    if (title !== undefined) return typeof title === 'function' ? title({ params, loaderData }) : title
  }
  return undefined
}

/** Around every page: title, focus and scroll position. */
export function RootLayout({
  appName,
}: {
  /** Ends every document title. */
  appName: string
}): ReactElement {
  useDocumentTitle(fullTitle(usePageTitle(), appName))
  useFocusOnNavigation()
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

/** Says that the page does not exist, with a way to the start page. */
export function NotFoundPage({
  headingRef,
}: {
  /** The heading, for moving focus to it. */
  headingRef?: RefObject<HTMLHeadingElement | null> | undefined
}): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <StatusPage icon={FileQuestionMark} title={t('notFoundPage.title')} description={t('notFoundPage.description')} headingRef={headingRef}>
      <Link to="/" className={buttonVariants()}>
        {t('notFoundPage.home')}
      </Link>
    </StatusPage>
  )
}

/** Shown for an error that no route below handles. A 404 from a loader is the not-found page. */
export function RootError({
  appName,
}: {
  /** Ends the document title. */
  appName: string
}): ReactElement {
  const { t } = useTranslation('ui')
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  const heading = useRef<HTMLHeadingElement>(null)
  useDocumentTitle(fullTitle(t(notFound ? 'notFoundPage.title' : 'errorPage.title'), appName))
  useEffect(() => {
    if (heading.current) focusHeading(heading.current)
  }, [])
  if (notFound) return <NotFoundPage headingRef={heading} />
  return (
    <StatusPage icon={CircleAlert} title={t('errorPage.title')} description={t('errorPage.description')} headingRef={heading}>
      <Button onClick={() => window.location.reload()}>{t('errorPage.reload')}</Button>
    </StatusPage>
  )
}

/** While the first page's code or data loads. */
export function RootLoading(): ReactElement {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner />
    </div>
  )
}
