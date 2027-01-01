---
type: Guide
title: Architecture
description: How the parts of this repository fit together, for people who change it.
---

# Architecture

How the parts of this repository fit together, for people who change it. The reasons are in the [decision records](adr/), the full requirements in the [specification](specs/INITIAL.md).

## The big picture

There is **one published package**, `minerva-ui-lib`. Two private apps use it: Storybook shows and tests every component, and the consumer app installs the packed package to prove that a real app can.

```mermaid
flowchart TB
  subgraph repo ["This repository"]
    ui["packages/ui<br/>the library"]
    docs["apps/docs<br/>Storybook"]
    consumer["apps/consumer<br/>test app"]
    scripts["scripts, tools<br/>generators and checks"]
  end
  scripts -->|generate CSS, logo, fonts, props tables| ui
  ui -->|source| docs
  ui -->|packed tarball| consumer
  docs -->|built by Cloudflare from main| site["minerva-ui.mnrv.cc"]
  ui -->|release| npm["npm"] --> apps["Minerva apps"]
```

`apps/consumer` is **not** in the pnpm workspace. It has its own lockfile, so it cannot reach the source by accident.

## Inside the package

Each part has its own import path, and there is no import from the root ([ADR 0001](adr/0001-one-package-with-subpath-exports.md)). This keeps Node code out of the browser, and an app loads only what it imports.

```mermaid
flowchart BT
  lib["lib<br/>tokens, cn, helpers<br/>(not exported)"]
  security["security<br/>untrusted content, safe links"]
  components["components<br/>base components"]
  minerva["minerva<br/>parts made for Minerva"]
  hooks["hooks<br/>small React helpers"]
  foundation["app, router, i18n, query, store<br/>app foundation"]
  node["vite, vitest, headers, cli<br/>run in Node"]
  lib --> security --> components --> minerva
  components --> foundation
  lib --> hooks
  hooks --> components
```

| Folder in `packages/ui` | Holds | Written by |
| --- | --- | --- |
| `src/` | Source, one file for each component | hand |
| `src/lib/tokens.ts` | **The only source of design values** | hand |
| `css/`, `src/lib/merge-names.ts`, `src/brand/artwork.ts` | CSS, token names, logo | `pnpm generate` |
| The props tables in `docs/components/*.md` | From the comments in `src/` | `pnpm generate` |
| The front matter of `docs/design/DESIGN.md` | The tokens as data for AI agents, in Google's DESIGN.md format | `pnpm generate` |
| The tables in `docs/hooks/*.md` | From the comments in `src/hooks/` | `pnpm generate` |
| `manifest.json` | Every component, hook, prop and token as data, from the pages, stories, comments and tokens | `pnpm generate` |
| `skills/` | A skill for coding agents. It only points to `docs/` | hand |
| `fonts/` | Subset fonts | `pnpm fonts` |
| `configs/` | Presets for TypeScript and Biome | hand |
| `templates/app/` | The files `minerva-ui-lib init` writes. A leading `_` keeps this repository's own tools from reading them | hand, `scripts/check-pinned.mjs` by `pnpm generate` |
| `templates/public/`, `icons.lock.json` | The default app icons | `pnpm icons` |
| `tested-versions.json` | The versions `init` gives an app | `pnpm generate` |
| `docs/` | Markdown that ships with the package | hand |
| `assets/` | The owner's originals. Not published, never edited | owner |

## From a token to the screen

```mermaid
flowchart LR
  t["tokens.ts"] -->|pnpm generate| c["theme.css<br/>variables.css"]
  c --> s["semantic variables<br/>--card, --primary"]
  g["data-ground on html<br/>light or dark"] --> s
  s --> k["classes in components<br/>bg-card"]
  k --> a["The app's Tailwind writes<br/>only the classes it uses"]
```

- Components use semantic tokens only, so the same component works on both grounds.
- Tailwind runs in the app, not here ([ADR 0006](adr/0006-tailwind-v4-compiled-in-the-app.md)).
- `pnpm check:generated` fails when a generated file is stale, and `pnpm check:contrast` tests the colour pairs.

## Content from an attacker

Minerva shows reported emails, so some strings are hostile. The boundary is the [security module](../packages/ui/src/security):

```mermaid
flowchart LR
  email["Text from an email"] --> u["UntrustedText<br/>UntrustedUrl<br/>UntrustedEmailAddress"] --> screen["Shown as text,<br/>hidden characters visible"]
  own["Link of the app"] --> l["SafeLink"] -->|allowed| link["Link"]
  l -->|refused| text["Plain text"]
```

The browser is the second line: apps run under a strict Content-Security-Policy, which `minerva-ui-lib/vite` and `/headers` set up. What this protects against is in the [threat model](security/threat-model.md).

## Documentation

One source for everyone ([ADR 0010](adr/0010-storybook-and-markdown-docs.md)): Storybook shows the Markdown from `packages/ui/docs`, and the same files ship with the package. Stories add the live examples, and each story is also a test.

## Checks

| When | What |
| --- | --- |
| While you work | `pnpm dev`, single tests |
| Before you push | `pnpm verify` |
| Pull request | `ci.yml`: the same as `verify`. If a screen looks different, it offers the new pictures as a download. `security.yml`: CodeQL, vulnerabilities, new dependencies, secrets in the commits, workflows. `pr-checks.yml`: title and description |
| Every night | `security.yml` again, because new vulnerabilities appear without a change here. `cli.yml`: the CLI on macOS and Windows. `stories.yml`: every story in Firefox and WebKit |
| After a merge | Cloudflare builds and publishes Storybook |
| A tag `vX.Y.Z` | `release.yml` runs every check, publishes `docs/releases/vX.Y.Z.md`, without its header, as the GitHub release with the tarball, and stages it on npm |

Workflows use no secrets besides their own short-lived token, and their actions are pinned to a commit.
