# Open questions

Questions for the owner. Each has a default, which the build uses until the owner decides (spec section 0, rule 3). When one is decided, move it to "Decided" with the date, and write an ADR if it is hard to reverse.

## Assets inventory (spec section 5.6)

**Present in `packages/ui/assets/`:**

| Path | Content | Notes |
| --- | --- | --- |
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

None open (23 December 2026).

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
| — | Remove the unused Cal Sans files? | Deleted `packages/ui/assets/fonts/Cal_Sans/`. Still in git history. | 2026-12-23 | [ADR 0019](../adr/0019-remove-cal-sans-files.md) |
| P1-1 | 13 tokens in DESIGN.md's CSS blocks have no role (`card-alt`, `ink-title`, `rule-soft`, `line`, `line-strong`, `line-faint`, `label-dim`, `night-raised`, `night-border`, `night-ink-soft`, gradients `panel` and `violet-deep`, shadow `tile`) | Keep them in the CSS and Foundations, marked "Not described in DESIGN.md". No component uses one until the owner gives it a role. `night-border` is already the Midnight value of `--border` and `--input` (P1-2). | 2026-12-23 | No ADR: nothing removed, easy to change |
| P1-2 | How shadcn's semantic variables map on each ground | Keep the mapping in `semantic` in `packages/ui/src/lib/tokens.ts`. Midnight: `primary` Violet, `secondary` Night Fill, `muted` and `accent` Night Bubble, `muted-foreground` Night Ink, `border` and `input` Night Border, `ring` Violet Pale, `foreground` white. Paper: `primary` Ink, `secondary` and `accent` Panel, `muted` Wash, `border` Hairline. | 2026-12-23 | No ADR: each value is one line in the token source |
| P1-3 | DESIGN.md's Card (`#FFFFFF`) and shadcn's `card` share the class `bg-card` | `bg-card` follows the ground: white on Paper, Night Card on Midnight. Literal white is `bg-white`. Spec 5.4 updated. | 2026-12-23 | [ADR 0021](../adr/0021-bg-card-follows-the-ground.md) |
| P1-4 | C1 fails on Paper (3.18) and on Card (3.50) | One entry per surface: `contrast-exceptions.json` has 8 entries for the 7 IDs. Muted text on any other surface still fails. | 2026-12-23 | No ADR: follows spec 5.2, which names both |
| P1-5 | Where may Info Blue text appear? The help address had no surface, and on white it is 2.98 | Only on Info Wash, covered by C2. A help address is an ordinary Ink link. DESIGN.md's Info Blue row updated. Hairlines count as decoration, not control borders; Night Ink Dim is decoration only (spec 5.2). | 2026-12-23 | [ADR 0022](../adr/0022-info-blue-only-on-info-wash.md) |
| P1-6 | Which parts of the fonts ship | Roman only (no italics in DESIGN.md). Inter weights 300 to 700 with the whole optical-size axis; Roboto Mono pinned to 600. The budget counts the Latin subset: 109.9 KB of 200 KB; with Latin Extended, 246.5 KB in total. | 2026-12-23 | No ADR: settings in `tools/fonts/settings.ts`, covered by ADR 0020 |
| P1-7 | Line heights in rem as well as font sizes? | Yes, so lines grow with the browser's text size. Letter spacing stays in px. Spec 5.1 updated. | 2026-12-23 | No ADR: no visual change at 16px |
| P1-8 | Remove Tailwind's default radii and shadows, as spec 5.1 does for colours? | Keep them (`rounded-2xl` to `4xl`, `shadow-2xs` to `2xl`): spec 5.1 resets colours only. Minerva's names replace `xs` to `xl`. Non-Minerva radii and shadows in components are caught in review (spec 6.1). | 2026-12-23 | No ADR: as the spec says, easy to reverse |
| P1-9 | Browser-drawn parts (scrollbars, pickers) on Midnight | `color-scheme: light` on Paper, `dark` on Midnight. | 2026-12-23 | No ADR: easy to reverse |
| P1-10 | Focus on Midnight | The DESIGN.md ring stack as `box-shadow`, plus a transparent outline that the system paints in forced-colours mode. | 2026-12-23 | No ADR: accessibility fallback, easy to reverse |
| P1-11 | Spec 10.1: attach the Storybook build to each pull request (needs `actions/upload-artifact`) | No artifacts until the owner asks. CI keeps building Storybook, because the Phase 2 CSP test needs the output and it protects the Cloudflare deploy of `main`. No new action added. Spec 10.1 updated. | 2026-12-23 | No ADR: no change to CI, easy to reverse |
| P1-D1 | Spec 5.5 needs a font subsetter; section 3 lists none | `subset-font` 2.10.0, in a separate pnpm project in `tools/fonts/`, installed only by `pnpm fonts`. Generated files committed; CI checks hashes. | 2026-12-23 | [ADR 0020](../adr/0020-font-subsetting-in-a-separate-project.md) |
| P1-D2 | Storybook brings esbuild, whose install script pnpm blocks (`strictDepBuilds`) | Denied in `allowBuilds`. The script only checks the platform binary, which pnpm already installs; Storybook builds and runs without it. | 2026-12-23 | No ADR: denying is the safe default, easy to reverse |
| TM-Q1 | Threat model question 1: is Punycode enough for look-alike domains? | No. `UntrustedUrl` must also flag mixed-script host labels in plain language. Spec 8.2 and threat model updated. | 2026-12-23 | [ADR 0018](../adr/0018-flag-mixed-script-hosts.md) |
| TM-Q2 | Threat model question 2: should `doctor` fail on a missing CSS import? | Yes. Every reported problem exits non-zero, as the spec says. Only the agent-pointer note never fails. | 2026-12-23 | No ADR: confirms spec section 11 |
