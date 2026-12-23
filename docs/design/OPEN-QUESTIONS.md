# Open questions

Questions for the owner. Each has a default, which the build uses until the owner decides (spec section 0, rule 3). When one is decided, move it to "Decided" with the date, and write an ADR if it is hard to reverse.

## Needs a decision before Phase 1

| # | Question | Found | Default until decided |
| --- | --- | --- | --- |
| OQ1 | **Cal Sans is a different file from the one DESIGN.md describes.** The supplied `assets/fonts/Cal_Sans/CalSans-Regular.ttf` is a static font: no `fvar` table, so no GEOM axis and no weight axis. DESIGN.md describes `CalSans-Variable.ttf` with weights 400 to 700 and a GEOM axis that defaults to 0. With this file, `"GEOM" 50` has no effect and weight 600 is synthesised by the browser (faux bold). Can you supply the variable build DESIGN.md was written from? | Phase 0, by reading the font's table directory | Use the supplied file at weight 400 with no faux bold (`font-synthesis: none`) and report how headings look at the Phase 2 stop. Do not swap in the npm `cal-sans` package (spec 5.5). |
| OQ2 | **The logo has arrived, but the spec says it has not** (spec 6.5). `packages/icons/` holds the mark (ink, white, `currentColor`), a small mark, lockups, a wordmark, an app tile, favicons and PNGs from 16 to 2048px. It sits outside `packages/ui/assets/`, where spec 5.6 and 6.5 expect it (`assets/logo/`). Are these final, and may they move to `packages/ui/assets/logo/`? | Phase 0 inventory | Leave them untouched. In Phase 6, build `Logo` from the `currentColor` SVGs instead of the text placeholder, if you confirm they are final. |
| OQ3 | Where do the logo and icon files come from, and under which licence? `THIRD-PARTY-NOTICES.md` must record it (spec 5.6). | Phase 0 inventory | Recorded as "the owner's own work, MIT, like the code" until you say otherwise. |

## Assets inventory (spec section 5.6)

**Present in `packages/ui/assets/`:**

| Path | Content | Notes |
| --- | --- | --- |
| `fonts/Cal_Sans/` | `CalSans-Regular.ttf` (99 KB), `OFL.txt` | Static, see OQ1. OFL names https://github.com/calcom/font. No README. |
| `fonts/Inter/` | Variable roman and italic (`opsz` 14–32, `wght` 100–900), 54 static files, `OFL.txt`, `README.txt` | The roman variable file alone is 854 KB as TTF. The 200 KB Latin budget (spec 5.5) needs subsetting to `latin` and `latin-ext`. |
| `fonts/Roboto_Mono/` | Variable roman and italic (`wght` 100–700), 14 static files, `OFL.txt`, `README.txt` | Only 600 is used (DESIGN.md). |
| `css/fonts.css` | Three `@font-face` rules | Points to renamed files (`CalSans-Variable.ttf`, `Inter-Variable.ttf`, `RobotoMono-Variable.ttf`) that do not exist. Used as input only. |
| `css/variables.css` | `:root` tokens | Identical to the DESIGN.md "CSS Custom Properties" block. |
| `css/theme.css` | Tailwind `@theme` | Identical to the DESIGN.md "Tailwind v4" block, so it carries the four problems in spec 5.1. Not imported directly. |
| `tokens/tokens.json` | A subset: 18 colours, fonts, radius, spacing, layout notes | All 18 colours match DESIGN.md. Not used as the token source. DESIGN.md is. |

**Present elsewhere:** `packages/icons/`, see OQ2.

**Missing:**

| Expected | Effect |
| --- | --- |
| `assets/icons/`, the owner's interface icons | Every interface icon comes from Lucide (spec 6.5). The added icons are listed when they are used. |
| `assets/svg/`, other SVGs | None needed so far. |
| `assets/logo/` | See OQ2. |

No value in the supplied CSS differs from DESIGN.md.

## Gaps filled by the spec (section 5.3), for review

The spec fills these gaps in DESIGN.md. They are in use unless you change them (spec section 15, Q1: default yes).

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
| OQ4 | DESIGN.md (line 87) refers to "section 5.2 of `SPEC.md`". The spec is `docs/specs/INITIAL.md`. Rename the spec, or change the reference? | Leave both. The owner edits design documents. |
| OQ5 | `.npmrc` sets `package-lock=true`, an npm setting that invites a second lockfile next to `pnpm-lock.yaml`. pnpm 12 reads its settings from `pnpm-workspace.yaml`. Remove the non-auth lines? | Leave the file. pnpm ignores these settings. |
| OQ6 | `.nvmrc` duplicates `.node-version` (both `26.15.1`). The spec names only `.node-version`. Two copies can drift. | Keep both. Dependabot does not update either, so raise both by hand. |
| OQ7 | Spec section 4 says `files` lists "exactly" ten entries, without `bin`. Section 11.1 puts the prerequisite script and the CLI entry in `packages/ui/bin/`. | Add `bin` to `files` in Phase 7, when the `bin` entry is wired. |
| OQ8 | `pnpm install` lists tsdown's bundled agent skill as "awaiting approval". Approving it links tsdown's skill into `.claude/skills`. | Not approved. A person decides. |
| OQ9 | This machine runs pnpm 12.16.1. The repository pins 12.30.1 (`packageManager` and the lockfile). Installs work, because `devEngines` asks for 12.0.0 or newer, but local and CI versions differ. | Run `pnpm self-update 12.30.1` when convenient. |

## Decided

None yet.
