# Minerva UI

[![CI](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/ci.yml)
[![Security](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/security.yml/badge.svg)](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/security.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

**The shared React library for every Minerva frontend:** components, design tokens, fonts, secure headers and tool configuration in one package, `minerva-ui-lib`.

Minerva helps companies deal with suspicious emails. Its interfaces show content that attackers wrote, to people who are not security specialists. So this library puts two things first: hostile content is always shown safely, and the interface is bold and plain: black on white, strong type, and colour only where something has a state.

**See every component live: [minerva-ui.mnrv.cc](https://minerva-ui.mnrv.cc)**

> **Status:** on [npm](https://www.npmjs.com/package/minerva-ui-lib), and not at `1.0.0` yet. Until then, a new minor version may need changes in your app. The [release notes](docs/releases/README.md) say which.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Use it in an app](#use-it-in-an-app)
- [Work on the library](#work-on-the-library)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Documentation](#documentation)
- [Security](#security)
- [Licence](#licence)

## Screenshots

All names, addresses and figures are invented.

| Application in the light mode | Inspecting an email in the dark mode |
| --- | --- |
| ![Week calendar with a sidebar on the left and an assistant panel on the right, black on white](docs/screenshots/application.png) | ![Dark screen with a quoted email on the left, and findings with two buttons on the right](docs/screenshots/inspect-email.png) |

| Website | Colour only for states |
| --- | --- |
| ![Page with a very large black headline at the left and a card with a hard shadow](docs/screenshots/signals.png) | ![Table of reported emails with square, coloured state badges](docs/screenshots/report-log.png) |

| Product page | Phone |
| --- | --- |
| ![Product page with a navigation bar and a headline in capitals at the left](docs/screenshots/website.png) | <img src="docs/screenshots/phone.png" alt="The week calendar at 320 pixels, showing one day" width="240"> |

## Features

- **Components for whole applications.** Forms, overlays, navigation, tables and feedback, close to [shadcn/ui](https://ui.shadcn.com) in names and behaviour, plus parts made for Minerva.
- **Safe display of hostile content.** `UntrustedText`, `UntrustedUrl` and `UntrustedEmailAddress` show text from an email as text, and make hidden characters visible. `SafeLink` refuses dangerous links.
- **Works under a strict Content-Security-Policy.** No `unsafe-inline` and no `unsafe-eval`. CI proves it in Chromium, Firefox and WebKit.
- **Light and dark.** Every component works in both modes and follows by itself.
- **One clear look.** Square, ruled, black and white, with heavy headlines. The [design guidelines](docs/design/DESIGN.md#build-a-screen-in-this-look) say how to build a screen in it.
- **Accessible by default.** Keyboard use, focus, names and contrast (WCAG 2.2 AA) are tested for every component.
- **App foundation.** Providers, routing, translations, server state and stores, each from one factory with safe defaults.
- **Shared configuration** for Vite, Vitest, TypeScript, Biome and security headers.
- **Small.** One import path for each component, so an app loads only what it uses.

## Use it in an app

You need Node.js 26, and pnpm 12 or newer. npm works too: [With npm](packages/ui/docs/guides/installing.md#with-npm).

```bash
pnpm init
pnpm add --save-exact minerva-ui-lib
pnpm exec minerva-ui-lib init
pnpm clean --lockfile
pnpm install
pnpm dev
```

`init` writes a small app that runs: settings, an example page with a test, and icons. It keeps files that exist. [Installing](packages/ui/docs/guides/installing.md) explains each step, and what to do in an app you already have.

> **Always write the full name.** `minerva-ui`, without `-lib`, is someone else's package.

```tsx
import { Button } from 'minerva-ui-lib/components/button'

<Button onClick={report}>Report email</Button>
```

[`apps/consumer`](apps/consumer) is a complete small app with providers, routes and translations. **To try a change before its release**, build a tarball and install that:

```bash
pnpm build
pnpm --dir packages/ui pack --out minerva-ui-lib.tgz
```

## Work on the library

You need git, [Node.js 26](.node-version) and pnpm 12.

```bash
git clone https://github.com/AlexisRoe/minerva-ui-lib.git
cd minerva-ui-lib
pnpm install
pnpm check                                          # tells you what is missing, and how to get it
pnpm exec playwright install chromium firefox webkit  # browsers for the tests, once
pnpm dev                                            # Storybook at http://localhost:6099
```

`pnpm install` says that a skill from `tsdown` awaits approval. That is expected; leave it unapproved ([ADR 0016](docs/adr/0016-no-dependency-agent-skills.md)).

Before you push, run `pnpm verify`. It runs everything that CI runs. The other commands are in the [command list](docs/guides/commands.md), and the way from a task to a merged pull request is in [Tasks and pull requests](docs/guides/tasks-and-pull-requests.md).

## Architecture

One published package, two private apps that prove it works, and one source for the design tokens.

```mermaid
flowchart LR
  tokens["Design tokens<br/>tokens.ts"] -->|pnpm generate| css["Generated CSS"]
  subgraph ui ["packages/ui, published as minerva-ui-lib"]
    css --> components["Components"]
    security["Security module"] --> components
    foundation["App foundation"]
    config["Vite, Vitest, headers"]
    markdown["Markdown docs"]
  end
  components --> docs["apps/docs<br/>Storybook"]
  markdown --> docs
  ui -->|packed tarball| consumer["apps/consumer<br/>test app under the full CSP"]
  docs -->|Cloudflare| site["minerva-ui.mnrv.cc"]
  ui -->|release| npm["npm"]
```

| Folder | Holds |
| --- | --- |
| [`packages/ui`](packages/ui) | The library: source, generated CSS, fonts, presets and the docs that ship with it |
| [`apps/docs`](apps/docs) | Storybook: workshop, documentation site and test bench |
| [`apps/consumer`](apps/consumer) | A small app that installs the packed library, as a real one would |
| [`scripts`](scripts) | Generators and checks |
| [`docs`](docs) | Guides, decisions, design, security and the specification |

More in [Architecture](docs/architecture.md).

## Technologies

| For | Used |
| --- | --- |
| Interface | [React 19](https://react.dev), [Base UI](https://base-ui.com), [shadcn/ui](https://ui.shadcn.com) as the starting point, [Lucide](https://lucide.dev) icons |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), the fonts of the device, and Roboto Mono delivered with the package |
| App foundation | [React Router](https://reactrouter.com), [TanStack Query](https://tanstack.com/query), [Zustand](https://zustand.docs.pmnd.rs), [i18next](https://www.i18next.com) |
| Build | [TypeScript 7](https://www.typescriptlang.org), [tsdown](https://tsdown.dev), [Vite](https://vite.dev), [pnpm](https://pnpm.io) |
| Quality | [Vitest](https://vitest.dev), [Playwright](https://playwright.dev), [axe](https://github.com/dequelabs/axe-core), [Biome](https://biomejs.dev), CodeQL, zizmor, [gitleaks](https://github.com/gitleaks/gitleaks) |
| Documentation | [Storybook](https://storybook.js.org) |

## Documentation

| You want to | Read |
| --- | --- |
| Look up a component | [Storybook](https://minerva-ui.mnrv.cc), or [`packages/ui/docs`](packages/ui/docs) offline |
| Design a screen | [Design guidelines](docs/design/DESIGN.md) |
| Change the library | [`AGENTS.md`](AGENTS.md), for people too, and the [guides](docs/guides) |
| Understand how it is built | [Architecture](docs/architecture.md) and the [specification](docs/specs/INITIAL.md) |
| Know why something was decided | [Decision records](docs/adr) |
| See what changed | [Releases](docs/releases) |
| Keep it running | [Maintenance](docs/maintenance.md) |
| Hear how it started | [Start with a name](docs/HOW-TO-STARTERGUIDE.md) |

## Security

Found a vulnerability? Please report it privately, as [SECURITY.md](SECURITY.md) describes. The [threat model](docs/security/threat-model.md) lists what the library protects against, and what it does not.

## Licence

[MIT](LICENSE). Fonts, icons and other material from third parties are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
