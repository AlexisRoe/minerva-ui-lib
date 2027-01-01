---
type: Guide
title: Routing
description: Pages, titles, focus and error pages
---

# Routing

`createRouter` is React Router's data router with what every app needs: an error page, a not-found page, scroll restoration, focus and document titles. It needs the package `react-router`. An app with one page needs neither.

```tsx
import { createRouter, type PageHandle } from 'minerva-ui-lib/router'
import { RouterProvider } from 'react-router/dom'
import { Reports } from './reports.tsx'
import { Start } from './start.tsx'

const router = createRouter(
  [
    { path: '/', element: <Start /> },
    { path: '/reports', element: <Reports />, handle: { title: () => i18n.t('reports.title') } satisfies PageHandle },
  ],
  { appName: 'Minerva Inspect' },
)

<MinervaProviders i18n={i18n}>
  <RouterProvider router={router} onError={(error) => report(error)} />
</MinervaProviders>
```

Create the router once, outside React. Import everything else, such as `Link` and `useParams`, from `react-router`.

## Titles

Each route names its page in `handle.title`. The deepest one wins, and the tab shows "Reports · Minerva Inspect". A function gets `{ params, loaderData }`. Never put an email's subject into a title.

## Focus

After a navigation, focus moves to the page's `<h1>`, so screen readers announce the page. Give every page one `<h1>`, inside `<main>`.

- Focus stays where it is when only the query or the hash changes, for example with a filter.
- When the heading appears late, after its data, it gets focus then, unless the person has moved on. Better: show the heading at once and load below it.

## Errors

- The error page never shows details. `onError` on `RouterProvider` receives them.
- For a record that does not exist, throw a 404 from the loader: `throw data(null, { status: 404 })`. People see the not-found page.
- A route's own `ErrorBoundary`, or your own `*` route, comes first. Use them to keep the navigation on the page.

After sign-in, send people back with `safeRedirectPath` from `minerva-ui-lib/security`, never with the raw parameter.
