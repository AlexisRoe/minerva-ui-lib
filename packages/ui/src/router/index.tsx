import { createBrowserRouter, type RouteObject } from 'react-router'
import { NotFoundPage, notFoundHandle, RootError, RootLayout, RootLoading } from './root.tsx'

export type { PageHandle, PageMatch } from './root.tsx'

/** What the router needs to know about the app. */
export interface CreateRouterOptions {
  /** Ends every document title: "Reports · Minerva Inspect". */
  appName: string
  /** The path the app is served under, such as `/inspect`. */
  basename?: string | undefined
}

/** What `createRouter` returns. Pass it to `RouterProvider`. */
export type AppRouter = ReturnType<typeof createBrowserRouter>

/**
 * React Router's browser data router with what every Minerva app needs: a root
 * error page, a not-found page, scroll restoration, focus on the new page's heading, and document
 * titles from each route's `handle` (`PageHandle`).
 *
 * Create it once, outside React, and render it with `RouterProvider` from `react-router/dom`.
 * Errors are never shown; `RouterProvider`'s `onError` receives them. A route with its own
 * `ErrorBoundary`, or its own `*` path, comes before the library's pages.
 * @param routes - the app's routes, as React Router takes them
 * @param options - the app's name, and the path it is served under
 */
export function createRouter(routes: readonly RouteObject[], { appName, basename }: CreateRouterOptions): AppRouter {
  return createBrowserRouter(
    [
      {
        element: <RootLayout appName={appName} />,
        errorElement: <RootError appName={appName} />,
        hydrateFallbackElement: <RootLoading />,
        children: [...routes, { path: '*', element: <NotFoundPage />, handle: notFoundHandle }],
      },
    ],
    basename === undefined ? {} : { basename },
  )
}
