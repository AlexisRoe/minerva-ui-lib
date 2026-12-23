import { MinervaProviders } from 'minerva-ui-lib/app'
import { createRouter, type PageHandle } from 'minerva-ui-lib/router'
import { type ReactElement, useEffect, useState } from 'react'
import { data, Link, Outlet, type RouteObject, useSearchParams } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render, testI18n } from './render.tsx'

function Broken(): ReactElement {
  throw new Error('secret detail')
}

/** Its heading appears only after the data. */
function Slow(): ReactElement {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 200)
    return () => clearTimeout(timer)
  }, [])
  return <main>{ready ? <h1>Slow page</h1> : <p>Loading reports</p>}</main>
}

function Reports(): ReactElement {
  const [, setParams] = useSearchParams()
  return (
    <main style={{ height: 3000 }}>
      <h1>Reports</h1>
      <button type="button" onClick={() => setParams({ sender: 'x' })}>
        Filter
      </button>
    </main>
  )
}

const routes: RouteObject[] = [
  {
    element: (
      <>
        <nav>
          <Link to="/">Start</Link>
          <Link to="/reports">All reports</Link>
          <Link to="/reports/7">Report 7</Link>
          <Link to="/slow">Slow</Link>
          <Link to="/broken">Broken</Link>
          <Link to="/gone">Gone</Link>
          <Link to="/nowhere">Nowhere</Link>
          <button type="button">Elsewhere</button>
        </nav>
        <Outlet />
      </>
    ),
    children: [
      {
        path: '/',
        element: (
          <main>
            <h1>Welcome</h1>
          </main>
        ),
      },
      { path: '/reports', element: <Reports />, handle: { title: 'Reports' } satisfies PageHandle },
      {
        path: '/reports/:id',
        loader: () => ({ count: 3 }),
        element: (
          <main>
            <h1>One report</h1>
          </main>
        ),
        handle: { title: ({ params, loaderData }) => `Report ${params.id} (${(loaderData as { count: number }).count})` } satisfies PageHandle,
      },
      { path: '/slow', element: <Slow /> },
      { path: '/broken', element: <Broken /> },
      {
        path: '/gone',
        loader: () => {
          throw data('secret detail', { status: 404 })
        },
      },
    ],
  },
]

const start = window.location.href

function open(path: string, onError = vi.fn()): typeof onError {
  window.history.replaceState(null, '', path)
  const router = createRouter(routes, { appName: 'Minerva' })
  render(
    <MinervaProviders i18n={testI18n()} toast={false}>
      <RouterProvider router={router} onError={onError} />
    </MinervaProviders>,
  )
  return onError
}

const heading = (name: string) => page.getByRole('heading', { level: 1, name })
const follow = (name: string) => page.getByRole('link', { name, exact: true }).click()

beforeEach(() => window.scrollTo(0, 0))
afterEach(() => window.history.replaceState(null, '', start))

describe('createRouter', () => {
  it('sets the document title from the deepest route that has one', async () => {
    open('/')
    await expect.element(heading('Welcome')).toBeVisible()
    await expect.poll(() => document.title).toBe('Minerva')
    await follow('All reports')
    await expect.poll(() => document.title).toBe('Reports · Minerva')
    await follow('Report 7')
    await expect.poll(() => document.title).toBe('Report 7 (3) · Minerva')
  })

  it('moves focus to the heading of a new page, and leaves it alone on the first', async () => {
    open('/')
    await expect.element(heading('Welcome')).toBeVisible()
    await expect.element(heading('Welcome')).not.toHaveFocus()
    await follow('All reports')
    await expect.element(heading('Reports')).toHaveFocus()
  })

  it('keeps focus where it is when only the query changes', async () => {
    open('/reports')
    await page.getByRole('button', { name: 'Filter' }).click()
    await expect.poll(() => window.location.search).toBe('?sender=x')
    await expect.element(page.getByRole('button', { name: 'Filter' })).toHaveFocus()
  })

  it('focuses a heading that appears late, unless the person has moved on', async () => {
    open('/')
    await follow('Slow')
    await expect.element(heading('Slow page')).toHaveFocus()
    await follow('Start')
    await expect.element(heading('Welcome')).toHaveFocus()
    await follow('Slow')
    await expect.element(page.getByText('Loading reports')).toBeVisible()
    await userEvent.click(page.getByRole('button', { name: 'Elsewhere' }))
    await expect.element(heading('Slow page')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('restores the scroll position on the way back', async () => {
    open('/reports')
    await expect.element(heading('Reports')).toBeVisible()
    window.scrollTo(0, 500)
    await expect.poll(() => window.scrollY).toBe(500)
    page
      .getByRole('link', { name: 'Start' })
      .element()
      .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await expect.element(heading('Welcome')).toBeVisible()
    window.history.back()
    await expect.element(heading('Reports')).toBeInTheDocument()
    await expect.poll(() => window.scrollY).toBe(500)
  })

  it('shows the not-found page for an unknown address, with a way home', async () => {
    open('/nowhere')
    await expect.element(heading('This page does not exist')).toBeVisible()
    await expect.poll(() => document.title).toBe('This page does not exist · Minerva')
    await page.getByRole('link', { name: 'Go to the start page' }).click()
    await expect.element(heading('Welcome')).toHaveFocus()
  })

  it('shows the not-found page when a loader answers 404', async () => {
    open('/')
    await follow('Gone')
    await expect.element(heading('This page does not exist')).toHaveFocus()
    expect(document.body.textContent).not.toContain('secret detail')
  })

  it('shows the error page without details, and reports the error', async () => {
    const onError = open('/')
    await follow('Broken')
    await expect.element(heading('This page could not be shown')).toHaveFocus()
    await expect.poll(() => document.title).toBe('This page could not be shown · Minerva')
    await expect.element(page.getByRole('button', { name: 'Reload page' })).toBeVisible()
    expect(document.body.textContent).not.toContain('secret detail')
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ message: 'secret detail' }), expect.anything())
  })
})
