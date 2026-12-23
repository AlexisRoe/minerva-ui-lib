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
| `assets/icons/`, the owner's interface icons | Every interface icon comes from Lucide (spec 6.5, P6-1). `THIRD-PARTY-NOTICES.md` lists them. |
| `assets/svg/`, other SVGs | None needed so far. |

No value in the supplied CSS differs from DESIGN.md.

## Gaps filled by the spec (section 5.3)

Decided by the owner at the Phase 2 stop, 23 December 2026 (Q1). The values are in spec section 5.3; the decisions are in the table below.

## Phase 2 points

None open (23 December 2026). All moved to "Decided".

## Phase 3 points

None open (23 December 2026). All moved to "Decided".

## Phase 5 points

None open (23 December 2026). All moved to "Decided".

## Phase 6 points

For the owner. The build uses the default until each is decided.

| # | Question | Default in use |
| --- | --- | --- |
| P6-1 | The owner's interface icons have not arrived (`assets/icons/`) | `/icons` exports 39 Lucide icons as `XxxIcon`, 16px or 20px, with a 1.5px line. They change to the owner's artwork later without a new name. |
| P6-2 | DESIGN.md has the eyebrow pill on Paper only | On Midnight the pill is Night Card with a white label, and the quieter variant Night Bubble. |
| P6-3 | DESIGN.md has no main navigation bar | `AppNav` is a white pill with the card shadow. Below 1024px it wraps, takes a 16px radius, and does not stick to the top. There is no menu button. An app makes it sticky itself. |
| P6-4 | DESIGN.md gives the info flag its two blues only | Type, padding and radius as Inline Badge. Paper only. Its contrast is the known exception C2, so the words beside it must say the same. |
| P6-5 | DESIGN.md gives the connector chip padding 0 / 10px and no height | 32px high, as a small target. The label is in Link Ink, white on Midnight. |
| P6-6 | The topic tile has a top and side padding, no bottom one, and no icon size | 28px at the bottom, as at the top. The icon stands in EmptyState's 40px tile. |
| P6-7 | Two day states of the calendar differ by colour only, which spec 6.1 rule 6 does not allow | The number of reports stands under the day, and a sentence below the month repeats the selected day. DESIGN.md does not say which weekday has which ink: weekdays are `#374151`, the weekend is `#9CA3AF`. |
| P6-8 | The numeral of the selected day is `#242424` on `#374151` (exception C4), which is very hard to read | Built as DESIGN.md says. The sentence below the calendar gives the day and its total. **Recommendation:** a white numeral on the selected day. |
| P6-9 | DESIGN.md names the plus where a section rule crosses a rail, without a size or colour | 4px arms in Muted. The rails and rules are hairlines. |
| P6-10 | The ring of the email summary card cannot be seen on Midnight | List Popup's 1px hairline there. The links have no copy button: a button inside the ring would look like part of the email. |
| P6-11 | The message ink and size of the reporter feedback card are not specified | Body text in `--foreground`. |
| P6-12 | The size of a finding's technical detail is not specified | Label size (14px) in Night Ink, as the finding itself. Both go through `UntrustedText`. |
| P6-13 | A sender address with a look-alike domain is shown as it arrived. `UntrustedUrl` shows a link's host in Punycode, but no `/security` component does this for an email address, so `support@exаmple.com` with a Cyrillic letter reads as the real one in `EmailSummaryCard` | No change to `/security`: ADR 0026 leaves look-alikes to the backend, whose finding should carry the coded address. The hostile Inspect story shows it that way. **Recommendation:** also show the host of an email address in Punycode. That renders the address and does not judge it, as for links. |
| P6-14 | The Outlook task pane has no design of its own | The Report view without navigation and footer, 16px at the sides. |

## Smaller points

None open (23 December 2026). All moved to "Decided".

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
| Q1 | Are the gap values in spec 5.3 accepted? | Accepted, with three changes: an invalid field is red and hover and press follow shadcn (ADR 0023), and a destructive action gets a red button inside the Alert Dialog (ADR 0024). Spec 5.3 updated. | 2026-12-23 | [ADR 0023](../adr/0023-error-colour-and-shadcn-interaction.md), [ADR 0024](../adr/0024-phase-2-review-decisions.md) |
| P2-1 | Hover on Midnight: DESIGN.md gives no step above Violet or Night Fill | shadcn's hover: primary at 80%, secondary mixed with 5% of the foreground, ghost on `muted`. | 2026-12-23 | [ADR 0023](../adr/0023-error-colour-and-shadcn-interaction.md) |
| P2-2 | Hover and press per variant (spec 5.3) | shadcn's hover, and a pressed button moves down 1px; reduced motion keeps it still. | 2026-12-23 | [ADR 0023](../adr/0023-error-colour-and-shadcn-interaction.md) |
| P2-3 | DESIGN.md has no text field style | Keep the button's measurements: 8px by 12px padding, 12px radius, `bg-card`, a 1px `--input` edge, 16px text. DESIGN.md gains "Text Field". | 2026-12-23 | No ADR: one component's classes |
| P2-4 | The field outline is 1.37:1 on Card and 1.42:1 on Night Card; WCAG asks 3:1 | Keep the light edge as provisional exception C8. Candidate fix: `--input` to Muted and Night Ink Dim. | 2026-12-23 | [ADR 0024](../adr/0024-phase-2-review-decisions.md) |
| P2-5 | DESIGN.md's button is 36px; spec 6.1 asks 44px for touch | 36px with a mouse, at least 44px on a coarse pointer, for buttons and inputs. | 2026-12-23 | No ADR: one class |
| P2-6 | Button + Dialog was 37.0 KB against 35 KB; Button was at its 15 KB limit | Budgets raised: Button 17 KB, Button + Dialog 40 KB. tailwind-merge stays. | 2026-12-23 | [ADR 0024](../adr/0024-phase-2-review-decisions.md) |
| P2-7 | Spec 4 put stories beside each component | Stories stay in `apps/docs/src/`, importing the public paths. Spec 4 updated. | 2026-12-23 | No ADR: easy to move |
| P2-8 | shadcn's dialog has a corner close icon | Add it with IconButton in Phase 4, its label from the `ui` namespace, with an option to turn it off. | 2026-12-23 | No ADR: an addition |
| P2-9 | Dialog width and motion: DESIGN.md has neither | 32rem (`max-w-lg`), the screen minus 2rem on phones. A 120ms fade and a zoom from 95%, as in shadcn; off under reduced motion. DESIGN.md gains "Dialog". | 2026-12-23 | No ADR: classes in one component |
| P2-10 | `createI18n` and `MinervaProviders` are Phase 5 items | Accepted in their first form now; query, tooltip, toast and the error boundary join in Phase 5. | 2026-12-23 | No ADR: schedule |
| P2-11 | A disabled field at 50% would make its written reason fail contrast | Only the control dims; the label and the reason stay at full contrast. Spec 5.3 clarified. | 2026-12-23 | No ADR: accessibility, easy to reverse |
| P2-12 | Where the invalid ring lives | In the base layer of `styles.css`, on `[aria-invalid='true']`: an inset 2px ring in `--destructive`, joining the focus ring stack on Midnight. | 2026-12-23 | [ADR 0023](../adr/0023-error-colour-and-shadcn-interaction.md) |
| P2-13 | Storybook's language and reduced-motion switches (spec 10.1) | Phase 7, with the remaining Storybook pages. | 2026-12-23 | No ADR: schedule |
| P2-14 | CSP checked in Chromium only | Both CSP checks run in Chromium, Firefox and WebKit, locally and in CI. Locally `CSP_ENGINES` may leave one out (Playwright's Firefox does not start on macOS 27); CI refuses it. Spec 8.3 and threat model R4 updated. | 2026-12-23 | No ADR: test coverage |
| P2-D1 | `THIRD-PARTY-NOTICES.md` was listed in `files` but missing from the tarball | The package build copies it from the root; the copy is git-ignored. `pnpm pack` lists it. | 2026-12-23 | No ADR: corrects an omission |
| P2-D2 | The consumer app's lockfile records the tarball's integrity, which changes with every package change | `pnpm check:consumer` installs with `--update-checksums` and fails if any other lockfile line changes, then restores the committed lockfile. `check-pinned` accepts exactly `file:.pack/<name>.tgz`. | 2026-12-23 | No ADR: test tooling |
| P2-D3 | App presets: `.ts` and `.tsx` import paths | `allowImportingTsExtensions` in `tsconfig/app.json` and `tsconfig/node.json`, as in this repository. Node runs `.ts` files directly only with the extension. | 2026-12-23 | No ADR: easy to reverse |
| P2-D4 | Biome read `configs/biome.json` as a second root configuration | The preset file is `configs/biome-preset.json`; the export `minerva-ui-lib/biome` is unchanged. | 2026-12-23 | No ADR: file name only |
| P1-D2 | Storybook brings esbuild, whose install script pnpm blocks (`strictDepBuilds`) | Denied in `allowBuilds`. The script only checks the platform binary, which pnpm already installs; Storybook builds and runs without it. | 2026-12-23 | No ADR: denying is the safe default, easy to reverse |
| TM-Q1 | Threat model question 1: is Punycode enough for look-alike domains? | No. `UntrustedUrl` must also flag mixed-script host labels in plain language. Spec 8.2 and threat model updated. **Replaced the same day by ADR 0026** (P3-5): the backend judges look-alikes; `UntrustedUrl` shows Punycode only. | 2026-12-23 | [ADR 0018](../adr/0018-flag-mixed-script-hosts.md) |
| TM-Q2 | Threat model question 2: should `doctor` fail on a missing CSS import? | Yes. Every reported problem exits non-zero, as the spec says. Only the agent-pointer note never fails. | 2026-12-23 | No ADR: confirms spec section 11 |
| P3-1 | DESIGN.md had no style for a hidden-character marker | An amber chip: `--marker` fill (`#FFF4D6`, `#3A2E12` on Midnight) and `--marker-foreground` text (`#7A4B00`, `#FCD58A`), 8px radius, Inter 500 at 12px, showing the code point. Amber is used for nothing else. DESIGN.md gains the colours and "Hidden-Character Marker". | 2026-12-23 | [ADR 0025](../adr/0025-amber-hidden-character-marker.md) |
| P3-2 | Spec 8.2 says `UntrustedText` "truncates at a set length" without a number | Keep the defaults: 300 characters for `UntrustedText`, counted as graphemes; 200 for path, query and fragment in `UntrustedUrl`, which never cuts the host. Both are `maxLength` props. | 2026-12-23 | No ADR: a default, one prop each |
| P3-3 | `SafeLink` needs a link style before Link exists (Phase 4) | Keep shadcn's link: `text-foreground`, always underlined (spec 6.1, rule 6), `underline-offset-4`, thicker on hover. Link in Phase 4 shares it. | 2026-12-23 | No ADR: follows shadcn, classes in one component |
| P3-4 | ADR 0018 flags "every host label that mixes scripts". Japanese, Chinese and Korean names combine Han with kana, Hangul or Bopomofo by design | Keep as built. Han with kana, Hangul or Bopomofo is not flagged (UTS 39 "highly restrictive"); every other mix is, Latin with Han included. Whole-script look-alikes such as all-Cyrillic `аррӏе.com` get the Punycode note only. Labels are not compared with each other. **Replaced by ADR 0026:** no script checks in the frontend at all. | 2026-12-23 | [ADR 0026](../adr/0026-frontend-renders-backend-judges.md) |
| P3-5 | Notes in `UntrustedUrl` beyond the spec | Removed. Judging an address belongs to the backend; the frontend only renders safely. `UntrustedUrl` still emphasises the real host and shows the text before `@` muted, as spec 8.2 asks. The follow-up applies the same to the mixed-script note, replacing ADR 0018. | 2026-12-23 | [ADR 0026](../adr/0026-frontend-renders-backend-judges.md) |
| P3-6 | Which characters `safeRedirectPath` and `SafeLink` refuse besides the spec's list | Only the spec's list. `safeRedirectPath` refuses absolute URLs, `//host`, `/\host`, every percent-encoded layer of those, and control characters (`\p{Cc}`). `SafeLink` allows same-origin paths, `mailto:` and `https:`. Dropped: invisible and bidi characters, backslashes later in the path, the dot-segment check, the 2,048 limit, the `name@host` refusal. Kept: the refusal of a `render` element with its own `href`, which would bypass the check itself. Residual risk R7. | 2026-12-23 | No ADR: follows the spec; risk R7 in the threat model |
| P4-1 | The fill of a checked checkbox, a selected radio button and the chosen part of a slider. shadcn uses `primary`, which is violet on Midnight | Keep `foreground`: Ink on Paper, as with shadcn, and white on Midnight. Violet stays reserved for the suggested next step. DESIGN.md gains "Checkbox, Radio Button and Slider". | 2026-12-23 | No ADR: one token per component, easy to reverse |
| P4-2 | DESIGN.md and spec 5.3 describe the toggle on Paper only (track Ink when on, knob white) | On Midnight the track is white when on and the knob Night Card, because an Ink track cannot be seen on Night Card. The off track stays `--toggle-track` (C6). Size 36 by 20px, close to shadcn's 32 by 18px. DESIGN.md's "Setting Toggle" updated. | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-3 | The edge of a list popup. DESIGN.md describes cards and dialogs, not menus, and on Midnight a Night Card popup over a Night Card cannot be told apart | Keep the card shadow with a 1px hairline ring (`--border`), as a shadow and not a border. shadcn has the same ring in its own colour. 12px radius, 8px for the options. Later menus and popovers follow it. DESIGN.md gains "List Popup". | 2026-12-23 | No ADR: follows shadcn, easy to reverse |
| P4-4 | DESIGN.md had no Drawer | The Dialog's surface, padding and 16px radius on the inner corners. A side drawer is three quarters of the screen, at most 24rem; a top or bottom one leaves 6rem free, as in shadcn. It slides over 200ms, not the 120ms first built: it travels further than a Dialog. shadcn takes 450ms. DESIGN.md gains "Drawer". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-5 | DESIGN.md had no Tooltip | Keep shadcn's: the ground reversed, so Ink with a Paper label, and white with a Midnight label on Midnight. 8px radius, caption size, an 8px arrow, at most 20rem wide. DESIGN.md gains "Tooltip". | 2026-12-23 | No ADR: follows shadcn, easy to reverse |
| P4-6 | DESIGN.md had no Toast | shadcn's stack, not the list first built: the newest in front, up to two behind it, opened by hover or focus. List Popup's surface and hairline ring, 12px radius, 16px padding, bottom right and 24rem wide, across the bottom on phones. It moves over 200ms, like Drawer; shadcn takes 500ms. No icons or colours by type. DESIGN.md gains "Toast". | 2026-12-23 | No ADR: follows shadcn, easy to reverse |
| P4-7 | DESIGN.md had no Tabs | Keep it as built. shadcn's two variants. The track is the darker chip fill (`--secondary-on-card`: `#EAEAEB`, white at 10% on Midnight), because `muted` is one step from Paper and cannot be seen. 12px track, 8px tabs, 4px between. The active tab is white with the card shadow; on Midnight a second 10% of white. The `line` variant has a 2px line in `--foreground`. DESIGN.md gains "Tabs". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-8 | DESIGN.md had no main navigation, only "nav anchors" in Link Ink | Keep it as built. shadcn's NavigationMenu. Rows look like the ghost button, 36px high with 8px corners, in `--foreground`. The current page has the darker chip fill and weight 500. The panel is a List Popup and moves over 200ms, like Drawer and Toast; shadcn takes 350ms. DESIGN.md gains "NavigationMenu". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-9 | DESIGN.md had no skip link | Keep it as built. While it has focus, a List Popup surface at the top left, 16px from the edges: 12px radius, the card shadow and hairline ring, a button label, 36px high. DESIGN.md gains "SkipLink". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-10 | DESIGN.md gave an inline badge only its 8px radius | Keep it as built. Inter 500 at 12px, padding 2px / 8px. Three variants: the ground reversed (`default`), the darker chip fill (`secondary`), a hairline (`outline`). shadcn's `default` is the primary fill, which is violet on Midnight and marks the next step. DESIGN.md gains "Inline Badge". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-11 | DESIGN.md had only an "avatar dot" (100px radius, `#898989`) | Keep it as built. shadcn's sizes, 24, 32 and 40px, 100px radius, a hairline edge. Initials in Inter 500 on the darker chip fill, in full ink, because `#898989` there would fail contrast. A group overlaps by 4px, not 8px, so the initials can be read. No status dot. DESIGN.md gains "Avatar". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-12 | DESIGN.md gave table rows only Ink Soft, −0.2px and the Panel band | Keep it as built. Label size (14px, 300), headings at 500, 40px high, 8px cell padding, so a one-line row is 36px high, hairlines between rows. The row under the pointer takes `--accent` (Panel), a selected one `--muted`. Text in `--foreground`, not `#292929`, so that it follows the ground. DESIGN.md gains "Table". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-13 | DESIGN.md had no description list | Keep it as built. Table's type and hairlines: label size (14px, 300), names at 500, 10px above and below each pair, 16px between name and value. One third to two thirds from 24rem of its own width, stacked below that. DESIGN.md gains "DescriptionList". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-14 | DESIGN.md had no empty state | Keep it as built. shadcn's layout: centred, at most 24rem wide, 24px padding, Card Title and body text. The icon tile is 40px with 8px corners in the darker chip fill, the icon 20px. No surface of its own. DESIGN.md gains "EmptyState". | 2026-12-23 | No ADR: classes in one component, easy to reverse |
| P4-15 | DESIGN.md had no Alert, and red meant only a form error or an action that cannot be undone | Two styles. Neutral: a card with 12px radius, 16px padding, the card shadow and a hairline ring, label size, the title at 500. `destructive`, for something that failed: the same card with a red icon and title. DESIGN.md gains "Alert". | 2026-12-23 | [ADR 0029](../adr/0029-red-alert-for-failures.md) |
| P4-16 | DESIGN.md had no progress bar | 8px high, not the 4px first built, so it is easier to see. `--border`, filled with `--foreground`, never violet. It grows over 200ms. Without a known value the full bar pulses; under reduced motion it stands still at 50%. DESIGN.md gains "Progress". | 2026-12-23 | No ADR: one class, easy to reverse |
| P4-17 | DESIGN.md had no loading states. Reduced motion turns every animation off (spec 5.3) | Keep it as built, without an exception. Spinner: an open circle in the colour of the text, 16px, one turn a second. Skeleton: the darker chip fill with 8px radius, pulsing over 2s. Both stand still under reduced motion, so a long wait needs visible words. DESIGN.md gains "Spinner and Skeleton". | 2026-12-23 | No ADR: follows shadcn and spec 5.3 |
| P4-18 | DESIGN.md had no Accordion or Collapsible | Keep it as built: Table's type, hairlines between the parts, no surface. Opens over 200ms. Collapsible has no look of its own. DESIGN.md gains "Accordion". | 2026-12-23 | No ADR: follows shadcn |
| P4-19 | DESIGN.md had no scrollbar. The first build used `--muted-foreground`, so it could be found | Very light, as shadcn: a 6px thumb in `--border`, 1.37:1 on a card. Wheel, touch and keyboard scroll without it. The docs ask that the content shows that there is more. DESIGN.md gains "Scrollbar". | 2026-12-23 | No ADR: follows shadcn, one class |
| P4-20 | DESIGN.md said "Page max-width: not specified" | 1280px (Tailwind's `7xl`), not the 1152px first built, for wide tables. 16px at the sides, 24px from 640px. DESIGN.md, Layout, updated. | 2026-12-23 | No ADR: one class, easy to reverse |
| P4-21 | DESIGN.md sized headings for its website and named no size for each level, or for phones | Keep it as built: 48px, 32px, 20px, then 18px in Inter Light, on phones too. `size` sets another one. DESIGN.md gains "Heading". | 2026-12-23 | No ADR: easy to reverse |
| P4-22 | DESIGN.md had Roboto Mono only for step numerals | Keep it as built: 14px / 600 on the darker chip fill with 4px radius. DESIGN.md gains "Code". | 2026-12-23 | No ADR: follows shadcn |
| P4-23 | DESIGN.md had no pressed button. shadcn's `muted` fill cannot be seen on Paper | Keep it as built: the reversed ground, as in Switch. DESIGN.md gains "Toggle Button". | 2026-12-23 | No ADR: easy to reverse |
| P5-1 | `MinervaProviders` with i18n and query was 59.7 KB against a budget of 45 KB; 43.4 KB without the Toaster | Budget raised to 62 KB. The Toaster stays built in. Spec 12 updated. | 2026-12-23 | [ADR 0030](../adr/0030-phase-5-review-decisions.md) |
| P5-2 | DESIGN.md had no error or not-found page | `EmptyState` centred on the ground with one primary button, and, changed from the first build, an icon in ink: `CircleAlert` and `FileQuestionMark`. DESIGN.md gains "Error and Not-Found Pages". | 2026-12-23 | No ADR: one internal component, easy to reverse |
| P5-3 | Spec 9 did not say which test files belong to which Vitest project | `*.test.ts` runs in Node, `*.test.tsx` in Chromium. Spec 9 updated. | 2026-12-23 | [ADR 0030](../adr/0030-phase-5-review-decisions.md) |
| P5-4 | Spec 9 asks to fail on "an unhandled request" | `fetch` and `XMLHttpRequest` only. Images, styles, WebSocket, EventSource and `sendBeacon` are not watched. Spec 9 updated. | 2026-12-23 | No ADR: more can be added later |
| P5-5 | Spec 7 did not say what happens to keys stored by an older version of a store | They are ignored. No migration until an app needs one. | 2026-12-23 | No ADR: an addition later breaks nothing |
