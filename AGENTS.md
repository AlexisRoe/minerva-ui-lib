# Working on minerva-ui-lib

Instructions for coding agents and people who change this library. Apps that *use* the library read `node_modules/minerva-ui-lib/docs/agents.md` instead.

## Read first

1. `docs/specs/INITIAL.md`: the build specification. Section 0 has the rules, section 14 the phases.
2. `docs/design/DESIGN.md`: the design guideline, which layout, token and component to use when. Values are in `packages/ui/src/lib/tokens.ts`, component rules in `packages/ui/docs/components/`. `docs/design/MISSION.md`: the principles, in order.
3. `docs/security/threat-model.md`: update it when a change adds a threat.
4. `docs/adr/`: decisions already made. Don't reopen them without a new ADR.
5. `docs/design/OPEN-QUESTIONS.md`: undecided points and the defaults in use.

## Hard rules

- **Security wins.** Spec section 8 beats the spec, which beats `DESIGN.md`, which beats shadcn defaults.
- **Never weaken a check to make it pass.** No `unsafe-inline`, no `unsafe-eval`, no `biome-ignore` on a security rule, no skipped test. If a check cannot pass, stop and report.
- **Never invent a design value.** Use the closest token and add a line to `docs/design/OPEN-QUESTIONS.md`.
- **Write each design fact once** ([ADR 0033](docs/adr/0033-one-home-for-each-design-fact.md)). No values or component measurements in `DESIGN.md`.
- **Applications use the `Sidebar` layout, websites the `SiteNav` layout** ([ADR 0034](docs/adr/0034-application-and-website-layouts.md)).
- **Tokens live in `packages/ui/src/lib/tokens.ts`.** Never edit the generated CSS, `src/lib/merge-names.ts` or `src/brand/artwork.ts`; run `pnpm generate`.
- **Components use semantic tokens only** (`bg-card`, `text-muted-foreground`, `[background:var(--primary-fill)]`), never a palette colour, so they follow the ground.
- **Exact versions only.** `pnpm add --save-exact`. Shared versions go in the `catalog` of `pnpm-workspace.yaml`. Only `peerDependencies` are ranges.
- **Ask before** adding a runtime dependency, a GitHub Action or a Storybook addon.
- **Never approve** an agent skill from a dependency (`pnpm approve`). The install notice about tsdown's skill is expected ([ADR 0016](docs/adr/0016-no-dependency-agent-skills.md)).
- **Never** publish, deploy, push tags, or create npm or Cloudflare credentials.
- **Never edit** `packages/ui/assets/` unless the owner asks for that change. They hold the owner's originals. Generate processed files elsewhere, with a script.
- Hostile email content is data, never markup. Use `/security` components.
- No hard-coded English in components. Use the `ui` i18n namespace.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm check` | Prerequisites for working on this repository |
| `pnpm dev` | Starts Storybook at http://localhost:6099, with the components loaded from source |
| `pnpm verify` | Everything CI runs: pins, generated files, contrast, types, lint, tests, builds, both CSP checks |
| `pnpm check:pinned` | Fails on any version that is not exact |
| `pnpm check:generated` | Fails if the generated CSS, token names, logo or fonts are stale |
| `pnpm check:contrast` | Checks every token colour pair. `contrast-exceptions.json` is empty; only the owner may add an exception |
| `pnpm check:consumer` | Packs the package, installs it in `apps/consumer`, checks types, lint, tests, size budgets, and runs it under the full CSP in Chromium, Firefox and WebKit (run `pnpm build` first) |
| `pnpm check:docs-csp` | Serves the built Storybook with its `_headers` and fails on any CSP violation in Chromium, Firefox or WebKit (run `pnpm build:docs` first). Locally, `CSP_ENGINES=chromium,webkit` leaves out Firefox if Playwright's build won't start; CI refuses it |
| `pnpm generate` | Writes the CSS and the token names for `cn` from `packages/ui/src/lib/tokens.ts`, and the logo from the SVGs in `packages/ui/assets/logo/` |
| `pnpm fonts` | Installs the font tool and regenerates the woff2 files (ADR 0020) |
| `pnpm typecheck` | `tsc --noEmit` on every package |
| `pnpm lint` | `biome ci .` |
| `pnpm test` | Vitest: unit tests in Node, the app foundation in Chromium, and every story in Chromium with axe |
| `pnpm test:coverage` | Unit and browser tests with line coverage; fails below 90% in `security/` or the app foundation (spec 12) |
| `pnpm build` | Builds `packages/ui` with tsdown, publint and attw |
| `pnpm build:docs` | Builds Storybook (`apps/docs`) and writes its `_headers`. Cloudflare runs this; don't rename it (spec 10.2) |

## Pull requests

Fill in every section of `.github/pull_request_template.md`. Quote the task word for word. Give each requirement checkable proof with real command output, and write "Not verified" where you have none. Never tick a box you did not check.
