# Installing

You need Node.js 26 and pnpm 12 or newer.

> The package is not on npm yet. Until the first release, build it from the repository and install the file.

## A new app

In an empty folder:

```bash
pnpm init
pnpm add --save-exact minerva-ui-lib
pnpm exec minerva-ui-lib init
pnpm clean --lockfile
pnpm install
pnpm dev
```

Open the address it prints. You see "Report an email" on a light grey page, with a dark button.

- **Always write the full name.** `minerva-ui`, without `-lib`, is someone else's package. `minerva-ui-lib` has no install scripts. If it ever asks to run one, stop and report it.
- **`init` writes** the settings for Vite, Vitest, TypeScript, Biome and pnpm, an example page with a test, and the icons. It adds the packages your app needs, in the versions this release was tested with. It uses no network.
- **`pnpm clean --lockfile`** is needed once. `pnpm add` made the lockfile before `init` set the safety rules, such as "no package younger than three days".
- **For tests,** install the browser once: `pnpm exec playwright install chromium`.

| Option of `init` | What it does |
| --- | --- |
| `--dry-run` | Shows what it would do |
| `--profile outlook-addin` | For a task pane in Outlook: its security headers and icon sizes. You add Office.js and the add-in manifest yourself. Not tested inside Outlook yet |
| `--force` | Replaces files that exist. Without it, they stay |

`--force` never replaces instructions for agents, such as `AGENTS.md` or `CLAUDE.md`. If you have such a file, add this line: `For UI work, read node_modules/minerva-ui-lib/docs/agents.md first.`

## An app you already have

Run the same `add` and `init`, then `pnpm install`. `init` keeps your files and versions, and lists what it kept. Then run `pnpm exec minerva-ui-lib doctor`: it names what is missing. These are the parts that matter:

```ts
// vite.config.ts: React, Tailwind and the security headers
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig()
```

If your app calls an API on another address, allow it: `defineMinervaConfig({ connectSrc: ['https://api.example.com'] })`.

```css
/* src/app.css: colours and fonts */
@import 'minerva-ui-lib/styles.css';
```

```html
<!-- index.html: the ground, and the icons -->
<html lang="en" data-ground="paper">
  <head>
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
```

```tsx
// src/main.tsx: the providers around your app
import { MinervaProviders } from 'minerva-ui-lib/app'
import { createI18n } from 'minerva-ui-lib/i18n'
import { createRoot } from 'react-dom/client'
import { App } from './app.tsx'
import './app.css'

const i18n = createI18n({ languages: ['en'], fallback: 'en' })

createRoot(document.getElementById('root')!).render(
  <MinervaProviders i18n={i18n}>
    <App />
  </MinervaProviders>,
)
```

## Your own icon

A new app has the Minerva icons. To draw them from your own file, an SVG or a PNG of at least 1024px:

```bash
pnpm add -D --save-exact sharp
pnpm exec minerva-ui-lib icons --master logo.svg --name "Minerva Inspect" --force
```

`--small` takes a simpler drawing for 32px and below. An SVG in one colour turns white on dark browser tabs. Icons on home screens and in taskbars can't change, so give them a tile that shows on every background: `--tile '#242424'` paints the same SVG white on a dark square, as in the Minerva icons. Commit `icons.lock.json`, and run the same command with `--check` instead of `--force` in CI: it fails when the icons are out of date.

## If something is wrong

`pnpm exec minerva-ui-lib check` looks at your computer, and `pnpm exec minerva-ui-lib doctor` at your app. Both only read, and say how to fix what they find. `doctor` fails on a problem, so run it in CI too. It loads your `vite.config.ts`, as Vite does.

| You see | Reason |
| --- | --- |
| A button without colours or shape | `app.css` is not imported, or lacks the `@import` |
| `Refused to connect` in the console | The address is missing in `connectSrc` |
| `pnpm install` refuses the lockfile, because a package is too new | In a new app: `pnpm clean --lockfile`, then `pnpm install`. Otherwise wait, or go back to the version before |
| The build stops and names a `VITE_` variable | Its name looks like a secret. Everything with this prefix ends up in the browser, so keep it on the server |
| A text such as `overlay.close` | `MinervaProviders` got no `i18n` |

Next: the [overview of all pages](../index.md).
