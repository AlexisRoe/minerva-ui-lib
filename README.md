# Minerva UI

[![CI](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/ci.yml/badge.svg)](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/ci.yml)
[![Security](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/security.yml/badge.svg)](https://github.com/AlexisRoe/minerva-ui-lib/actions/workflows/security.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

**The shared React library for every Minerva frontend:** components, design tokens, fonts, secure headers and tool configuration in one package, `minerva-ui-lib`.

Minerva helps companies deal with suspicious emails. Its interfaces show content that attackers wrote, to people who are not security specialists. So this library puts two things first: hostile content is always shown safely, and the interface is plain: black on white, strong type, and colour only for a state such as "Suspicious".

**See every component live: [minerva-ui.mnrv.cc](https://minerva-ui.mnrv.cc)**

> **Status:** on [npm](https://www.npmjs.com/package/minerva-ui-lib), and not at `1.0.0` yet. Until then, a new minor version may need changes in your app. The [release notes](docs/releases/README.md) say which.

## Screenshots

Example screens from [Storybook](https://minerva-ui.mnrv.cc). All people, addresses and figures are invented.

| Decide about several emails at once | See how reporting develops |
| --- | --- |
| ![List of five reported emails, two of them selected. A bar below offers to move them to quarantine, to release them or to clear the selection](docs/screenshots/queue.png) | ![Page named Insights with three large figures, and two line charts whose headlines say what they show](docs/screenshots/insights.png) |

| Learn in small steps | Read a guide, in the dark mode |
| --- | --- |
| ![First of three steps of a lesson. A real and a copied sender address are taken apart to show which part is the domain](docs/screenshots/lesson-step.png) | ![White text on black: a guide on reading a sender address, with links to its parts on the left](docs/screenshots/guide-dark.png) |

| Connect another service | On a phone |
| --- | --- |
| ![Settings for Microsoft 365. A yellow notice says that one permission waits for approval, and a list explains what each permission is for](docs/screenshots/integration.png) | <img src="docs/screenshots/result-phone.png" alt="A result on a narrow screen: a headline in heavy capitals, a short explanation and a table for comparison" width="240"> |

## Features

- **Components for whole applications.** Forms, dialogs, navigation, tables, charts and messages, close to [shadcn/ui](https://ui.shadcn.com) in names and behaviour, plus parts made for Minerva.
- **Safe display of hostile content.** `UntrustedText`, `UntrustedUrl` and `UntrustedEmailAddress` show text from an email as text, and make hidden characters visible. `SafeLink` refuses dangerous links.
- **Works under a strict Content-Security-Policy,** the browser's rules for which code may run. No `unsafe-inline` and no `unsafe-eval`. Every change is tested in Chromium, Firefox and WebKit.
- **Light and dark.** Every component works in both modes.
- **One clear look.** Square, ruled, black and white, with heavy headlines, inspired by Dell's website of 1996. The [design guidelines](docs/design/DESIGN.md#build-a-screen-in-this-look) say how to build a screen in it.
- **Accessible by default.** Keyboard use, focus, names and contrast (WCAG 2.2 AA) are tested for every component.
- **A base for your app.** Routing, translations, loading data and keeping state, each set up with safe defaults.
- **Shared configuration** for Vite, Vitest, TypeScript, Biome and security headers.
- **Small.** One import path for each component, so an app loads only what it uses.

## Use it in an app

You need Node.js 26, and pnpm 12 or newer. npm works too: [With npm](packages/ui/docs/guides/installing.md#with-npm). In an empty folder:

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

[`apps/consumer`](apps/consumer) is a complete small app with providers, routes and translations.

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

`pnpm install` says that skills for coding agents, from `minerva-ui-lib` and `tsdown`, await approval. That is expected; leave them unapproved ([ADR 0016](docs/adr/0016-no-dependency-agent-skills.md)).

Before you push, run `pnpm verify`. It runs the same checks as the CI workflow on GitHub. The other commands are in the [command list](docs/guides/commands.md), and the way from a task to a merged pull request is in [Tasks and pull requests](docs/guides/tasks-and-pull-requests.md).

**To try a change in an app before its release**, build the package as one file:

```bash
pnpm build
pnpm --dir packages/ui pack --out minerva-ui-lib.tgz
```

Then run `pnpm add <path to this repository>/packages/ui/minerva-ui-lib.tgz` in the app.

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
