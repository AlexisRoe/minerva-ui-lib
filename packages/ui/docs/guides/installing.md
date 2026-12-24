# Installing

You need Node.js 26 and pnpm 12 or newer.

> The package is not on npm yet. Until the first release, build it from the repository and install the file.

## 1. Add the packages

```bash
pnpm add --save-exact minerva-ui-lib react react-dom react-router i18next react-i18next @tanstack/react-query zustand
pnpm add --save-exact --save-dev vite @vitejs/plugin-react tailwindcss @tailwindcss/vite
```

**Always write the full name.** `minerva-ui`, without `-lib`, is someone else's package. `minerva-ui-lib` has no install scripts. If it ever asks to run one, stop and report it.

## 2. Set up Vite

```ts
// vite.config.ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig()
```

This adds React, Tailwind and the security headers. If your app calls an API on another address, allow it: `defineMinervaConfig({ connectSrc: ['https://api.example.com'] })`.

## 3. Load the styles

```css
/* src/app.css */
@import 'minerva-ui-lib/styles.css';
```

Fonts and colours come with it. Set the ground in `index.html`:

```html
<html lang="en" data-ground="paper">
```

## 4. Put the providers around your app

```tsx
// src/main.tsx
import { MinervaProviders } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { createI18n } from 'minerva-ui-lib/i18n'
import { createRoot } from 'react-dom/client'
import './app.css'

const i18n = createI18n({ languages: ['en'], fallback: 'en' })

createRoot(document.getElementById('root')!).render(
  <MinervaProviders i18n={i18n}>
    <Button>Report email</Button>
  </MinervaProviders>,
)
```

Run `pnpm vite` and open the address it prints. You see a dark button on a light grey page.

## If something is wrong

| You see | Reason |
| --- | --- |
| A button without colours or shape | `app.css` is not imported, or lacks the `@import` |
| `Refused to connect` in the console | The address is missing in `connectSrc` |
| The build stops and names a `VITE_` variable | Its name looks like a secret. Everything with this prefix ends up in the browser, so keep it on the server |
| A text such as `overlay.close` | `MinervaProviders` got no `i18n` |

Next: the guides on routing, texts, server state, stores and testing, in `docs/guides/` of the package.
