# Working on minerva-ui-lib

Instructions for coding agents and people who change this library. Apps that *use* the library read `node_modules/minerva-ui-lib/docs/agents.md` instead.

## Read first

1. `docs/specs/INITIAL.md`: the build specification. Section 0 has the rules, section 14 the phases.
2. `docs/design/DESIGN.md`: every design value. `docs/design/MISSION.md`: the principles, in order.
3. `docs/security/threat-model.md`: update it when a change adds a threat.
4. `docs/adr/`: decisions already made. Don't reopen them without a new ADR.
5. `docs/design/OPEN-QUESTIONS.md`: undecided points and the defaults in use.

## Hard rules

- **Security wins.** Spec section 8 beats the spec, which beats `DESIGN.md`, which beats shadcn defaults.
- **Never weaken a check to make it pass.** No `unsafe-inline`, no `unsafe-eval`, no `biome-ignore` on a security rule, no skipped test. If a check cannot pass, stop and report.
- **Never invent a design value.** Use the closest token and add a line to `docs/design/OPEN-QUESTIONS.md`.
- **Tokens live in `packages/ui/src/lib/tokens.ts`.** Never edit the generated CSS; run `pnpm generate`.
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
| `pnpm verify` | Everything CI runs: pins, generated files, contrast, types, lint, tests, builds |
| `pnpm check:pinned` | Fails on any version that is not exact |
| `pnpm check:generated` | Fails if the generated CSS or fonts are stale |
| `pnpm check:contrast` | Checks every token colour pair; only `contrast-exceptions.json` may fail |
| `pnpm generate` | Writes the CSS from `packages/ui/src/lib/tokens.ts` |
| `pnpm fonts` | Installs the font tool and regenerates the woff2 files (ADR 0020) |
| `pnpm typecheck` | `tsc --noEmit` on every package |
| `pnpm lint` | `biome ci .` |
| `pnpm test` | Vitest: unit tests, and every story in Chromium with axe |
| `pnpm build` | Builds `packages/ui` with tsdown, publint and attw |
| `pnpm build:storybook` | Builds Storybook (`apps/docs`) |

## Pull requests

Fill in every section of `.github/pull_request_template.md`. Quote the task word for word. Give each requirement checkable proof with real command output, and write "Not verified" where you have none. Never tick a box you did not check.
