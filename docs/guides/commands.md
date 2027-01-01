---
type: Guide
title: Commands
description: Every command of this repository, and what it does.
---

# Commands

Run them from the root of the repository. `pnpm verify` runs all checks in the order CI does.

| Command | What it does |
| --- | --- |
| `pnpm check` | Prerequisites for working on this repository |
| `pnpm dev` | Starts Storybook at http://localhost:6099, with the components loaded from source |
| `pnpm verify` | Everything CI runs: pins, the isolation of the calendar's package, generated files, links, headers of documents, contrast, types, lint, unused code, tests, builds, the files of the package, secrets, both CSP checks, pictures of ten screens |
| `pnpm check:pinned` | Fails on any version that is not exact |
| `pnpm check:isolated` | Fails if a file other than `components/calendar.tsx` imports `react-day-picker`, or anything imports what it brings along ([ADR 0048](../adr/0048-react-day-picker-in-one-file.md)) |
| `pnpm check:generated` | Fails if the generated CSS, token names, logo, props tables, manifest, headers of component pages, tokens in `DESIGN.md`, app templates, default icons or fonts are stale |
| `pnpm check:examples` | Type-checks every TypeScript example in the docs that ship with the package, and fails on a link to a file that does not exist |
| `pnpm check:links` | Fails on a link in any Markdown page to a file or a heading of this repository that does not exist, and on a picture that nothing shows. It asks no other site |
| `pnpm check:knowledge` | Fails if a document in `docs/` or `packages/ui/docs/` has no valid [header](documentation.md#the-header-of-a-document), or an `index.md` is wrong |
| `pnpm check:contrast` | Checks every token colour pair. `contrast-exceptions.json` is empty; only the owner may add an exception |
| `pnpm check:unused` | Fails on unused files, exports and dependencies (knip, `knip.jsonc`) |
| `pnpm check:package` | Packs the package and fails if its files differ from `packages/ui/package-files.txt`, if it has an install script, or if the calendar's package shows outside the calendar (run `pnpm build` first). `--write` renews the list |
| `pnpm check:secrets` | Looks for keys and tokens in the built Storybook and the built package (run `pnpm build` and `pnpm build:docs` first) |
| `pnpm check:consumer` | Packs the package, installs it in `apps/consumer`, checks types, lint, tests, size budgets, and runs it under the full CSP in Chromium, Firefox and WebKit (run `pnpm build` first) |
| `pnpm check:init` | Runs the documented commands in an empty folder, for both profiles and with npm, and checks the new app: types, lint, tests, build, `doctor`, and its CSP in Chromium (run `pnpm build` first) |
| `pnpm check:docs-csp` | Serves the built Storybook with its `_headers` and fails on any CSP violation in Chromium, Firefox or WebKit, or if a story shown in the README is gone (run `pnpm build:docs` first). Locally, `CSP_ENGINES=chromium,webkit` leaves out Firefox if Playwright's build won't start; CI refuses it |
| `pnpm check:pictures` | Compares ten screens of the built Storybook with `tests/pictures/`, pixel by pixel (run `pnpm build:docs` first). Only CI fails for a difference, because fonts look different on each system: elsewhere it tells you and passes. What differs lies in `picture-check/`. [Accept a new look](testing.md#accept-a-new-look) |
| `pnpm check:release` | Fails if the version of the package has no complete release notes. With a tag, `pnpm check:release v1.2.3`, also if the two differ |
| `pnpm prepare:release <folder>` | Collects the tested tarball, its checksum and the SBOM (run `pnpm verify` first). The release workflow uses it |
| `pnpm check:pr` | Checks a pull request's title and description, from `PR_TITLE` and `PR_BODY` |
| `pnpm generate` | Writes the CSS and the token names for `cn` from `packages/ui/src/lib/tokens.ts`, the logo from the SVGs in `packages/ui/assets/logo/`, the props tables from the comments in `packages/ui/src`, `manifest.json` and the headers of the pages from all of these, the tokens at the top of `docs/design/DESIGN.md`, and the versions and the pin check that `init` gives an app |
| `pnpm icons` | Draws the default app icons in `packages/ui/templates/public/` from the logo, with the same command apps use |
| `pnpm fonts` | Installs the font tool and regenerates the woff2 files (ADR 0020) |
| `pnpm typecheck` | `tsc --noEmit` on every package |
| `pnpm lint` | `biome ci .` |
| `pnpm test` | Vitest: unit tests in Node, the app foundation in Chromium, and every story in Chromium with axe |
| `pnpm test:coverage` | Unit and browser tests with line coverage; fails below 90% in `security/`, `cli/` or the app foundation (spec 12) |
| `pnpm build` | Builds `packages/ui` with tsdown, publint and attw |
| `pnpm build:docs` | Builds Storybook (`apps/docs`) and writes its `_headers`. Cloudflare runs this; don't rename it (spec 10.2) |
| `pnpm format` | Formats the code and applies safe lint fixes |
| `pnpm screenshots` | Renews the pictures in `docs/screenshots/` for the README (run `pnpm build:docs` first) |
| `pnpm evals` | Prepares and grades the tasks that show whether agents can use the library ([how](../../apps/consumer/evals/README.md)) |

Stories in another browser: `STORY_BROWSER=webkit pnpm test --project storybook`, or `firefox`. CI does both every night.

Run one test file: `pnpm test --project unit tests/logo.test.ts`. The projects are `unit`, `browser` and `storybook`.
