# minerva-ui-lib

The shared React library for every Minerva frontend: components, design tokens, fonts, secure headers and tool configuration.

**Documentation with live examples: [minerva-ui.mnrv.cc](https://minerva-ui.mnrv.cc)**

- Components close to [shadcn/ui](https://ui.shadcn.com), on [Base UI](https://base-ui.com) and Tailwind CSS 4
- Safe display of hostile content, such as the subject or links of a reported email
- Runs under a strict Content-Security-Policy, without `unsafe-inline` or `unsafe-eval`
- Tested for keyboard use, screen reader names and WCAG 2.2 AA contrast

## Install

Needs Node.js 26 and pnpm 12 or newer.

```bash
pnpm add --save-exact minerva-ui-lib
```

**Always write the full name.** `minerva-ui`, without `-lib`, is someone else's package. This package has no install scripts. If it ever asks to run one, stop and [report it](https://github.com/AlexisRoe/minerva-ui-lib/security/advisories/new).

Your app declares the packages under `peerDependencies` itself, such as `react` and `react-router`.

## Use

```ts
// vite.config.ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig()
```

```css
/* src/app.css */
@import 'minerva-ui-lib/styles.css';
```

```tsx
import { Button } from 'minerva-ui-lib/components/button'

<Button onClick={report}>Report email</Button>
```

There is no import from `minerva-ui-lib` alone. Every part has its own path:

| Path | Holds |
| --- | --- |
| `/components/<name>` | Base components: `button`, `dialog`, `table` |
| `/minerva/<name>` | Parts made for Minerva: `site-nav`, `stat-card` |
| `/security` | `UntrustedText`, `UntrustedUrl`, `UntrustedEmailAddress`, `SafeLink`, `safeRedirectPath` |
| `/app`, `/i18n`, `/router`, `/query`, `/store` | The app foundation |
| `/icons`, `/brand` | Icons and the logo |
| `/styles.css`, `/variables.css`, `/fonts.css` | Styles |
| `/vite`, `/vitest`, `/headers`, `/biome`, `/tsconfig/app.json`, `/tsconfig/node.json` | Configuration |

The same documentation is installed with the package, for people and for coding agents: `node_modules/minerva-ui-lib/docs/`.

## Links

[Source and issues](https://github.com/AlexisRoe/minerva-ui-lib) · [Report a vulnerability](https://github.com/AlexisRoe/minerva-ui-lib/security/policy) · MIT licence
