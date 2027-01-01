# Working on minerva-ui-lib

The shared React library of all Minerva frontends: components, tokens, fonts, secure headers and presets. It shows content written by attackers to people who are not security specialists.

For agents and people who **change** this library. Apps that **use** it read `node_modules/minerva-ui-lib/docs/`.

## Read only what the task needs

Nothing beyond this file is required up front. Don't read whole folders.

| Task | Read |
| --- | --- |
| Any change | [Tasks and pull requests](docs/guides/tasks-and-pull-requests.md), [commits](docs/guides/commits.md) |
| Feature or fix | [Testing](docs/guides/testing.md): list the cases before you build |
| Variant, component, token, icon, language, shadcn update | [Recipes](docs/guides/recipes.md) |
| Component or layout | Its page in `packages/ui/docs/components/`, [DESIGN.md](docs/design/DESIGN.md) |
| Reviewing a pull request | [Reviewing](docs/guides/reviewing-pull-requests.md). Change nothing |
| Comments, stories, a new or changed document | [Documentation](docs/guides/documentation.md) |
| Untrusted content, links, headers, storage, dependencies, CI | [Security checklist](docs/guides/security-checklist.md) |
| A release, or any package change from 1.0.0 on | [Releases](docs/releases/README.md) |
| How parts fit together | [Architecture](docs/architecture.md) |
| Updates, deploy, failing checks | [Maintenance](docs/maintenance.md) |
| A phase of the build plan | Only that section of the [spec](docs/specs/INITIAL.md) |
| Changing an earlier decision | Search `docs/adr/` by file name, then write a new ADR |

## Answers, tickets, pull requests and specs

When answering, or writing tickets, pull requests or specs: Be extremely concise. Sacrifice grammar for the sake of concision.

## Hard rules

- **Security wins.** Spec section 8 beats the spec, which beats `DESIGN.md`, which beats shadcn.
- **Never weaken a check to make it pass.** No `unsafe-inline`, no `unsafe-eval`, no `biome-ignore` on a security rule, no skipped test. If a check cannot pass, stop and report.
- **Hostile content is data, never markup.** Use `/security` components. The frontend renders, the backend judges.
- **Stay close to shadcn.** Where `DESIGN.md` is silent, use shadcn's names and behaviour. Name every deviation and its reason.
- **Never invent a design value.** Use the closest token and add a row to [OPEN-QUESTIONS.md](docs/design/OPEN-QUESTIONS.md). Delete the row once it is decided.
- **Components use semantic tokens only** (`bg-card`, `text-muted-foreground`), never a palette colour, so they follow the ground.
- **Applications use the `Sidebar` layout, websites `SiteNav`** ([ADR 0034](docs/adr/0034-application-and-website-layouts.md)).
- **Each design fact has one home** ([ADR 0033](docs/adr/0033-one-home-for-each-design-fact.md)). The text of `DESIGN.md` holds no token values: they stand in its front matter, generated in Google's DESIGN.md format ([ADR 0045](docs/adr/0045-design-md-in-the-google-format.md)). Keep its section names and their order.
- **Never edit generated files:** `packages/ui/css/`, `src/lib/merge-names.ts`, `src/brand/artwork.ts`, and the front matter of `DESIGN.md`. Change `src/lib/tokens.ts` and run `pnpm generate`.
- **Never edit a table** between the `props:` markers in a component page or the `hook:` markers in a page of hooks. Change the JSDoc and run `pnpm generate`.
- **Every document in `docs/` and `packages/ui/docs/` has a [header](docs/guides/documentation.md#the-header-of-a-document)** ([ADR 0062](docs/adr/0062-documents-in-the-open-knowledge-format.md)). Agents write their own name into it, and **never a `human:` confirmation**.
- **Never edit `packages/ui/assets/`** unless the owner asks. They are the owner's originals.
- **No hard-coded English in components.** Use the `ui` i18n namespace.
- **Exact versions only:** `pnpm add --save-exact`, shared ones in the `catalog` of `pnpm-workspace.yaml`. Only `peerDependencies` are ranges.
- **Ask before** adding a runtime dependency, a GitHub Action or a Storybook addon.
- **Never approve** a dependency's agent skill (`pnpm approve`). The notice about `minerva-ui-lib` and `tsdown` is expected ([ADR 0016](docs/adr/0016-no-dependency-agent-skills.md)).
- **Release tags:** create and push one when the owner asks or the task includes a release, and only on `main`. Never move or delete a tag.
- **Never** publish to npm, deploy, or create npm or Cloudflare credentials.

## Workflow

1. Branch `type/short-topic` from `main`. Never commit to `main`.
2. List happy path, errors and edge cases. Write the tests, then build. Commit often.
3. `pnpm verify` passes.
4. Open a pull request with a Conventional Commit title. **Always assign the owner:** `gh pr create --assignee @me`.
5. Fill in every section of the template. Quote the task word for word, give real output as proof, write "Not verified" where you have none, and tick only what you checked.
6. Watch the checks until green. **The owner merges**, unless they said otherwise.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Storybook at http://localhost:6099 |
| `pnpm verify` | Everything CI runs |
| `pnpm test`, `pnpm typecheck`, `pnpm lint` | One check. One file: `pnpm test --project unit <file>` |
| `pnpm format` | Formats, and applies safe fixes |
| `pnpm generate` | CSS, token names, logo, props tables and headers of component pages from their sources |

All others: [commands](docs/guides/commands.md).
