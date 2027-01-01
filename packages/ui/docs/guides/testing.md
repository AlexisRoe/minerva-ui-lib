---
type: Guide
title: Testing
description: How do I test my app?
---

# Testing

```ts
// vitest.config.ts
import { defineMinervaTestConfig } from 'minerva-ui-lib/vitest'

export default defineMinervaTestConfig()
```

The app needs `vitest`, `@vitest/browser-playwright` and `playwright` as development dependencies.

| Project | Files in `src/` and `tests/` | Runs in |
| --- | --- | --- |
| `unit` | `*.test.ts` | Node |
| `browser` | `*.test.tsx` | Chromium, through Playwright |

`getByText('Enter a name.')` finds only an element with exactly this text. A `FieldError` starts with "Check this:", so look for a part of it: `getByText(/Enter a name/)`. Some components have a `status` of their own, such as the copy button of `UntrustedUrl`, so find yours by its words.

In both, a test fails when

- something calls `console.error`,
- a translation is missing,
- code sends a request that the test did not mock, with `fetch` or `XMLHttpRequest`. The request is never sent. Images, styles, WebSocket, EventSource and `sendBeacon` are not watched.

When a test expects one of these, replace the function first, and restore it afterwards:

```ts
vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([]))
vi.spyOn(console, 'error').mockImplementation(() => undefined)
```

`overrides` is merged last. The browser project runs without your Content-Security-Policy, so also open the built app with `vite preview`, which has it.
