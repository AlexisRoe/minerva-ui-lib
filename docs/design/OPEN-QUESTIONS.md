# Open questions

Questions for the owner. Each has a default, which the build uses until the owner decides (spec section 0, rule 3). When one is decided, move it to "Decided" with the date, and write an ADR if it is hard to reverse.

## Assets inventory (spec section 5.6)

**Present in `packages/ui/assets/`:**

| Path | Content | Notes |
| --- | --- | --- |
| `fonts/Cal_Sans/` | `CalSans-Regular.ttf` (99 KB), `OFL.txt` | Static font, no GEOM or weight axis. No longer used ([ADR 0013](../adr/0013-inter-replaces-cal-sans-for-display.md)). Remove it whenever you like. It is never published. |
| `fonts/Inter/` | Variable roman and italic (`opsz` 14–32, `wght` 100–900), 54 static files, `OFL.txt`, `README.txt` | The roman variable file alone is 854 KB as TTF. The 200 KB Latin budget (spec 5.5) needs subsetting to `latin` and `latin-ext`. |
| `fonts/Roboto_Mono/` | Variable roman and italic (`wght` 100–700), 14 static files, `OFL.txt`, `README.txt` | Only 600 is used (DESIGN.md). |
| `css/fonts.css` | Two `@font-face` rules (Cal Sans removed 23 December 2026) | Points to renamed files (`Inter-Variable.ttf`, `RobotoMono-Variable.ttf`) that do not exist. Used as input only. |
| `css/variables.css` | `:root` tokens | Identical to the DESIGN.md "CSS Custom Properties" block. |
| `css/theme.css` | Tailwind `@theme` | Identical to the DESIGN.md "Tailwind v4" block, so it carries the four problems in spec 5.1. Not imported directly. |
| `tokens/tokens.json` | A subset: 18 colours, fonts, radius, spacing, layout notes | All 18 colours match DESIGN.md. Not used as the token source. DESIGN.md is. |
| `logo/` | Mark, small mark, lockup and wordmark SVGs (ink, white, `currentColor`), app tile, `favicon.svg`, `favicon.ico`, PNGs from 16 to 2048px, two Open Graph images | Final ([ADR 0014](../adr/0014-final-logo-in-assets.md)). Moved here from `packages/icons/` on 23 December 2026. |

**Missing:**

| Expected | Effect |
| --- | --- |
| `assets/icons/`, the owner's interface icons | Every interface icon comes from Lucide (spec 6.5). The added icons are listed when they are used. |
| `assets/svg/`, other SVGs | None needed so far. |

No value in the supplied CSS differs from DESIGN.md.

## Gaps filled by the spec (section 5.3), for review

The spec fills these gaps in DESIGN.md. They are provisional: in use now, decided by the owner at the Phase 2 stop after seeing them in Button, Dialog and Field (decision of 23 December 2026, spec section 15, Q1).

| Gap | Value used |
| --- | --- |
| Focus ring on Paper | 2px Ink outline, 2px offset, on `:focus-visible` |
| Toggle on-state and knob | Track Ink, knob white. Always paired with a written state. |
| Invalid field | 2px Ink ring, an icon, and a message starting with "Check this:" linked by `aria-describedby` |
| Destructive action | The normal primary button, inside an Alert Dialog that names the consequence. No red. |
| Disabled | 50% opacity with a written reason nearby. Prefer an explained, enabled control. |
| Hover and active | One surface step up, 120ms, no movement |
| Overlay backdrop | `--color-veil` on Paper, 60% black on Midnight |
| Reduced motion | All transitions off under `prefers-reduced-motion` |
| Breakpoints | Tailwind defaults. Smallest supported width 320px. |

## Smaller points

| # | Question | Default until decided |
| --- | --- | --- |

## Decided

| # | Question | Decision | Date | Record |
| --- | --- | --- | --- | --- |
| OQ1 | The supplied Cal Sans is static, with no GEOM or weight axis. How to set display type? | Use Inter at weight 600 for `font-display`. CSS, tokens, DESIGN.md and the spec updated. | 2026-12-23 | [ADR 0013](../adr/0013-inter-replaces-cal-sans-for-display.md) |
| OQ2 | The logo files had arrived in `packages/icons/`. Final, and where do they live? | Final. Moved to `packages/ui/assets/logo/`. `Logo` is built from the `currentColor` SVGs, and the icon generator uses the ink mark as master. | 2026-12-23 | [ADR 0014](../adr/0014-final-logo-in-assets.md) |
| OQ3 | Origin and licence of the logo and icon files | The owner's own work, made with AI assistance, released under MIT like the code. Recorded in `THIRD-PARTY-NOTICES.md`. | 2026-12-23 | [ADR 0015](../adr/0015-logo-under-mit.md) |
| OQ4 | The spec is `docs/specs/INITIAL.md`, but DESIGN.md called it `SPEC.md` | Keep `INITIAL.md`. DESIGN.md now points to `docs/specs/INITIAL.md`. `NEXT-STEPS.md` is untracked and left as it is. | 2026-12-23 | No ADR: a reference fix, easy to reverse |
| OQ5 | `.npmrc` held npm settings that pnpm 12 ignores, including `package-lock=true` | Deleted. `pnpm config get` shows the same values with and without it. `saveExact` comes from `pnpm-workspace.yaml`. | 2026-12-23 | No ADR: tooling cleanup, easy to reverse |
| OQ6 | `.nvmrc` duplicated `.node-version` | Deleted. `.node-version` is the one source, read by CI (`pnpm/setup`), Cloudflare, fnm and mise. nvm users run `nvm use 26`. | 2026-12-23 | No ADR: tooling cleanup, easy to reverse |
| OQ7 | Spec section 4 left `bin` out of `files`, but section 11.1 puts the CLI entry and the prerequisite script there | `bin` added to `files` in spec section 4 and in `packages/ui/package.json`. `pnpm pack --dry-run` lists `bin/check-prerequisites.cjs`, and the root `LICENSE` is added automatically. | 2026-12-23 | No ADR: corrects an omission in the spec |
| OQ8 | tsdown ships an agent skill that pnpm offers for approval | Never approve agent skills from dependencies in this repository. Rule added to `AGENTS.md` and threat model TM11. | 2026-12-23 | [ADR 0016](../adr/0016-no-dependency-agent-skills.md) |
| OQ9 | Local pnpm (12.16.1) differed from the pinned 12.30.1 | `brew upgrade pnpm` reported 12.30.1 already installed, and `pnpm --version` now prints 12.30.1. Local and CI match. | 2026-12-23 | No ADR: local machine only |
| OQ10 | Supplied favicon has a dark-mode switch, the generator's output does not | The generator adds a `prefers-color-scheme: dark` rule that paints the artwork white. Spec 6.6 updated. Also resolves threat-model question 3: plain `<style>` elements are allowed in SVGs. | 2026-12-23 | [ADR 0017](../adr/0017-favicon-dark-mode-switch.md) |
| OQ11 | `LICENSE` named the owner, spec Q5 defaulted to "Minerva contributors" | Keep the owner's name in `LICENSE`. Spec Q5 updated. | 2026-12-23 | No ADR: confirms the existing `LICENSE` |
| OQ12 | The root `.npmignore` had no effect (private root, `files` allow-list in the package) and named `wrangler.jsonc` | Deleted. `pnpm pack --dry-run` lists the same files before and after. | 2026-12-23 | No ADR: tooling cleanup, easy to reverse |
| TM-Q1 | Threat model question 1: is Punycode enough for look-alike domains? | No. `UntrustedUrl` must also flag mixed-script host labels in plain language. Spec 8.2 and threat model updated. | 2026-12-23 | [ADR 0018](../adr/0018-flag-mixed-script-hosts.md) |
| TM-Q2 | Threat model question 2: should `doctor` fail on a missing CSS import? | Yes. Every reported problem exits non-zero, as the spec says. Only the agent-pointer note never fails. | 2026-12-23 | No ADR: confirms spec section 11 |
