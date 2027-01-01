---
type: Spec
title: "Minerva UI: build specification"
description: The build specification of the shared UI library for every Minerva frontend.
sources:
  - id: design-md
    resource: https://github.com/google-labs-code/design.md
    title: "Google Labs: the DESIGN.md format"
  - id: reach-ui
    resource: https://gist.github.com/ryanflorence/e5c794e6093d16a69fa88d2112a292f7
    title: "Ryan Florence: Reach UI philosophy"
  - id: shadcn-base-ui
    resource: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
    title: shadcn on Base UI
  - id: base-ui-csp
    resource: https://base-ui.com/react/utils/csp-provider
    title: "Base UI: CSPProvider"
  - id: typescript
    resource: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/
    title: TypeScript 7.1
  - id: storybook-typescript
    resource: https://storybook.js.org/docs/configure/integration/typescript
    title: Storybook with TypeScript 7
  - id: pnpm-security
    resource: https://pnpm.io/supply-chain-security
    title: "pnpm: supply-chain settings"
  - id: pnpm-skills
    resource: https://pnpm.io/blog/releases/12.11.0
    title: "pnpm: agent skills"
  - id: cloudflare-headers
    resource: https://developers.cloudflare.com/workers/static-assets/headers/
    title: "Cloudflare Workers: headers of static assets"
  - id: npm-trusted
    resource: https://docs.npmjs.com/trusted-publishers
    title: "npm: trusted publishing"
  - id: npm-stage
    resource: https://docs.npmjs.com/cli/v11/commands/npm-stage
    title: "npm: staged publishing"
---

# Minerva UI: build specification

The shared UI library for every Minerva frontend. This file is written for the coding agent that builds it.

- **Date:** 22 December 2026
- **Target release:** `0.1.0`
- **Companion code:** `generate-icons.ts` (section 6.6), `check-prerequisites.cjs` (section 11.1)
- **Companion documents:** `docs/design/DESIGN.md`, `docs/design/MISSION.md`, `docs/design/MYTHOLOGY.md`
- **Package name:** `minerva-ui-lib`, unscoped. It was free on npm on 22 December 2026.
- **Storybook:** https://minerva-ui.mnrv.cc, on Cloudflare Workers (section 10.2)
- **Licence:** MIT for the code. The fonts keep their own licence, SIL OFL 1.1.

---

## 0. Rules for the agent

1. **Order of authority.** Security rules (section 8) win over everything. Then this spec, then `DESIGN.md`, then shadcn defaults. This follows MISSION.md, where "Secure by design" ranks first.
2. **Work phase by phase** (section 14). Do not start a phase until the gate of the previous one passes. Commit at least once per phase.
3. **Never invent a design value.** If the tokens, `DESIGN.md` and section 5 are all silent, use the closest token, add a line to `docs/design/OPEN-QUESTIONS.md`, and continue. Once decided, the line goes: the result belongs in the document or code it concerns, with an ADR if it is hard to reverse.
4. **Never weaken a check to make it pass.** No `unsafe-inline`, no `unsafe-eval`, no `biome-ignore` on a security rule, no skipped test. If a check cannot pass, stop and report.
5. **Ask before adding a runtime dependency** that section 3 does not list.
6. **Do not publish to npm, deploy, or create npm or Cloudflare credentials.** A person does that. Release tags are allowed when the owner asks or the task includes a release ([ADR 0036](../adr/0036-release-notes-and-tags.md)).
7. **Look up current docs** for any API you are unsure of. Several of these versions are weeks old.
8. **Keep the trail.** Fill in every section of `.github/pull_request_template.md`, also when you create the pull request from the command line. Quote the original task word for word. Give each requirement checkable proof with real output, and write "Not verified" where you have none. Never tick a box you did not check.
9. Items marked **[verified]** were tested in a prototype on 22 December 2026. Items marked **[unverified]** must be tested before you rely on them.

---

## 1. Goal and scope

One `pnpm add minerva-ui-lib`, followed by one explicit `init` command, gives a new Minerva frontend its components, tokens, fonts, tool configuration, secure headers, providers and docs.

### In scope for 0.1.0

- Design tokens, fonts and CSS for both grounds, light and dark
- Base components built on shadcn/ui (section 6)
- The Minerva components from `DESIGN.md`
- A command that generates all app icons from one master file (section 6.6)
- App foundation: i18n, router, query client, store helpers, error boundaries
- Shared configuration for Vite, Vitest, TypeScript and Biome
- Secure headers for dev, preview and production
- Docs and an agent skill inside the npm package
- A Storybook with foundations, components, patterns and composed views (section 10.1)

### Out of scope for 0.1.0

- Charts (added later, [ADR 0047](../adr/0047-colours-tell-datasets-apart.md)), data grids, rich text editors, server-side rendering
- Rendering a reported email's HTML (this needs its own threat model)
- Authentication, an API client, any business logic
- A theme switcher. The app decides when it asks for the dark ground (changed by [ADR 0044](../adr/0044-bold-black-and-white.md): dark is a real mode, not kept for one view)

### Success criteria

1. In an empty folder, the four commands in section 11 produce an app that type-checks, lints, tests, builds, and runs under the production CSP with zero violations.
2. An app importing only `Button` ships no code from Dialog, Select, i18n, router or query.
3. No component test reports a serious or critical axe violation, contrast included (section 5.2).
4. The published package has no install scripts.

---

## 2. Decisions

| # | Decision | Reason |
| --- | --- | --- |
| D1 | **One published package** with subpath exports | One dependency to install, version and audit. Subpaths keep browser and Node code apart. |
| D2 | **shadcn/ui on Base UI**, not Radix | Base UI has been the shadcn default since July 2026, has a native Drawer and Toast, and has a `CSPProvider`. |
| D3 | **Use Base UI's Drawer and Toast**, not `vaul` and `sonner` | Two fewer dependencies. `vaul` has had no release since December 2024. Both Base UI versions run under the strict CSP **[verified]**. |
| D4 | **Shared-instance libraries are peer dependencies** (React, router, query, zustand, i18next, tooling) | Two copies of React or a query client break hooks and context. |
| D5 | **An explicit `init` command, never `postinstall`** | See section 11. Install scripts are a main supply-chain attack route, and pnpm blocks them by default. |
| D6 | **Tailwind CSS v4, compiled in the app** | The app scans the library's `dist`, so only the classes it uses reach its CSS. |
| D7 | **Tailwind's default colours are removed** | Colour belongs to states, with two exceptions ([ADR 0047](../adr/0047-colours-tell-datasets-apart.md), [ADR 0060](../adr/0060-labels-in-badge-have-a-colour.md)), and only our tokens carry it. With `--color-*: initial`, `bg-red-500` produces nothing. Since [ADR 0044](../adr/0044-bold-black-and-white.md) the same holds for default radii and shadows. |
| D8 | **ESM only, no CommonJS** | Every consumer uses Vite. |
| D9 | **Zustand: yes, as helpers only** | The library ships a store factory. It never holds application state. |
| D10 | **Storybook for development, visual review, tests and the docs site** (section 10.1). Markdown ships in the package. | Storybook 11 reads props through the TypeScript 7.1 API. TypeDoc does not run on TypeScript 7 yet, so do not use it. |
| D11 | **Exact versions everywhere, peer ranges excepted** | Everyone installs what was tested, and an update is always a visible, reviewed change. Section 8.7 explains the exception and the cost. |

---

## 3. Stack

**Everything that gets installed is pinned to one exact version** (section 8.7). The table shows the newest version on 22 December 2026 and the version line to stay in.

- **Peer rows:** the line is the published peer range. This repository and new apps install one exact version from it.
- **All other rows:** pin the newest exact version in the line that is older than the release-age limit.

| Package | Latest | Version line | Kind |
| --- | --- | --- | --- |
| `react`, `react-dom` | 19.3.1 | `^19.2.7` | peer |
| `react-router` | 8.5.5 | `^8.5.0` | optional peer ([ADR 0041](../adr/0041-router-and-query-are-optional-peers.md)) |
| `@tanstack/react-query` | 5.108.9 | `^5.100.0` | optional peer (ADR 0041) |
| `zustand` | 5.1.1 | `^5.0.0` | peer |
| `i18next` | 27.2.16 | `^27.0.1` | peer |
| `react-i18next` | 18.0.4 | `^18.0.0` | peer |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 | `^4.3.0` | peer |
| `typescript` | 7.1.2 | `^7.1.0` | peer |
| `@biomejs/biome` | 2.6.12 | `^2.6.0` | peer |
| `vite` | 8.4.5 | `^8.4.0` | peer |
| `@vitejs/plugin-react` | 6.4.0 | `^6.0.0` | peer |
| `vitest`, `@vitest/browser-playwright` | 5.1.2 | `^5.1.0` | peer |
| `@types/react`, `@types/react-dom` | 19.3.x | `^19.2.0` | peer |
| `@base-ui/react` | 1.10.0 | `^1.9.0` | dependency |
| `class-variance-authority` | 0.7.1 | `^0.7.1` | dependency |
| `clsx` | 2.1.1 | `^2.1.1` | dependency |
| `tailwind-merge` | 3.7.3 | `^3.7.0` | dependency |
| `lucide-react` | 1.95.0 | `^1.90.0` | dependency |
| `react-day-picker`, with `date-fns` and `@date-fns/tz` | 10.0.3, 4.4.0, 1.5.0 | none, exact | dependency, in `components/calendar.tsx` only ([ADR 0048](../adr/0048-react-day-picker-in-one-file.md)) |
| `tsdown` | 0.23.11 | `^0.23.0` | dev |
| `subset-font` | 2.10.0 | `^2.10.0` | dev, in the separate `tools/fonts` project only (ADR 0020) |
| `storybook`, `@storybook/react-vite`, and the `docs`, `a11y`, `vitest` addons | 11.1.0 | `^11.0.7` | dev |
| `sharp` | 0.35.6 | `^0.35.0` | optional peer, icon generator only |
| `publint`, `@arethetypeswrong/core` | 0.3.25, 0.18.x | same major | dev |
| `playwright`, `axe-core`, `@testing-library/react` | 1.66, 4.14, 16.3 | same major | dev |
| `knip` | 6.57 | same major | dev |

- **Runtime:** Node.js 26 or newer, the active LTS line since October 2026. The prototype type-checked, built, tested and ran Storybook on 26.15.1 **[verified]**. Use Node 26 in CI, `"engines": { "node": ">=26.0.0" }` in the package, and `@types/node` 26.
- **Package manager:** pnpm 12, pinned in `packageManager`. Node 26 no longer includes Corepack, so never rely on it, in docs or in CI.
- **Enforce both** in the root `package.json` and in the app template. pnpm then stops with a clear message on an older Node **[verified]**:

  ```json
  "devEngines": {
    "runtime": { "name": "node", "version": ">=26.0.0", "onFail": "error" },
    "packageManager": { "name": "pnpm", "version": ">=12.0.0", "onFail": "error" }
  }
  ```
- **TypeScript must be 7.1 or newer.** 7.0 has no programmatic API, so Storybook could not read component props.
- shadcn is a **development tool only**. Its CLI copies source into this repo and never becomes a dependency.

---

## 4. Repository and package

```
minerva-ui-lib/
├── packages/ui/                 the published package
│   ├── src/
│   │   ├── components/          one file per component
│   │   ├── minerva/             components named in DESIGN.md
│   │   ├── security/            untrusted content and safe URL helpers
│   │   ├── hooks/               small React helpers
│   │   ├── app/                 providers, ground and error boundary
│   │   ├── i18n/  router/  query/  store/   one factory each
│   │   ├── icons/               Lucide, and the owner's own icons if some come
│   │   ├── brand/               logo slot
│   │   ├── vite/  vitest/       Node-side configuration
│   │   ├── cli/                 check, init, doctor and icons
│   │   └── lib/                 internal helpers, not exported
│   ├── assets/                  the owner's originals: fonts, logo (not published)
│   ├── css/                     generated: styles.css, theme.css, variables.css, fonts.css
│   ├── fonts/                   generated woff2 files and their OFL licences
│   ├── configs/                 tsconfig and biome presets
│   ├── templates/               files that init writes
│   ├── docs/                    Markdown, shipped in the package
│   └── skills/minerva-ui-lib/       SKILL.md for coding agents
├── apps/docs/                   Storybook, headers script
├── apps/consumer/               test app that installs the packed tarball
├── docs/design/                 the three source documents
├── docs/security/               threat model
├── docs/specs/                  feature specs, with TEMPLATE.md
├── docs/guides/                 how to work here: tasks, tests, documentation
├── docs/adr/                    architecture decisions, with 0000-template.md
├── scripts/                     check-pinned.mjs and other repository scripts
├── docs/releases/               release notes, one file for each version
├── .github/  .node-version
├── SECURITY.md  README.md  LICENSE  THIRD-PARTY-NOTICES.md  AGENTS.md
└── pnpm-workspace.yaml
```

### Public exports

| Import | Contents | Runs in |
| --- | --- | --- |
| `minerva-ui-lib/components/<name>` | Base components | browser |
| `minerva-ui-lib/minerva/<name>` | Minerva components | browser |
| `minerva-ui-lib/hooks/<name>` | One hook each | browser |
| `minerva-ui-lib/security` | `UntrustedText`, `UntrustedUrl`, `UntrustedEmailAddress`, `CompareCard`, `CodeEditorView`, `HexView`, `SafeLink`, `safeRedirectPath` | browser |
| `minerva-ui-lib/app` | `MinervaProviders`, `AppErrorBoundary`, `useGround` | browser |
| `minerva-ui-lib/i18n`, `/router`, `/query`, `/store` | One factory each | browser |
| `minerva-ui-lib/icons`, `/brand` | Icons, logo | browser |
| `minerva-ui-lib/manifest.json` | Index of components and tokens | tools |
| `minerva-ui-lib/styles.css` | Tailwind, theme, base layer and fonts | CSS |
| `minerva-ui-lib/variables.css`, `/fonts.css` | For pages without Tailwind | CSS |
| `minerva-ui-lib/vite`, `/vitest`, `/headers` | Tool configuration | Node |
| `minerva-ui-lib/tsconfig/app.json`, `/tsconfig/node.json`, `/biome` | Presets | tools |

There is no root `.` export. Subpaths keep Node code out of browser bundles and make each import's cost visible.

### Build

- `tsdown` with `unbundle: true`, `dts: true`, `format: 'esm'`, `publint: true`, and `attw` with the `esm-only` profile. Exclude the CSS and JSON exports from `attw`. TypeScript 7.1 produces clean declarations this way **[verified]**.
- Do **not** set `dts: { oxc: true }`. tsdown 0.23.11 crashes on it **[verified]**.
- Set `isolatedDeclarations: true`. Exported functions then need explicit return types. Keep `cva` variant objects unexported and write their prop types by hand.
- Unit tests sit beside their module as `*.test.ts`. Stories live in `apps/docs/src/`, and import the public paths (`minerva-ui-lib/components/button`) as an app does, so the package has no Storybook dependency (decided 23 December 2026). Exclude tests from the `tsdown` entry globs and from the tarball.
- `"homepage": "https://minerva-ui.mnrv.cc"`
- `"license": "MIT"`, with `LICENSE` and `THIRD-PARTY-NOTICES.md` copied into the tarball.
- `"sideEffects": ["**/*.css"]`. No module may run code on import.
- `files` lists exactly: `bin`, `dist`, `css`, `fonts`, `configs`, `templates`, `docs`, `skills`, `manifest.json`, `tested-versions.json`, `THIRD-PARTY-NOTICES.md`. npm adds `LICENSE` and the README by itself.

---

## 5. Design tokens and CSS

`packages/ui/src/lib/tokens.ts` is the source of every value, and `DESIGN.md` says when to use which token ([ADR 0033](../adr/0033-one-home-for-each-design-fact.md)). `DESIGN.md` follows [Google's format](https://github.com/google-labs-code/design.md)[^design-md] and shows the values in its front matter, generated from `tokens.ts` ([ADR 0045](../adr/0045-design-md-in-the-google-format.md)). The supplied Tailwind theme **could not be pasted in as it was**: four parts of it break shadcn components. These adaptations apply.

### 5.1 Tailwind adaptations [verified]

| Problem | What happens | Required fix |
| --- | --- | --- |
| `--spacing-2` to `--spacing-48` inside `@theme` | They replace Tailwind's scale. `p-4` becomes 4px instead of 16px, `h-10` becomes 10px instead of 40px. `p-6` stays 24px, so the damage is uneven. | **Never put a space in `@theme`.** Tailwind's own 4px scale already covers every value: 10px is `2.5`, 24px is `6`. Only the space of a band has a name, as a plain `:root` variable: `--section-sm`, `-md` and `-lg`. |
| `--color-muted` is a text colour | shadcn uses `bg-muted` as a surface, so surfaces turn mid-grey. | Rename Minerva's text token to `--color-ink-muted`. Map shadcn's `muted` to `--color-wash`. |
| `--leading-body` beside `--text-body` | Tailwind does not pair them. `text-body` sets the size and no line height. | Add `--text-body--line-height` for every text role, and `--letter-spacing` where the token has one. |
| `tailwind-merge` does not know the custom names | `cn('text-label text-white')` silently deletes `text-label`. | Configure `extendTailwindMerge` with every custom text, radius and shadow name. Unit-test each one. |

Also:

- Start the theme with `--color-*: initial`, then define only Minerva's colours plus `white` and `black`. The same for `--radius-*` and `--shadow-*`, so `rounded-2xl` and `shadow-md` produce nothing and no round corner or soft shadow slips into an app ([ADR 0044](../adr/0044-bold-black-and-white.md)).
- Write font sizes and line heights in `rem` at a 16px base, so browser text-size settings work. 64px is `4rem`. Letter spacing stays in `px`.
- Keep the token data in one TypeScript file. Generate `theme.css` and `variables.css` from it, and fail CI if the generated files are stale.

### 5.2 Contrast

**Every listed colour pair passes WCAG 2.2 AA:** 4.5:1 for text, 3:1 for controls and focus rings. The provisional exceptions C1 to C8 are resolved: C2 to C4 on 23 December 2026, the others on 24 December 2026 ([ADR 0032](../adr/0032-colours-that-pass-aa.md)).

1. **Components use semantic tokens only**, never a hex value, so a colour changes in one place.
2. **`contrastPairs` in `tokens.ts` lists the pairs.** Add one for every new combination. `pnpm check:contrast` fails on a pair below its minimum. In Storybook, `color-contrast` is off in the a11y addon because our own check replaces it: an `afterEach` in `preview.tsx` runs axe's rule and throws on every failing pair that is not in `contrast-exceptions.json`. The script also covers what axe can't judge.
3. **`contrast-exceptions.json` is empty.** Never add an entry without the owner's approval. An entry whose pair passes must be removed, and the script fails until it is.
4. **Do not claim WCAG AA conformance** because of this check alone. It says nothing about keyboard use, screen readers or pairs that are not listed.

A later colour change is a minor release before 1.0, with release notes and refreshed screenshots.

### 5.3 Gaps filled by this spec

`DESIGN.md` does not define these. The owner accepted the values below at the Phase 2 stop on 23 December 2026 (Q1, ADR 0023, ADR 0024).

| Gap | Value |
| --- | --- |
| Focus ring | Light: 2px black outline, 2px offset. Dark: a 2px gap, then a 2px white line. On `:focus-visible` |
| Toggle on-state and knob | The reversed ground: black track and white knob, and the reverse in the dark. Always pair with a written state. |
| Invalid field | 2px ring in `--destructive` (red), an icon, and a red message starting with "Check this:" linked by `aria-describedby`. The label stays Ink (ADR 0023). |
| Destructive action | A red `destructive` button, inside a `Dialog` with `variant="alert"` that names the consequence. Red means a form error, an action that cannot be undone, or something that failed (`Alert`), never an email verdict (ADRs 0024, 0031). A suspicious email is violet ([ADR 0044](../adr/0044-bold-black-and-white.md)). |
| Disabled | The control at 50% opacity, with a written reason nearby at full contrast; the label is not dimmed. Prefer an explained, enabled control. |
| Hover and active | As shadcn: the fill changes over 120ms, and a pressed button moves down 1px; reduced motion keeps it still (ADR 0023) |
| Overlay backdrop | `--overlay`, a see-through black on both grounds |
| Reduced motion | All transitions off under `prefers-reduced-motion` |
| Contrast themes and paper | Handled once, in the shared stylesheet ([ADR 0046](../adr/0046-contrast-themes-and-print.md)) |
| Breakpoints | Tailwind defaults. Smallest supported width 320px. |

### 5.4 Two grounds

`light` and `dark`, called `paper` and `night` before 1.0.0 ([ADR 0059](../adr/0059-light-dark-and-eyebrow.md)). Dark is a real dark mode for every view ([ADR 0044](../adr/0044-bold-black-and-white.md)).

- The ground is an attribute on `<html>`: `data-ground="light"` (default) or `data-ground="dark"`. Overlays render in portals on `body`, so they inherit it correctly.
- shadcn's semantic variables (`--background`, `--card`, `--primary` and so on) switch by ground. Components use semantic variables only. `bg-card` follows the ground; literal white is `bg-white` (ADR 0021).
- Before the app starts, `data-ground="system"` follows the device ([ADR 0053](../adr/0053-the-ground-before-the-app-starts.md)).
- `useGround('dark')` sets the attribute for the lifetime of a view and restores the previous value on unmount.
- An application never mixes the two in one view. A website may reverse one band or card with `data-ground="dark"`.

### 5.5 Fonts

- Headlines and text use the fonts of the device: Arial Black, and Helvetica or Arial ([ADR 0044](../adr/0044-bold-black-and-white.md)). One family is self-hosted as `woff2`: Roboto Mono, for data. No request to a third party.
- The owner adds the font files to `packages/ui/assets/` (section 5.6). Convert TTF to `woff2`.
- Subset to `latin` and `latin-ext` with `unicode-range`. Use `font-display: swap`. Preload nothing by default.
- Ship each font's OFL licence text beside it.
- Budget: 200 KB total for the Latin subset.

### 5.6 Files the owner supplies

The owner adds these to `packages/ui/assets/`: fonts, icons and SVGs. The first CSS and token files were there too, until `tokens.ts` held their values ([ADR 0044](../adr/0044-bold-black-and-white.md)).

- **SVGs and icons:** clean each file at build time. Remove scripts, event handlers, `foreignObject`, external references, embedded raster data and editor metadata. Fail the build if any remain.
- **Never edit the originals.** Write processed files elsewhere, with a script that can be run again.
- **Origin:** record the source and licence of every font and icon in `THIRD-PARTY-NOTICES.md`, and ship it in the package.

---

## 6. Components

### 6.1 Rules for every component

1. Start from the shadcn source: `pnpm dlx shadcn@4.24.1 init -b base`, then `add <name>`. Read the generated code, then adapt it. Remove every colour, radius and shadow that is not a Minerva token.
2. Accept `className` and `ref`, forward other props, and use Base UI's `render` prop for composition.
3. No visible or screen-reader text hard-coded in English. Use the `ui` i18n namespace.
4. No `style` element, inline event handler, `dangerouslySetInnerHTML`, or runtime CSS-in-JS.
5. Fully usable by keyboard. Visible focus. Target size at least 24 by 24 CSS pixels, 44 for main touch actions.
6. State never carried by colour alone.
7. Each component ships with: source, a story for every variant on each allowed ground, a browser test covering keyboard use and axe, and a docs page.

### 6.2 Component API principles

Based on Ryan Florence's [Reach UI philosophy](https://gist.github.com/ryanflorence/e5c794e6093d16a69fa88d2112a292f7), adapted to React 19 and Base UI.[^reach-ui] Use the ideas only. **Do not add `@reach/*` or `minerva-ui`,** and do not copy code from either.

1. **One component, one element.** `DialogTitle` renders the title and `DialogContent` renders the panel, so apps can place and style each part. Do not hide elements behind props such as `titleClassName` or `renderFooter`.
2. **Parts first, shortcut second.** Offer the composable parts. Add a ready-made wrapper only when most apps would write the same thing.
3. **Accessibility is wired by default.** IDs and ARIA links between parts are generated. In development, warn when the app has to do something and hasn't.
4. **State is visible to CSS and to code.** Expose it as data attributes (`data-open`, `data-invalid`, `data-selected`) and, where useful, as a hook.
5. **App handlers run first.** The app can cancel the built-in behaviour of an event. Use Base UI's mechanism for this, not a home-made one.
6. **Context, not child inspection.** Never use `cloneElement` or check a child's type. Wrapping a part in another component must keep working.
7. **Layout belongs to the app.** No `margin`, `width` or `color` props. Variants cover design decisions, `className` covers layout.

Two points differ from the original, because the platform moved on: `ref` is a normal prop, so no `forwardRef`, and `render` replaces the `as` prop.

**Security beats flexibility.** Components that show untrusted content (section 8.2) and components that protect privacy stay closed on purpose. They accept plain data, not arbitrary children.

### 6.3 Base components

| Group | Components |
| --- | --- |
| Actions | ActionBar, Button (`primary`, `secondary`, `ghost`), IconButton (requires a label), CopyButton, ButtonGroup, Toggle, ToggleGroup |
| Forms | Field, Label, Input, InputGroup, Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, NumberField, SearchField, FileInput, DropZone, Calendar, DatePicker, DateRangePicker, DateTimePicker |
| Overlays | Dialog (default and alert), Drawer (all four sides), Popover, Term, Tooltip, DropdownMenu, ContextMenu, Toast |
| Navigation | Link, Breadcrumb, PageContents, Tabs, Pagination, NavigationMenu, Sidebar, SkipLink |
| Data | Chart ([ADR 0047](../adr/0047-colours-tell-datasets-apart.md)), Meter, Table (markup and style only), Badge, Avatar, Card, DescriptionList, EventList, EmptyState |
| Feedback | Alert, Progress, Spinner, Skeleton |
| Conversation | Message, Bubble |
| Layout | Accordion, Collapsible, Separator, ScrollArea, Stack, Container, Section |
| Type | Heading, Text, Code, CodeBlock |

Details that matter:

- **Drawer and Dialog** trap focus, return focus on close, close on Escape, have a close button in the corner that can be left out, and need a title. A missing title is a type error where possible and a development error otherwise.
- **Dialog with `variant="alert"`** ignores clicks outside, puts initial focus on the least harmful action and labels buttons with verbs ("Release email", not "OK").
- **Toast** suits confirmations with Undo. Never use it as the only place for an error. A toast with an action stays until dismissed.
- **Tooltip** never holds essential information, because touch users cannot open it.
- **Heading** refuses the display face below 20px, as `DESIGN.md` requires.
- **Badge** has a variant for each state: `info`, `success`, `warning`, `error` and `suspicious`. The word carries the verdict, never the colour alone, and `success` never means that an email is safe ([ADR 0044](../adr/0044-bold-black-and-white.md)).

### 6.4 Minerva components

Measurements live in each component's code and are tested by its stories. Its rules are on its page in `packages/ui/docs/components/`.

| Component | Path | Must hold |
| --- | --- | --- |
| Eyebrow, FeatureCard, IconTile, SectionHeader, TopicTile, StepNumeral | `/minerva` | Exact tokens |
| EmailSummaryCard | `/minerva` | Sender, subject and links accept plain strings and render through `/security`. Actions sit in a separate slot outside the quoted email. |
| FindingMarker, FindingList | `/minerva` | Number and state come from the app, and the state stands in words. A passed check has no colour. Summary and place accept plain strings and render through `/security`. |
| ReporterFeedbackCard | `/minerva` | Thanks, outcome, one recommendation, as three separate props |
| ActivityCalendar, ActivityDayCell | `/minerva` | Props accept team totals only. No prop takes an employee name. |
| SiteNav, SiteFooter | `/minerva` | Slots for links, language select and sign-in. No hard-coded routes. Below 1024px the sections are behind a menu button. |
| WeekCalendar | `/minerva` | The hour grid only; the app brings the toolbar. One day at a time where it is narrow. |
| TimeSlots | `/minerva` | Exactly one time. A full slot says so in more than colour. |
| StatCard | `/minerva` | Totals of teams. No employee name. |
| Insights | `/minerva` | One to four figures, each with an optional trend line and its words. No verdict. Totals of teams, no employee name. |
| MetricsRow | `/minerva` | Two to four figures, as a `<dl>`. Totals of teams, no employee name. |
| MetricsBar, MetricsList, MetricsComparison | `/minerva` | One value between landmarks. The list carries the information, the scale is hidden from screen readers. |
| WorkflowSteps | `/minerva` | An ordered list. States in words. |
| BottomNav | `/minerva` | Three to five places with labels. No hard-coded routes. |
| GridRails, SectionRule | `/minerva` | Lines and corner crosses, `aria-hidden` |
| InfoFlag | `/minerva` | "New lesson" and similar notes. Never a verdict. |

### 6.5 Icons and logo

- Icons: Lucide stays for good, and the owner's own icons may join it (owner's decision, 24 December 2026). 2px stroke with square ends, 16 or 20px, so both sets look alike. One component per icon, exported by name from `/icons`. List the ones you added in `THIRD-PARTY-NOTICES.md`. Decorative by default (`aria-hidden`), labelled when `label` is passed. Never import the whole icon set.
- **The logo is final** (owner's decision, 23 December 2026, ADR 0014). The masters are in `packages/ui/assets/logo/`: the mark (`minerva-mark-*`), a simplified small mark for 32px and below (`minerva-mark-small-*`), the lockup (`minerva-lockup-*`), the wordmark, an app tile, favicons and PNG sizes. Each SVG comes in ink, white and, where useful, `currentColor`.
- Ship `Logo` in `/brand` with the API `variant: 'full' | 'mark'`, `title`, `size`. `full` is the lockup, `mark` the mark alone. Build both from the `currentColor` SVGs, cleaned at build time (section 5.6), so the logo takes the text colour on both grounds. At 32px and below, `mark` uses the small mark (DESIGN.md, Logo). Do not draw an owl, shield or helmet.

### 6.6 Icon asset generator

One command turns a master file into every icon an app needs. A tested implementation, `generate-icons.ts`, comes with this spec. Move it to `packages/ui/src/cli/icons.ts`, wire it into the CLI, and port the test cases below. Keep its behaviour.

```bash
pnpm add -D --save-exact sharp
pnpm exec minerva-ui-lib icons --master mark.svg
pnpm exec minerva-ui-lib icons --master mark.svg --small mark-small.svg --profile outlook-addin
pnpm exec minerva-ui-lib icons --master mark.svg --check
```

| Option | Meaning | Default |
| --- | --- | --- |
| `--master` | SVG (preferred), or PNG of at least 1024px | required |
| `--small` | Simplified drawing for 32px and below | the master |
| `--out` | Output folder, inside the project only | `public` |
| `--background` | Fill behind icons that must be opaque | White |
| `--tile` | Paints a one-colour SVG white on a tile in this colour, for the home screen and installed apps ([ADR 0037](../adr/0037-app-icons-on-a-dark-tile.md)) | off |
| `--name` | App name in the manifest | `Minerva` |
| `--profile` | `app`, or `outlook-addin` for the extra sizes | `app` |
| `--check` | Change nothing, fail if icons are out of date | off |
| `--force` | Replace files the generator did not create | off |

| Output | Details |
| --- | --- |
| `favicon.svg` | Only with an SVG master. Adds one `<style>` rule that paints the artwork white under `prefers-color-scheme: dark`, so the mark stays visible on dark browser tabs (owner's decision, 23 December 2026, ADR 0017). |
| `favicon.ico` | 16, 32 and 48px in one file |
| `apple-touch-icon.png` | 180px, opaque, with padding |
| `icons/icon-192.png`, `icons/icon-512.png` | Transparent, purpose `any`. With `--tile`, a tile with round corners |
| `icons/maskable-512.png` | Opaque, artwork inside the central circle that is 80% of the width |
| `site.webmanifest` | Lists the icons, `display: browser` |
| `icons/outlook-*.png` | 16, 20, 24, 32, 40, 48, 64, 80 and 128px. Microsoft requires 16, 32 and 80 for buttons, 64 and 128 for the add-in entry. |

Rules:

- **`sharp` is an optional peer dependency** (`^0.35.0`). It has no install script but adds about 20 MB, so only projects that generate icons install it. Without it, the command explains what to install.
- **The master is checked, not repaired.** Scripts, event handlers, external references, embedded images, `<text>` and DOCTYPEs stop the run with a clear message, because `favicon.svg` is published as it is. Use the same `assertSafeSvg` function for the icons in 6.5.
- **`icons.lock.json`** in the project root stores hashes of the input and output. `--check` compares hashes and does not draw again, because pixels can differ slightly between operating systems. Commit the lock file and run `--check` in CI.
- No network request. No writing outside the project, links included.
- **This library uses it too.** `pnpm icons` builds the default Minerva icons into `templates/public`, and `init` copies them, so a new app has icons without `sharp`. Apps run the command only when they need their own icon. The masters are `assets/logo/minerva-mark-ink.svg`, with `assets/logo/minerva-mark-small-ink.svg` as `--small` and Ink as `--tile`.
- `init` adds the matching `<link>` tags to `index.html`. `doctor` reports missing icon files or tags.
- The Storybook icons page shows every generated file at real size on light and dark, with the maskable circle drawn over it.

Tests to port, all passing with the supplied script **[verified]**: SVG and PNG masters, a PNG that is too small, 11 hostile SVGs, exact dimensions, opaque and transparent outputs, three sizes in the `.ico`, a repeated run, `--check` after a changed or deleted file, refusal to replace foreign files, and refusal to write outside the project.

---

## 7. App foundation

Every factory returns a new instance. Nothing is created at import time.

| Export | Behaviour |
| --- | --- |
| `createI18n({ languages, fallback, resources })` | Uses `i18next.createInstance`. Library strings live in the `ui` namespace, app strings in `app`. Resources are bundled or lazily imported, never fetched from another origin. Unknown languages fall back. Sets `<html lang>`. English ships first. Missing keys fail tests. |
| `createRouter(routes, options)` | Wraps React Router's browser data router. Adds a root error page, a not-found page, scroll restoration, focus on the new page's heading, and document titles. |
| `createQueryClient(options)` | `staleTime` 30s. Retries twice on network errors and 5xx, never on 4xx, never for mutations. No persistence to browser storage. Error details go to a callback, never to the screen. |
| `createAppStore(name, initializer)` | Zustand factory. Devtools only in development. Registers the store for reset. Persistence is off by default and, when enabled, requires an explicit list of keys. |
| `resetClientState()` | Clears the query cache and every registered store. Apps call it at sign-out. |
| `MinervaProviders` | Composes CSPProvider (`disableStyleElements`), i18n, query, tooltip and toast, in that order, with an error boundary outside. Each part can be left out. |

**State rule for the docs:** data from the server belongs in React Query. Shareable view state belongs in the URL. Zustand holds only client state that several distant components need. `useState` covers the rest.

**Store rule:** never persist tokens, email content, or anything about a named employee.

---

## 8. Security by design

### 8.1 Threat model

Write `docs/security/threat-model.md` in Phase 0, before any component. MISSION.md requires one per application. Start from this table and extend it.

| Threat | Example | Main control |
| --- | --- | --- |
| Hostile email content reaches the UI | A subject line that looks like a Minerva button, or uses right-to-left characters to disguise a filename | `/security` components, plain-string props |
| Script injection | Markup in a translation or API response | React escaping, strict CSP, Trusted Types, lint rules |
| Malicious link | `javascript:` URL, open redirect after sign-in | `SafeLink`, `safeRedirectPath` |
| Clickjacking | The app framed by another site | `frame-ancestors` |
| Compromised dependency | A poisoned minor version | Section 8.5 |
| Compromised release | A stolen npm token or a hijacked workflow | Section 13 |
| Data left in the browser | The next user of a shared computer sees reports | `resetClientState`, no persistence |
| Secret in the bundle | A key in a `VITE_` variable | Build check in `/vite` |
| Exposure of individuals | An employee's name beside a result | Team-only props, documented rule |

### 8.2 Untrusted content

- `UntrustedText`: renders a string as text. Makes control, zero-width and bidirectional characters visible as labelled markers. Isolates direction with `<bdi>`. Truncates at a set length and says so.
- `UntrustedUrl`: shows a URL as **text, never as an anchor**. Emphasises the real host name, shows Punycode for non-ASCII hosts, and copies a defanged form (`hxxps://example[.]com`). It renders; it does not judge. Look-alike domains are reported by the backend (ADR 0026, which replaces ADR 0018).
- `UntrustedEmailAddress`: shows an email address as text, with a non-ASCII domain in Punycode and the same note. Hidden characters become markers. It does not judge either (owner's decision, 23 December 2026).
- `CompareCard`: shows an address, and below it the parts the author or the backend supplies. Only if the parts look exactly like the whole address does; otherwise the address alone. It never works out a part and does not judge (ticket #110).
- `CodeEditorView`: shows a whole text, such as raw headers, with line numbers. Each line goes through `UntrustedText`, without a way to switch it off. It says how much of a long line or text is missing. The backend names the lines to mark (ticket #112, ADR 0052).
- `HexView`: shows the bytes of a file as numbers and as printable ASCII, one page at a time. `fromUrl` and `fromBlob` get them from the app's own backend or from the device. The file name goes through `UntrustedText`. It names no file type. The app names the bytes to mark, and what they are ([spec 0004](0004-hex-view.md), tickets #113 and #168).
- `SafeLink`: for Minerva's own links. Allows `https:`, `mailto:` and same-origin paths. Anything else renders as text. External links get `rel="noopener noreferrer"`.
- `safeRedirectPath(input, fallback)`: accepts same-origin paths only. Rejects `//host`, `/\host`, encoded variants and control characters.

Write a hostile-input test file covering the other five, with at least 40 cases. `CompareCard`, `CodeEditorView` and `HexView` have their own, such as `compare-card.test.tsx`.

### 8.3 Content Security Policy

The production policy. `manifest-src` was added after the test below, because `default-src 'none'` would block `site.webmanifest`. A prototype with Button, Dialog, Drawer, Select, Combobox, Menu, Tooltip, Toast, ScrollArea and Slider ran under it in Chromium with zero violations, in preview and with Vite's dev server **[verified]**.

```
default-src 'none';
script-src 'self';
style-src 'self';
font-src 'self';
img-src 'self' data:;
connect-src 'self';
manifest-src 'self';
base-uri 'none';
form-action 'self';
frame-ancestors 'none';
require-trusted-types-for 'script'
```

- It holds only if `CSPProvider` has `disableStyleElements`, `build.assetsInlineLimit` is `0`, and the library's CSS supplies the scrollbar-hiding rules Base UI would have injected.
- **Development:** generate a nonce when the server starts, pass it to `html.cspNonce`, add it to `script-src` and `style-src`, and allow the local websocket in `connect-src`. Trusted Types stay on.
- Test in Firefox and WebKit too. `pnpm check:consumer` and `pnpm check:docs-csp` run in Chromium, Firefox and WebKit on every pull request (decided 23 December 2026).

### 8.4 Secure headers

Vite's headers apply **only to its dev and preview servers**. A built app is static files, and the web server must send the headers. The library therefore produces both.

`minerva-ui-lib/headers` is the single source. The build emits these files into the app's `dist-headers/` folder, outside the public folder:

- `security-headers.json`
- `nginx.conf` snippet
- `Caddyfile` snippet

Two parts came later ([ADR 0042](../adr/0042-header-profiles-by-kind-of-app.md), [spec 0003](0003-library-header-profiles.md)): the profile `self-contained`, for sites that load nothing from elsewhere, and a `_headers` file for Cloudflare.

| Header | `app` profile | `outlook-addin` profile |
| --- | --- | --- |
| Content-Security-Policy | as above | see below |
| X-Frame-Options | `DENY` | **omitted**, since Outlook frames the add-in |
| Strict-Transport-Security | `max-age=63072000; includeSubDomains`, production only | same |
| X-Content-Type-Options | `nosniff` | same |
| Referrer-Policy | `no-referrer` | same |
| Permissions-Policy | camera, microphone, geolocation, payment, usb all off | same |
| Cross-Origin-Opener-Policy | `same-origin` | omitted |
| Cross-Origin-Resource-Policy | `same-origin` | test in Outlook first |

**`outlook-addin` profile [unverified].** The add-in runs in a frame inside Outlook on the web and loads Office.js from Microsoft. Start with `frame-ancestors https://outlook.office.com https://outlook.office365.com https://outlook.live.com` and `script-src 'self' https://appsforoffice.microsoft.com`. Self-hosted Exchange customers have their own address, so `frameAncestors` must be configurable. Begin with Trusted Types off. Test in real Outlook clients before calling it supported.

`connectSrc`, `imgSrc` and `frameAncestors` accept extra origins. The configuration **throws** on `*`, `unsafe-inline`, `unsafe-eval`, and plain `http:` outside localhost.

### 8.5 Dependencies

`pnpm-workspace.yaml`, for this repo and written by `init` for apps:

```yaml
saveExact: true                # pnpm add writes 1.2.3, not ^1.2.3
minimumReleaseAge: 4320        # 3 days, the pnpm default is 1
blockExoticSubdeps: true
strictDepBuilds: true
trustPolicy: no-downgrade
minimumReleaseAgeExclude:
  - 'minerva-ui-lib'                # in apps only, so our own releases install at once
```

An app that uses npm gets the same in `.npmrc` ([ADR 0040](../adr/0040-support-npm-in-apps.md)): `save-exact`, `min-release-age=3`, `allow-git=root`, `allow-remote=root`, `strict-allow-scripts=true`. npm has no counterpart to `trustPolicy`.

- Commit the lockfile. CI installs with a frozen lockfile.
- Approve install scripts package by package. Expect none for the runtime dependencies.
- Weekly grouped updates through Dependabot. `pnpm audit` in CI (section 8.6).
- No runtime dependency may make network requests or send telemetry.

### 8.6 Security pipeline and repository rules

These files are supplied. Keep them, and extend them only with a reason in the pull request.

| File | Purpose |
| --- | --- |
| `SECURITY.md` | Private reporting, response targets, scope |
| `.github/workflows/security.yml` | Runs on every push, every pull request and daily |
| `.github/dependabot.yml` | Security updates at once, version updates weekly and after a cooldown |
| `.github/CODEOWNERS` | Owners, with security-critical paths listed separately |
| `.github/pull_request_template.md` | Summary, what the owner has to do, original task, work done, proof, risk |
| `.github/ISSUE_TEMPLATE/` | Forms for bugs and tasks. Numbered requirements carry over into the pull request. |
| `docs/specs/TEMPLATE.md` | Feature spec with requirement IDs |
| `docs/adr/0000-template.md` | Architecture decision record |

| Job | Finds | Blocks on |
| --- | --- | --- |
| Code | Unsafe code in TypeScript and in workflows, with CodeQL | Set in the branch rules |
| Dependencies | Versions that are not pinned. Known vulnerabilities in the lockfile, with `pnpm audit`. | Any loose version. Moderate for shipped packages, high for development tools. |
| New dependencies | Vulnerable packages added by a pull request | Moderate |
| Workflows | Unsafe GitHub Actions, with zizmor | Any finding |
| Security | Combines the four. **Require this one in the branch rules.** | Any failure above |

- **Third-party actions are a risk themselves.** In March 2026 attackers moved the version tags of a widely used scanner action to malicious code. Workflows pinned to a commit were not affected. So: few actions, each pinned to a full commit SHA with the version as a comment, and no new one without the owner's approval. Dependabot keeps the pins current.
- The security workflow has no secrets and never installs packages. Never use `pull_request_target`.
- **Check the dependency graph after the first push.** pnpm 12 can write two YAML documents into its lockfile, and some tools read only the first. If the graph under Insights is missing packages, the "New dependencies" job and Dependabot alerts see nothing. `pnpm audit` reads the lockfile itself **[verified]**, so never remove it.
- **An urgent fix can be younger than `minimumReleaseAge`.** Add that exact version to `minimumReleaseAgeExclude`, name the advisory in a comment, and remove the entry later. Never lower the general limit.
- An accepted vulnerability needs an ADR with the reason and an end date.
- The files passed zizmor in its pedantic mode and GitHub's schemas **[verified]**. The workflow itself has not run on GitHub yet **[unverified]**.

**Decision records.** In Phase 0, write one ADR for each decision in section 2, plus the provisional colours, with the evidence from this spec. Later decisions follow the same path: a spec when the work is large or risky, an ADR when the choice is hard to reverse.

### 8.7 Pinned versions

| What | How it is pinned |
| --- | --- |
| `dependencies`, `devDependencies`, catalog, overrides | Exact version, such as `1.10.0` |
| Everything those bring along | `pnpm-lock.yaml`, committed. CI uses `--frozen-lockfile`. |
| pnpm | Exact `packageManager` |
| Node.js | Exact version in `.node-version`, used by CI. `engines` and `devEngines` state the minimum. |
| GitHub Actions | Full commit SHA. Runner images by version, never `-latest`. |
| Tools run once, such as the shadcn CLI | Exact version in the command |
| Container images in workflows | Version tag plus full `sha256` digest |
| Test browser | Comes with the pinned Playwright version. In CI, with Playwright's image of the same version (ADR 0027). |
| `peerDependencies` | **Range with an upper limit** |

**Why peer dependencies stay ranges.** They install nothing in an app that declares its own versions. They only say what the library works with. If the library demanded exactly React 19.3.1, an app on 19.3.2 would get a conflict, and every React patch would need a library release first. Apps still pin exactly, because `init` writes exact versions.

**The cost.** The library's own `dependencies` are exact too, so apps receive a fix in Base UI only through a new library release. Therefore: release a patch within 3 working days after a security update to a shipped package, and at once for a critical one. Until then an app can use `overrides` in its `pnpm-workspace.yaml`, with an exact version. The security guide explains how.

**Enforcement.** `scripts/check-pinned.mjs` is supplied and runs in the security workflow. It checks manifests, catalog, overrides, actions, runners and the lockfile. In a test it found all 12 planted problems and accepted exact versions, `workspace:` and `catalog:` **[verified]**. Dependabot raises the pins, so pinned does not mean outdated.

---

## 9. Shared configuration

### Vite: `defineMinervaConfig(options)`

```ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig({
  profile: 'app',                 // or 'self-contained', 'outlook-addin'
  connectSrc: [],                 // extra API origins
})
```

It returns a normal Vite config and accepts `overrides`, merged last. If an override removes a security header or enables asset inlining, print a warning that names the setting. It must:

- register React and Tailwind
- apply section 8.3 and 8.4 to dev and preview, and emit the deploy files
- bind to localhost with `strictPort`
- set `assetsInlineLimit: 0` and `sourcemap: 'hidden'`
- deduplicate React, router, query, zustand and i18next
- **fail the build** if a `VITE_` variable name contains `SECRET`, `TOKEN`, `PASSWORD` or `PRIVATE`

### Vitest: `defineMinervaTestConfig()`

Two projects: `unit` in Node for `*.test.ts`, and `browser` in Chromium through Playwright for `*.test.tsx` (ADR 0030). Setup fails a test on `console.error`, on an unhandled `fetch` or `XMLHttpRequest`, and on a missing translation key.

### TypeScript

`tsconfig/app.json` sets `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `noEmit`. Extending it from the package works **[verified]**.

### Biome

Extending `minerva-ui-lib/biome` works **[verified]**. The file is `configs/biome-preset.json`, because Biome takes any `biome.json` in the repository for a second root configuration. Turn on the recommended set, then set these to `error`: `noDangerouslySetInnerHtml`, `noBlankTarget`, `noGlobalEval`, `noScriptUrl`, `noSecrets`, all accessibility rules, `noExplicitAny`, `noFloatingPromises`, `useImportType`. Also:

- `noRestrictedImports`: block `lucide-react`, `@base-ui/react` and `sonner` in apps, pointing to the library's export. `@base-ui/react` is allowed in `src/components/custom/` (section 10.3), where the app declares it as its own dependency
- `noRestrictedGlobals`: block `localStorage` and `sessionStorage`, pointing to `createAppStore`

Confirm each rule's current group with `biome explain <rule>`.

---

## 10. Docs that install with the package

Everything needed to use the library works offline, in the version that is installed.

| Shipped in the package | For |
| --- | --- |
| `docs/index.md` and guides: getting started, grounds, tokens, forms, i18n, routing, server state, stores, security, deployment headers, writing style | People and agents |
| `docs/components/<name>.md`, in the structure from 10.3 | People and agents |
| `docs/agents.md`: starting point for agents | Agents |
| `docs/adapting.md`: how to adapt components, step by step | People and agents |
| `manifest.json`: every component and token, generated | Agents and tools |
| `skills/minerva-ui-lib/SKILL.md` | Coding agents |
| Release notes with migration steps: not in the package, on GitHub from `docs/releases/` | Both |

- pnpm 12.11 and newer finds `skills/<name>/SKILL.md` in direct dependencies and links it into `.claude/skills` **after** the user runs `pnpm approve minerva-ui-lib`. pnpm lists the skill as awaiting approval on install **[verified]**.
- Keep `SKILL.md` under 200 lines: hard rules, an import map, and pointers to `docs/`.
- Generate props tables from the TypeScript source. CI fails if they are stale.
- Extract every code example in `docs/` and type-check it in CI.
- The "writing style" guide covers tone from `DESIGN.md`: finding, reason, next step. No alarm, no blame.

### 10.1 Storybook

Storybook (`apps/docs`) is the workshop, the visual reference, the test bench and the public docs site. The prototype built with Storybook 11, read props through TypeScript 7.1, and ran stories as Vitest browser tests with axe **[verified]**.

**Sidebar structure**

| Section | Contents |
| --- | --- |
| **Start** | What Minerva UI is, installing, the two grounds, writing style |
| **Guides** | The other guides that ship with the package: adapting, forms, tokens, routing, data, stores, languages, contrast themes and printing, testing, security, deployment headers, Cloudflare |
| **Foundations** | Colours, typography, spacing, radius, shadows, surfaces and elevation, focus rings, motion, icons, logo |
| **Components** | Section 6.3, one page each: variants, states, props, keyboard use, do and don't |
| **Minerva** | Section 6.4 |
| **Patterns** | Several components together, but no whole page: form with validation, confirm and undo, loading, empty and error state, table with row actions, chart forms, states, blocks |
| **Views** | Whole pages, in groups: Report, Inspect, Respond, Understand, Educate, Settings, Website and App |
| **Security** | The parts of `/security` with hostile sample input |
| **Hooks** | One page for each group, with a demo for every hook |

**Foundations are generated from the token source, never typed by hand.** Each entry shows a live sample, token name, CSS variable, Tailwind class, value and role. Colour entries add the contrast against each surface they are used on. Typography shows every role in its real font, weight and line height. The icon page is searchable. A token without an entry fails CI.

**Views** show how the parts fit together, in the application layout ([ADR 0034](../adr/0034-application-and-website-layouts.md)). The Outlook task pane has no layout of its own. The group "Website" shows the website layout. The first ones were:

| View | Shows |
| --- | --- |
| Report an email | One primary button, short confirmation |
| Outlook task pane | The same flow at 320px |
| Inspect an email | Email frame, findings, suggested and alternative action, undo |
| Quarantine list | Table, filters, empty and loading states |
| Release an email | Decision with consequences and undo |
| Reporter feedback | Thanks, outcome, one recommendation |
| Team overview | Calendar and team totals, no names |
| Lesson | Topic tiles, numbered steps |
| Connector settings | Toggles with written state, form errors |

Rules for views:

- They are examples, not a product. They live in `apps/docs`, are **not exported**, and the package contains none of their code.
- Build them from public exports only. If a view needs a workaround, the library is missing something, so report it.
- MISSION.md marks Respond, Understand and Educate as planned. The titles of the views don't repeat it (decided by the owner, 26 December 2026).
- Invented people and `example.com` addresses only. At least one Inspect story uses a hostile email: bidirectional characters, a look-alike domain, and markup in the subject.
- Use the real providers with in-memory data. No network calls.

**Setup**

- Toolbar: ground, language, viewport (320, 768, 1280), reduced motion. Every story works on both grounds. One that needs a fixed ground says so, and the switch respects that.
- Addons: `docs`, `a11y`, `vitest` only. Ask before adding another.
- `core.disableTelemetry: true`. No cloud service: screenshots stay in the repo or CI.
- Every story is a test. Interactions go in `play` functions. The a11y addon runs with `test: 'error'`.
- In MDX, leave a blank line after the imports, or Storybook cannot index the file **[verified]**.
- CI builds Storybook on each pull request, but attaches nothing until the owner asks (owner's decision, 23 December 2026). The owner's Cloudflare build publishes the main branch (section 10.2).

### 10.2 Hosting on Cloudflare Workers

**The owner sets up and runs the deployment in the Cloudflare dashboard.** This repository contains no deployment: no deploy workflow, no `wrangler.jsonc`, no Wrangler dependency, no Cloudflare token. Do not add any of them.

The repository's side of the contract:

| What | Value |
| --- | --- |
| Build command, from the repository root | `pnpm build:docs` |
| Output folder | `apps/docs/storybook-static` |
| Security headers | `_headers` in the output folder, written by the build command |
| Versions | `.node-version` and an exact `packageManager` in the root. Cloudflare's build reads both. |

`pnpm build:docs` must work on its own after `pnpm install`, without secrets or build variables. Do not rename the command or the folder without telling the owner, because the dashboard refers to them.

**Headers.** Storybook's HTML contains inline scripts, five in the prototype, so the app policy from 8.3 blanks the page. **Do not solve this with `unsafe-inline` for scripts.** As the last step of `pnpm build:docs`, a script hashes every inline script in `index.html` and `iframe.html` and writes `storybook-static/_headers`. Storybook then ran in Cloudflare's local runtime with zero violations **[verified]**.

```
/*
  Content-Security-Policy: default-src 'none'; script-src 'self' <sha256 hashes>; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=63072000
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

- `style-src 'unsafe-inline'` and `frame-ancestors 'self'` are exceptions **for this site only**, because Storybook injects styles and frames its own preview. They must never reach `minerva-ui-lib/headers`.
- Leave `Cache-Control` at Cloudflare's default (`max-age=0, must-revalidate`), also for the hashed files in `/assets/*`. A rule in `_headers` applies to a 404 as well. With a long, immutable lifetime, Chrome keeps a file that was missing during a deploy as missing, even after a reload. (Changed 23 December 2026: it happened on the live site.)
- A header line may have at most 2,000 characters. The script fails if the policy gets longer.
- The strict production policy is still proven in `apps/consumer`, not here.

**Content of a public site**

- Every view shows a "Demo, invented data" label. No view asks for a password or sends anything.
- No secrets, internal addresses or real emails. CI scans the built folder.
- Show the version and commit in the sidebar. `main` can be ahead of npm, so add "Unreleased" when it is.

**Shared parent domain.** Other Minerva sites may run under `mnrv.cc`. Browsers treat them as the same site, so a flaw in one can affect the others. The security guide must tell apps to use `__Host-` cookies and never set `Domain=mnrv.cc`. This site sets no cookies.

### 10.3 Usable by people and agents

One source feeds both. People read it in Storybook, agents read the same Markdown and a generated index in the installed package. Never write a separate version for agents, because the two would drift apart.

**How each reader finds the way**

| Reader | Starts at | Then |
| --- | --- | --- |
| Person using the library | Storybook, "Start" | Component page, pattern or view |
| Agent in an app | `AGENTS.md`, written by `init` | `manifest.json`, then `docs/components/<name>.md` |
| Person or agent changing the library | The root `AGENTS.md`, then the guide in `docs/guides/` that fits the task | Component source, its story and test, ADRs |

- **`AGENTS.md` in the app** is a short pointer to `node_modules/minerva-ui-lib/docs/agents.md`. That file has at most 40 lines: where the docs are, the hard rules, and the commands to check work. It works with any agent, even when nobody approved the skill. `init` creates it only in a project that has no agent instructions yet (rules below).
- **`manifest.json`**, exported as `minerva-ui-lib/manifest.json`, is generated from the source. For each component: name, import path, one-line purpose, "use when", "use instead", allowed grounds, parts, props with types and defaults, data attributes, docs path and Storybook link. For each token: name, class, value, role. CI fails if it is stale.

**Existing agent instructions belong to the project. Never change them.**

- `init` first looks in the project root for `AGENTS.md`, `AGENT.md`, `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md`, ignoring upper and lower case. Links count as existing files.
- If one exists, `init` does not overwrite, append to, rename or move it, and does not create a second one beside it. **`--force` does not change this.** No other command touches these files either.
- Instead it prints one line to add by hand: `For UI work, read node_modules/minerva-ui-lib/docs/agents.md first.` The same line is in the getting started guide.
- The full text ships as `docs/agents.md` in the package. A created `AGENTS.md` only points to it, so it never needs an update and belongs to the project from then on.
- `doctor` may mention that no pointer was found, as a note. It never fails because of it.
- Tests: each file name, different upper and lower case, a link, with and without `--force`. Compare the file byte for byte before and after.

**Every component page answers the same questions, in this order:** What is it for? When should I use something else? How do I import it? What is the smallest working example? Which parts, props and states exist? **How do I adapt it?** What must stay as it is, and why? How does it work with a keyboard and a screen reader?

**The adaptation guide** (`docs/adapting.md`) gives one path. Use the first step that solves the problem.

| Step | Do | Example |
| --- | --- | --- |
| 1. Configure | Use an existing prop or variant | `variant="secondary"` |
| 2. Place | Use `className` for layout only | `className="mt-6 w-full"` |
| 3. Compose | Combine or leave out parts, or use `render` | A dialog without a footer |
| 4. Wrap | Build an app component from library parts, in `src/components/` | `ReleaseEmailDialog` |
| 5. Build in the app | If no part fits: new component from tokens and Base UI, in `src/components/custom/`, plus an issue | The Biome preset allows `@base-ui/react` only in this folder |
| 6. Change the library | When a second app needs it: issue, spec if large, pull request | New variant or component |

Not allowed at any step, each with its reason in the guide: hex values or arbitrary colours, copying files out of `node_modules`, imports from paths that are not exported, overriding focus styles, and opening up the components from section 8.2.

**Changing the library** is covered by recipes in `docs/guides/`: add a variant, add a component, change a token, add an icon, add a language, update a component from shadcn. Each lists the files to touch, the commands to run and the proof the pull request needs. Comments in the source explain why, not what, above all where security or accessibility requires unusual code.

**Error messages teach.** Development errors and `doctor` say what is wrong, why it matters and what to do, with the docs path.

**Shipped instructions are part of the attack surface.** Agents act on `AGENTS.md`, the skill and the docs. Changes to them need an owner's review. They must never tell an agent to switch off a check, run a remote script, or send data anywhere.

**Test it, do not assume it.** In Phase 7, run these five tasks in a fresh app: a form with validation, an undo toast after an action, a hostile email shown safely, a wrapped component from step 4, and a request that belongs in step 6.

- **Agents:** a new session that has only the installed package, no access to this repository, three runs per task.
- **People:** one developer who has not worked on the library, using only Storybook. **Skipped** (owner's decision, 24 December 2026): the owner will use the library in an existing app instead, and what is missing there becomes an issue.

A run passes if the result type-checks, passes lint and axe, uses only public exports and tokens, and picked the right adaptation step. At least 13 of 15 agent runs must pass. Every failure is treated as a docs or API problem first. Keep the tasks in `apps/consumer/evals/` and repeat them before each minor release.

---

## 11. Installing in an app

```bash
pnpm init
pnpm add --save-exact minerva-ui-lib
pnpm exec minerva-ui-lib init
pnpm clean --lockfile
pnpm install
```

`pnpm clean --lockfile` was added on 24 December 2026. `pnpm add` installs the newest peers under pnpm's default age of one day, and `init` then asks for three. pnpm refuses a lockfile with anything younger, so a new app writes it again. `init` prints the step only when it applies.

**With npm** the same works ([ADR 0040](../adr/0040-support-npm-in-apps.md)). pnpm stays the recommendation and the default. `init`, `doctor`, `check` and `icons` find out which one the app uses, and name its commands.

**Why `init` exists [verified].** After `pnpm add minerva-ui-lib` alone, pnpm installs all peer packages, and `vite`, `vitest`, `tsc` and `biome` run. But the app's own code **cannot import `react`, `react-router` or `zustand`**, because pnpm exposes only declared dependencies. `init` declares them, so versions are also visible to the lockfile and update tools.

`minerva-ui-lib init`:

- adds the peer packages to `package.json` with **exact versions**: the set this library release was tested with, shipped as `tested-versions.json`. It also writes `.node-version`, `packageManager`, `saveExact: true` and the pin check. A package the app already declares keeps its version, unless it is a range. Then `init` prints the exact version to use.
- writes `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`, `biome.json`, `pnpm-workspace.yaml` or `.npmrc`, `index.html`, `src/main.tsx`, `src/app.css`, `AGENTS.md` if the project has no agent instructions, the default icons and web manifest, one example route, one test, and scripts
- accepts `--profile app|outlook-addin`, `--dry-run` and `--force`
- **never overwrites** an existing file without `--force`, and prints what it skipped. One exception: it adds the safety rules that an existing `pnpm-workspace.yaml` or `.npmrc` lacks, and changes no value the app set. Agent instruction files such as `AGENTS.md` are never overwritten, **not even with `--force`** (section 10.3)
- makes no network request, starts no other process, and writes only inside the current folder. It refuses to follow links that lead outside it.

**Watch the name.** `minerva-ui`, without `-lib`, is someone else's npm package. Always write the full name `minerva-ui-lib`. The command has the same name as the package, so `npx` and `pnpm dlx` can't resolve it to a stranger's code. Document `pnpm exec`, which runs the installed version. Put this warning in the README, and have `doctor` flag `minerva-ui` in a `package.json`.

`minerva-ui-lib doctor` reports, and never changes: version drift from the peer ranges, versions that are not pinned, a missing lockfile, missing or weaker safety rules of pnpm or npm, duplicate copies of React or i18next, a missing CSS import, weakened headers, disabled security rules, and names from before 1.0.0 that no longer work, with file and line. It exits non-zero on a problem, so apps can run it in CI.

### 11.1 Prerequisite check

A script tells people what to install or update before they run into an unclear error. A tested implementation, `check-prerequisites.cjs`, comes with this spec. Keep one copy, in `packages/ui/bin/`, and use it everywhere.

| Where | Command | Profile |
| --- | --- | --- |
| This repository | `node packages/ui/bin/check-prerequisites.cjs --profile repo` | Node, pnpm, git, installed packages, Playwright's Chromium |
| Before a release | same, with `--profile release` | Node, pnpm, git, npm 11.15 or newer |
| An app | `pnpm exec minerva-ui-lib check` | Node, pnpm or npm, git |

`sharp` is listed as optional. `--json` gives the same result for tools and agents. The exit code is 0 when ready, 1 when something is missing or too old, 2 for wrong usage.

| Tool | Required | Recommended |
| --- | --- | --- |
| Node.js | 26.0.0 | 26.13.0, the first LTS release |
| pnpm | 12.0.0 | 12.11.0, links the agent skill |
| npm, for releases | 11.15.0 | |
| npm, in an app that uses it | 11.17.0, the first with every safety rule | |
| git | 2.30.0 | |

Rules:

- **It only gives hints.** It never installs, changes or downloads anything.
- **It must run on old Node versions**, or it can't report them. Keep it CommonJS, without dependencies and without modern syntax. Exempt this one file from the Biome rules that conflict, not from the security rules.
- For the same reason, the package's `bin` entry is a small `.cjs` file. It checks the Node version first and only then loads the real CLI.
- Hints fit the computer: nvm, fnm, Volta, mise, asdf, Homebrew, winget, or the download page.
- `init` runs the check first and stops if it fails. `doctor` includes the result.
- Run it at the start of CI. A test compares its minimum versions with `engines` and `devEngines`, so they can't drift apart.
- Do not run it from `preinstall`. The published package has no install scripts (D5).

Port these tests, which pass with the supplied script on Linux **[verified]**: Node 10, 14, 24 and 26, missing and outdated tools, pre-release versions, an empty folder, all five version managers, JSON output and exit codes. Test macOS and Windows hints on real machines **[unverified]**.

---

## 12. Quality gates

| Gate | Check |
| --- | --- |
| Types | `tsc --noEmit` on every package |
| Lint and format | `biome ci .` |
| Links | Every link to a file or heading of this repository leads somewhere, and every picture is used (`pnpm check:links`) |
| Unit | Tokens, `cn`, security helpers, factories, CLI. At least 90% line coverage in `security/`, `app/` and `cli/`. |
| Browser | Every story runs as a test: render, keyboard, axe. Chromium on each PR, Firefox and WebKit nightly (`stories.yml`). |
| CSP | The consumer app opens every overlay under the production policy. Any violation fails. |
| Visual | Ten screens are compared with their pictures, pixel by pixel, in CI's container (`pnpm check:pictures`, [ADR 0061](../adr/0061-compare-ten-screens-in-ci.md)). Not every story, as first planned ([ADR 0038](../adr/0038-no-screenshot-gate-before-1-0.md)) |
| Storybook | Builds without errors and runs with zero CSP violations. The test serves the output folder with a small local server that applies the generated `_headers`. Every public component has a story, every token a Foundations entry. |
| Contrast | A script checks every text and surface token pair. Only the pairs in `contrast-exceptions.json` may fail. |
| Package | `publint`, `attw`, `knip`, and a snapshot of the tarball's file list (`packages/ui/package-files.txt`) |
| Secrets | No key or token in the built Storybook or the built package |
| Tree shaking | `apps/consumer/scripts/size.ts`, see below. It replaces `size-limit` (ADR 0038). |
| Consumer | Pack, install in an empty folder, run section 11, then type-check, lint, test and build |

**Size budgets (gzip, excluding React, which measured 68 KB):**

| Import | Budget |
| --- | --- |
| Button only | 17 KB (prototype: 12.3 KB; raised from 15 KB by the owner, 23 December 2026) |
| Button and Dialog | 40 KB (raised from 35 KB by the owner, 23 December 2026) |
| `MinervaProviders` with i18n and query | 85 KB (raised from 45 KB by the owner, 23 December 2026, ADR 0030, from 62 KB on 24 December 2026, for German and Spanish, from 64 KB on 26 December 2026, for the words of the new components, and from 68 KB on 1 January 2027, for French, Dutch and Portuguese, with room for more) |
| CSS for the consumer app | 25 KB |

If a budget proves wrong after an honest attempt, report the measured number and the cause. Do not raise it yourself.

---

## 13. Versioning and release

- Semantic versioning, with one file of release notes for each version in `docs/releases/` ([ADR 0036](../adr/0036-release-notes-and-tags.md)). Below 1.0, breaking changes go in a minor version with a migration note. From 1.0.0 on, every change to the package is a release.
- Breaking changes include: a removed export, a renamed token, a stricter header, a raised peer range. What is promised, and what is not: [ADR 0057](../adr/0057-what-is-public.md).

**Release flow (GitHub Actions):**

1. A pull request raises the version and adds `docs/releases/vX.Y.Z.md`. The owner merges it.
2. The tag `vX.Y.Z` on that commit starts `release.yml` **[built]**. It runs every gate and packs one tarball in a job **without** publish rights. A second job publishes the notes as the GitHub release, with the tarball, its checksum and the SBOM ([ADR 0039](../adr/0039-stage-on-npm-from-the-release-workflow.md)).
3. A third job, in the protected `npm-release` environment, downloads that exact tarball and runs `npm stage publish` with `id-token: write` **[verified with 0.1.1]**. It is skipped for the first version.
4. A maintainer inspects the staged package and approves it with 2FA. Only then does it go live.

**Requirements:**

- npm trusted publishing through OIDC. No npm token in GitHub at all.
- The trusted publisher may **only stage**, not publish directly.
- npm CLI 11.15.0 or newer, GitHub-hosted runners, and `repository.url` matching the repo exactly.
- A public repository, so npm attaches provenance automatically.
- Every action pinned to a full commit SHA. Default workflow permissions `contents: read`. No `pull_request_target`. **No dependency cache in the release workflow.**
- An SBOM attached to each GitHub release.

The trusted publisher is set up in the settings of a package that exists. The owner publishes the first version by hand: [Publishing on npm](../releases/PUBLISHING.md).

---

## 14. Build plan

| Phase | Deliver | Gate |
| --- | --- | --- |
| **0. Ground work** | Repo, workspace, toolchain, CI skeleton, `AGENTS.md`, supplied security files in place, ADRs for section 2, threat model, `OPEN-QUESTIONS.md` | Empty package builds. CI and the security workflow are green. The dependency graph lists the packages. Threat model is ready for review. |
| **1. Tokens** | Token source, generated CSS, fonts, both grounds, `cn`, Storybook with the Foundations section | Contrast script passes with exactly the seven listed exceptions. `p-4` is 16px. `cn('text-label text-white')` keeps both classes. |
| **2. Vertical slice** | Button, Dialog, Field and Input, with stories, tests, docs. `/vite`, `/headers`, tsconfig and Biome presets. Consumer app. `pnpm build:docs` with generated headers. | Consumer app installs the tarball and runs under the full CSP with zero violations. Button is within budget. |
| **3. Security module** | `/security` with hostile-input tests | All cases pass |
| **4. Base components** | Section 6.3, in the order Forms, Overlays, Navigation, Data, Feedback, Layout | Every component meets 6.1 |
| **5. App foundation** | Section 7, `/vitest` preset | Consumer app uses every factory. `resetClientState` test passes. |
| **6. Minerva components and views** | Section 6.4, icons, logo slot, and the patterns and views from 10.1 | Stories test the measurements. Every view passes axe at 320px and 1280px. |
| **7. CLI and docs** | `check`, `init`, `doctor`, `icons`, Markdown docs, skill, remaining Storybook pages, the toolbar switches for language and reduced motion (10.1) | Section 11 works in an empty folder. The icon tests from 6.6 pass on Linux, macOS and Windows. At least 13 of 15 agent runs from 10.3 pass, and one new developer completes the tasks (skipped by the owner, see 10.3). Every example type-checks. |
| **8. Release readiness** | npm staging in `release.yml`, with the flow and requirements of section 13 (`e-ink-ui-lib` has a working example), SBOM, release notes, `0.1.0` tarball | Every gate in section 12 passes. A person has the publish checklist: publish the first version by hand, set up the trusted publisher that may only stage, create the protected `npm-release` environment. |

**Stop for the owner's review after Phases 0, 2 and 8.** Phase 2 matters most: it proves the packaging, CSS, CSP and build together while changes are still cheap.

At each stop, report: what was built, gate results with real numbers, anything that deviates from this spec and why, and open questions.

---

## 15. Decisions and open questions

**Decided by the owner on 22 December 2026:** package name `minerva-ui-lib`, licence MIT, the original colours unchanged for now (replaced on 24 December 2026, section 5.2), fonts, icons, SVGs and CSS supplied by the owner (section 5.6), Storybook public at `minerva-ui.mnrv.cc` on Cloudflare Workers, deployed from the Cloudflare dashboard (section 10.2).

Also decided: Node.js 26 or newer.

Continue with the default on these unless the owner says otherwise.

| # | Question | Default |
| --- | --- | --- |
| Q1 | Are the gap values in 5.3 accepted? | Decided 23 December 2026 at the Phase 2 stop: accepted, with a red invalid field and shadcn's hover and press (ADR 0023), and a red destructive button (ADR 0024) |
| Q2 | Languages at launch | English, with the structure ready for more |
| Q3 | Logo | Decided 23 December 2026: final, in `packages/ui/assets/logo/` (section 6.5, ADR 0014) |
| Q4 | Code host | GitHub |
| Q5 | Copyright name in `LICENSE` | Decided 23 December 2026: the owner's name, as `LICENSE` states |
| Q6 | Final values for the seven colours in 5.2 | Decided 24 December 2026: [ADR 0032](../adr/0032-colours-that-pass-aa.md) |

---

## References

- shadcn on Base UI: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
- Base UI CSPProvider: https://base-ui.com/react/utils/csp-provider
- TypeScript 7.1: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/
- Storybook with TypeScript 7: https://storybook.js.org/docs/configure/integration/typescript
- Reach UI philosophy: https://gist.github.com/ryanflorence/e5c794e6093d16a69fa88d2112a292f7
- pnpm supply-chain settings: https://pnpm.io/supply-chain-security
- pnpm agent skills: https://pnpm.io/blog/releases/12.11.0
- Workers static assets headers: https://developers.cloudflare.com/workers/static-assets/headers/
- npm trusted publishing: https://docs.npmjs.com/trusted-publishers
- npm staged publishing: https://docs.npmjs.com/cli/v11/commands/npm-stage

[^design-md]: Google Labs: the DESIGN.md format
[^reach-ui]: Ryan Florence: Reach UI philosophy
