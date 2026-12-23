# Minerva — Design System

> Paper-grey calm, black ink, and one midnight room where suspicious email is examined

**Theme:** light

Minerva helps small and medium-sized companies turn their employees into an active defence against cyber threats, starting with email. The interface serves two groups who are not security specialists: employees who need to report something in seconds, and IT administrators who need to reach a sound verdict. It should feel calm, plain and exact. *Report easily. Respond confidently. Learn continuously.*

Two systems live here, and the seam is a single link in the nav. Reporting, response, analytics and training run on a paper-grey ground — #F4F4F4 under white cards, near-black ink, a black gradient button for every call to action. The Inspect view swaps the ground for midnight indigo and lets a violet gradient mark the suggested next step, keeping the nav, footer and type. That type is the through-line: Inter at weight 600 for every display line, Inter at weight 300 for every sentence beneath it, so hierarchy comes from size at normal tracking. Depth is a whisper: a 5px blur pulled back by a −4px spread, sometimes a 1px ring. The grid is drawn, not implied — hairline rules run full-bleed and cross at the section corners.

## Minerva in the System

### Capabilities
| Capability | For whom | Ground | Lead components |
|------------|----------|--------|-----------------|
| Report | Employees | Paper | Primary Button, Feature Card |
| Inspect | IT administrators | Midnight | Violet CTA |
| Respond | IT administrators, employees | Midnight for the decision, Paper for quarantine and feedback | Violet CTA, Email Summary Card, Reporter Feedback Card |
| Understand | Management, IT administrators | Paper | Activity Day Cell, Feature Card |
| Educate | Employees | Paper | Training Topic Tile, step numerals |

Report and Inspect have been started; Respond, Understand and Educate are planned. Their entries describe intended use, not shipped screens.

### Principles, as design decisions
When two conflict, the higher one wins.

1. **Secure by design.** Reported email is hostile input. Show it as contained content inside a card, with links as plain text, so it can never be mistaken for Minerva's own interface.
2. **Private by default.** Analytics show teams. No layout puts an employee's name beside a result by default; the view of individuals is reserved for named roles, and says that access is logged.
3. **Reporting stays effortless.** One black button, one short confirmation. Nothing competes with it.
4. **Made for IT administrators.** Each finding is a plain sentence first, technical detail second. Violet marks what Minerva suggests; the administrator decides, and undo stays in reach.
5. **Support, not blame.** No leaderboards, alarm styling or failure scores. A mistake leads to a lesson.
6. **Useful alone, stronger together.** Every application uses the same tokens, nav and type, so each one stands alone and still reads as Minerva.
7. **Independent of the mail provider.** Provider names and logos appear on connectors only, never in the core interface.

### The name, as character
Minerva is the Roman goddess of wisdom, strategy and craft: disciplined defence rather than the violence of battle. The system carries that through behaviour, not through mythological pictures.

| Symbol | Meaning in security | Where the system carries it |
|--------|---------------------|-----------------------------|
| Owl | Detection, sight in darkness | The midnight Inspect view |
| Aegis and shield | Layered defence | Surfaces that step up one level at a time |
| Helmet and spear | Preparedness, precise response | One clear action per view |
| Olive tree | Resilience and stability | The quiet paper ground |
| Weaving | Secure design, well-built systems | The drawn hairline grid |

Medusa's head, the symbol of deterrence, is left out on purpose: Minerva supports employees and does not frighten them.

## Tokens — Colors

| Name | Value | Token | Role |
|------|-------|-------|------|
| Paper | `#F4F4F4` | `--color-paper` | The light ground, painted on `body`. Never a card fill. |
| Panel | `#FCFCFC` | `--color-panel` | Table rows and bands, such as the quarantine list; the secondary button's top stop. |
| Card | `#FFFFFF` | `--color-card` | Card fill and every eyebrow pill. Keep it the only true white. |
| Ink | `#242424` | `--color-ink` | Heading and display ink; the dark end of the primary button. Not pure black. |
| Ink Soft | `#292929` | `--color-ink-soft` | Nav labels, table rows, the light end of the button gradient. |
| Link Ink | `#111111` | `--color-link-ink` | Footer and nav anchors only — a half-step darker than Ink. |
| Muted | `#898989` | `--color-muted` | Supporting sentences and the avatar dot. The one grey allowed to carry running text. |
| Hairline | `rgba(20, 20, 20, 0.15)` | `--color-rule` | Section rules and in-card dividers, painted as a fill on 1px divs. |
| Slot Grey | `#E5E7EB` | `--color-slot` | The fill for a day with reports in the activity calendar. Never a surface. |
| Selected Slate | `#374151` | `--color-selected` | No role since the activity calendar selects in Ink. Kept for a later use. |
| Info Blue | `#006FBF` | `--color-info` | Small editorial notes, such as a "New lesson" flag, and info alerts, only on Info Wash. A help address is an ordinary Ink link. Never a CTA, never a verdict. |
| Info Wash | `#EFF6FE` | `--color-info-wash` | The 4px chip behind that flag, and the fill of an info alert. Its icon and title on midnight. |
| Marker | `#7A4B00` | `--color-marker` | The code point in a hidden-character marker, on Marker Wash (ADR 0025), and the icon and title of a warning (ADR 0031). Never a verdict. |
| Marker Wash | `#FFF4D6` | `--color-marker-wash` | The chip behind a hidden-character marker, and the fill of a warning. |
| Midnight | `#0D0C27` | `--color-night` | The Inspect view's `body` fill. |
| Night Card | `#15142E` | `--color-night-card` | The card plane on midnight: 16px radius and the white card's shadow. |
| Night Bubble | `#1D1C3C` | `--color-night-bubble` | Quiet panels and chips on midnight. A luminance step, not a tint change. |
| Violet | `#6349EA` | `--color-violet` | The only saturated accent; the start of every violet gradient. Marks the suggested next step. |
| Violet Light | `#875FE0` | `--color-violet-light` | The CTA gradient's end stop. Never a flat fill alone. |
| Night Ink | `rgba(255, 255, 255, 0.7)` | `--color-night-ink` | Body copy on midnight — white at 70%, so the indigo reads through. |
| Night Marker | `#FCD58A` | `--color-night-marker` | The code point in a hidden-character marker on midnight, on Night Marker Wash (ADR 0025), and the icon and title of a warning. |
| Night Marker Wash | `#3A2E12` | `--color-night-marker-wash` | The chip behind a hidden-character marker, and the fill of a warning, on midnight. |
| Error Wash | `rgba(198, 40, 40, 0.08)` | `--color-error-wash` | The fill of an error alert (ADR 0031). |
| Night Error Wash | `rgba(249, 112, 102, 0.12)` | `--color-night-error-wash` | The fill of an error alert on midnight. |
| Night Info Wash | `rgba(0, 111, 191, 0.3)` | `--color-night-info-wash` | The fill of an info alert on midnight. |

The palette has no green. Red marks only form errors, actions that cannot be undone, and an alert that something failed (ADRs 0023, 0024, 0031); amber marks hidden characters in untrusted text (ADR 0025) and warnings; blue marks small notes and info alerts. State a verdict in words, such as "Suspicious" or "Safe to release", with the reason beside it. Neither violet nor blue stands for a verdict.

### Provisional colours

> **Status, 22 December 2026:** the pairs below stay as designed for now. They are under the contrast that WCAG 2.2 AA asks for (4.5:1 for text, 3:1 for controls and focus rings) and **may change after testing**. Use the tokens in code, never the hex values, so a later change needs no component edits.

| ID | Where | Current value | Contrast |
|----|-------|---------------|----------|
| C1 | Muted text on Paper | `#898989` on `#F4F4F4` | 3.18 |
| C5 | White label at the violet end stop | `#FFFFFF` on `#875FE0` | 4.43 |
| C6 | Toggle track on Card | `#E0E0E0` on `#FFFFFF` | 1.32 |
| C7 | Night focus ring on Midnight | `#2C2B5A` on `#0D0C27` | 1.46 |
| C8 | Field outline on Card (and on Night Card) | Hairline on `#FFFFFF` (`#352F4B` on `#15142E`) | 1.37 (1.42) |

Candidate replacements are in section 5.2 of `docs/specs/INITIAL.md`. Until this list is empty, Minerva doesn't claim WCAG AA conformance.

## Tokens — Typography

Two font families carry the whole system, all self-hosted and all under the SIL Open Font License 1.1. `fonts.css` loads them; no page requests a font from a third party.

| Family | File | Weights in the file | Tokens |
|--------|------|---------------------|--------|
| Inter | `fonts/Inter-Variable.ttf` | 100–900, optical size 14–32 | `font-display`, `font-body`, `font-ui`, `font-interface` |
| Roboto Mono | `fonts/RobotoMono-Variable.ttf` | 100–700 | `font-mono` |

Inter fills four roles that differ by weight: 600 for display, 300 for reading, 400–600 for captions and product data. Keep the four tokens separate, so one role can change without the others.

### Inter Display · `--font-display`
- **Substitute:** Söhne, Helvetica Now Display, system-ui
- **Weights:** 400, 600, 700
- **Letterforms:** leave `font-optical-sizing` at `auto`. Inter's optical-size axis then draws its display cut at 32px and above, and the text cut below.
- **Sizes:** 12px, 20px, 24px, 32px, 48px, 57px, 64px
- **Line height:** 62.7–70.4px at the display sizes (a 1.1 ratio); 30–38.4px in the 20–32px range
- **Letter spacing:** normal at every heading size, including the 64px hero; the one exception is a 20px/400 label at 0.2px.
- **Role:** Every headline, section title and lesson name, at weight 600.

### Inter Light · `--font-body`
- **Substitute:** Söhne Buch, Helvetica Now Text Light, system-ui
- **Weights:** 300
- **Sizes:** 12px, 14px, 16px, 18px
- **Line height:** 12–16.8px at 12px, 19.6–22.4px at 14px, 24px at 16px, 23.4px at 18px
- **Letter spacing:** normal on running prose; −0.2px on labels, card headings and table rows
- **Role:** The body voice at 300: findings, recommendations, lesson text, nav labels, button labels, feature lists.

### Inter · `--font-ui`
- **Substitute:** IBM Plex Sans, Basis Grotesque, system-ui
- **Weights:** 400, 500, 600
- **Sizes:** 14px
- **Line height:** 18.2px on the topic-tile heading, 21px on names and roles in feedback cards
- **Letter spacing:** normal
- **Role:** Product-UI voice in mockups and topic-tile captions.

### Inter · `--font-interface`
- **Substitute:** Söhne, Roboto, system-ui
- **Weights:** 400, 500, 600
- **Sizes:** 14px
- **Line height:** 16px on calendar and duration chips, 16.8px on finding labels
- **Letter spacing:** normal
- **Role:** Data inside product screens: duration chips, calendar numerals, finding labels.

### Roboto Mono · `--font-mono`
- **Substitute:** IBM Plex Mono, JetBrains Mono, ui-monospace
- **Weights:** 600
- **Sizes:** 14px
- **Line height:** 14px — set solid
- **Letter spacing:** normal
- **Role:** Step numerals in numbered card sequences: report, inspect, respond, and the steps of a lesson.

### Type Scale
| Role | Size | Line Height | Letter Spacing | Token |
|------|------|-------------|----------------|-------|
| Display | 64px | 70.4px | normal | `--text-display` |
| Display Alt | 57px | 62.7px | normal | `--text-display-alt` |
| Section Heading | 48px | 52.8px | normal | `--text-h2` |
| Subsection | 32px | 38.4px | normal | `--text-h3` |
| Pull Quote | 24px | 31.2px | normal | `--text-quote` |
| Card Title | 20px | 30px | normal | `--text-title` |
| Card Heading | 18px | 23.4px | −0.2px | `--text-lead` |
| Body | 16px | 24px | normal | `--text-body` |
| Label | 14px | 20px | −0.2px | `--text-label` |
| Caption | 12px | 16.8px | normal | `--text-caption` |
| Step Numeral | 14px | 14px | normal | `--text-mono` |

## Tokens — Spacing & Shapes

**Base unit:** 4px   **Density:** comfortable

### Spacing Scale
| Name | Value | Token |
|------|-------|-------|
| 2xs | 2px | `--spacing-2` |
| xs | 4px | `--spacing-4` |
| sm | 8px | `--spacing-8` |
| default | 10px | `--spacing-10` |
| md | 12px | `--spacing-12` |
| lg | 16px | `--spacing-16` |
| xl | 20px | `--spacing-20` |
| 2xl | 24px | `--spacing-24` |
| 3xl | 32px | `--spacing-32` |
| 4xl | 48px | `--spacing-48` |
| Section — short | 48px | `--section-sm` |
| Section — standard | 80px | `--section-md` |
| Section — tall | 96px | `--section-lg` |

10px is the default flex gap and not a multiple of the 4px base: padding and radius sit on 4px, 10px beside them.

### Border Radius
| Element | Value |
|---------|-------|
| Chip strip, micro-bar | 2px |
| Activity day cell | 4px |
| Toolbar tile | 6px |
| Icon tile, inline badge | 8px |
| Button, alert, sunken card | 12px |
| Card, panel, dark card | 16px |
| Toggle track | 29px |
| Avatar dot, night chip | 100px |
| Eyebrow pill | 9999px |

Two full-round values coexist — 100px on dots and night chips, 9999px on the eyebrow pills. Pick one per component family.

### Shadows
| Name | Value | Token |
|------|-------|-------|
| Card | `rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px` | `--shadow-card` |
| Card + ring | `rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px` | `--shadow-card-ring` |
| Card + ring (strong) | `rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.1) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px` | `--shadow-card-ring-strong` |
| Pill | `rgba(34, 42, 53, 0.05) 0px 4px 8px 0px` | `--shadow-pill` |
| Dark button top light | `rgba(255, 255, 255, 0.15) 0px 2px 0px 0px inset` | `--shadow-inset-dark` |
| Light button top light | `rgb(255, 255, 255) 0px 2px 0px 0px inset` | `--shadow-inset-light` |
| Toggle track | `rgba(0, 0, 0, 0.16) 0px 1px 1.9px 0px inset` | `--shadow-track` |
| Night focus ring | `rgb(43, 37, 75) 0px 0px 0px 3px, rgb(44, 43, 90) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px` | `--shadow-focus-night` |

### Layout
- **Page max-width:** 1280px, with 16px at the sides and 24px from 640px. The content column is centred between two full-height hairline rails, bands running edge to edge behind it.
- **Section gap:** 96px standard, on every page; 80px the shorter alternate; 48px only in the Inspect view.
- **Card padding:** 24px standard; 16px on the sunken feedback card; 28px top / 8px side on the topic tile.
- **Element gap:** 10px default, 4px and 8px inside controls, 12px and 16px inside cards, 24px between grid tiles, 48px between stacked blocks.

## Components

### Primary Button
**Role:** The single call to action on paper — report an email, start a lesson.
An anchor or button. Fill: a vertical gradient `#292929` → `#242424`; padding 8px / 12px, radius 12px, border none, internal gap 8px. Shadow: `rgba(255, 255, 255, 0.15) 0px 2px 0px 0px inset` — a white line on the top edge alone. Label: Inter 14px / 300 / 20px / −0.2px in `#FFFFFF`. Use one per view, and name the action: "Report email", not "Submit".

### Secondary Button
**Role:** The paired alternative — view findings, release an email, undo.
Two light variants. One fills `#FCFCFC` → `#FFFFFF`; the other fills darker, `#F7F7F8` → `#EAEAEB`. Both take padding 8px 12px, radius 12px, border none, and the harder inset `rgb(255, 255, 255) 0px 2px 0px 0px` at full opacity. Use `#FCFCFC` on paper, `#F7F7F8` on a white card.

### Section Eyebrow Pill
**Role:** The capsule that names a section — Report, Respond, Understand, Educate.
An anchor filled `#FFFFFF`, ink `#000000`, padding 4px 8px, radius 9999px, border none, `rgba(34, 42, 53, 0.05) 0px 4px 8px 0px` — a shadow with no ring. Internal gap not specified. A `#F5F5F5` variant at padding 4px 12px, 4px gap, is available on the home page. On midnight it is Night Card (`#15142E`) with a white label, and the quieter variant Night Bubble (`#1D1C3C`).

### Feature Card
**Role:** The workhorse — a heading, a paragraph, and a product view beneath. Use it for a capability, a team summary or a lesson.
Fill `#FFFFFF`, padding 24px, radius 16px, border none, `--shadow-card`, 32px gap between copy and product view. Heading: Inter 18px / 300 / 23.4px / −0.2px in `#242424`.

### Email Summary Card
**Role:** The ringed card, for a reported or quarantined email that needs a defined edge against white.
Fill `#FFFFFF`, padding 24px, radius 16px, border none. The shadow adds a spread ring, `rgba(34, 42, 53, 0.08) 0px 0px 0px 1px`, between the 1px blur and the 4px lift — the system's border. The ring separates hostile content from Minerva's own interface: keep Minerva's buttons outside the quoted email, and show links as plain text. On midnight the ring cannot be seen, so the List Popup's hairline replaces it. Nothing inside the ring can be clicked, copy buttons included. A non-ASCII domain, in a link or in the sender's address, is shown in Punycode.

### Training Topic Tile
**Role:** The small grid tile for a training topic — an icon over a short name: phishing, passwords, safe browsing, USB sticks, tailgating, security terms.
Fill `#FFFFFF`, padding 28px top / 8px sides, radius 16px, border none, `--shadow-card`, 24px internal gap. The caption is Inter SemiBold 14px / 600 / 18.2px in `#242424`. 28px at the bottom too. The icon is 20px, with nothing behind it.

### Reporter Feedback Card
**Role:** The reply an employee receives after a verdict — avatar, sender, short message. Thank them, state the outcome, give one recommendation.
Fill `#F5F5F5`, padding 16px, radius 12px, border none, `--shadow-card-ring-strong`, ring at 10% rather than 8%. Shown to the reporter, never on a public wall. The message is body text in `--foreground`.

### Activity Day Cell
**Role:** A single day in the team reporting calendar.
Three states, all padding 4px, radius 4px, border none, shadow none. Unfilled cells are days without reports; `#E5E7EB` marks a day with reports, Ink (`#242424`) the selected one. Numerals are Inter 14px / 500 / 16px in `#242424`, white on the selected day. The weekday rail has one ink, `#6B7280`. The number of reports stands below the numeral, because a fill alone would say it by colour. Cells count a team's reports, never one person's.

### Setting Toggle
**Role:** The on/off switch in administrator settings, such as enabling a connector.
Fill `#E0E0E0`, padding 0, radius 29px, border none, `rgba(0, 0, 0, 0.16) 0px 1px 1.9px 0px inset`. The 29px radius is a hard-coded half-height, not a full-round token. On paper the track turns Ink when on and the knob is white; on midnight the track turns white and the knob is Night Card (`#15142E`). 36px by 20px. Pair every toggle with a written state.

### Checkbox, Radio Button and Slider
**Role:** A choice in a form: one or more options, exactly one, or a value in a range.
A checked box, a selected option and the chosen part of a slider fill with `--foreground`: Ink on paper, white on midnight. Never violet, which marks the suggested next step.

### List Popup
**Role:** The list a Select or Combobox opens, and later menus and popovers.
A `--popover` surface: 12px radius, 8px for each option, the card shadow plus a 1px hairline ring in `--border`, drawn as a shadow. On midnight the ring is what separates it from the card behind it.

### Destructive Button
**Role:** Confirms an action that cannot be undone, such as deleting an email, inside an alert Dialog that names the consequence.
The Primary Button's shape with a flat Error fill: `#C62828` with a white label on paper; on midnight `#F97066` with a `#15142E` label, because white on that red fails contrast. Never on its own outside a dialog, never for an email verdict (ADR 0024).

### Text Field
**Role:** One line of text — a sender address, a search term.
The button's measurements: padding 8px / 12px, radius 12px. Fill `--card` (white on paper, `#15142E` on midnight), a 1px `--input` edge (Hairline on paper, `#352F4B` on midnight; provisional C8), Inter Light 16px so phones don't zoom. Invalid: a 2px inset ring in `--destructive`. 36px high with a mouse, 44px on a touch screen.

### Dialog
**Role:** A short decision that needs full attention — release an email, confirm a change.
A `--popover` card: 16px radius, the card shadow, 24px padding, at most 32rem wide (the screen minus 2rem on phones), over `--overlay`. Opens and closes with a 120ms fade and a zoom from 95%, as in shadcn; still under reduced motion. A 36px close button with an X stands 16px from the top right corner; it can be left out. The alert variant asks before something that cannot be undone: no X, a click outside does not close it, and focus starts on the harmless answer.

### Drawer
**Role:** Detail beside the page, from any side — the findings for one email.
The Dialog's surface, padding and shadow over `--overlay`, with the 16px radius on the inner corners only. From the left or right it is three quarters of the screen, at most 24rem; from the top or bottom it leaves 6rem free. Slides over 200ms, because it travels further than a Dialog; still under reduced motion. The same close button as in the Dialog; it stays in the corner while the content scrolls.

### Tooltip
**Role:** The name of an icon button.
The ground reversed: `--foreground` fill with a `--background` label, so Ink on paper and white on midnight. 8px radius, padding 6px / 12px, caption size, an 8px arrow, at most 20rem wide. Never holds essential information.

### Toast
**Role:** Confirms an action, best with Undo — "Email released".
A List Popup surface: 12px radius, 16px padding, the card shadow and hairline ring. Bottom right and 24rem wide, across the bottom on phones. Up to three form a stack: the newest in front, each older one 12px higher and 10% smaller. Hover or focus opens it, 12px apart. Moves over 200ms; still under reduced motion. No icon or colour for success or failure: words carry the state.

### Tabs
**Role:** Views of the same thing, one at a time — an email's message, headers and links.
Two styles. The track: `--secondary-on-card` fill (`#EAEAEB` on paper, white at 10% on midnight), 12px radius, 4px padding, tabs with 8px radius; the active tab is a white card with the card shadow, on midnight a second 10% of white. The line: no fill, a 2px line in `--foreground` at the active tab. Labels 14px / 300 in full ink. The track suits a card, the line a whole page. At full width every tab has the same share of the row.

### AppNav
**Role:** The bar at the top of every page: logo, sections, sign-in and one action.
A white pill (Night Card on midnight) with the card shadow, 52px high, 16px from the top while the page scrolls. Padding 8px / 24px, 8px / 16px below 1024px. There the sections move into a Drawer behind a menu button, and the one action stays in the bar.

### Info Flag
**Role:** A small editorial note, such as "New lesson". Paper only.
Info Blue on Info Wash: Inter 500 at 12px, padding 2px / 8px, 4px radius.

### NavigationMenu
**Role:** The main sections of an app, in a row.
Rows like the ghost button: 36px high, 8px radius, padding 8px / 12px, labels 14px / 300. The current page has the `--secondary-on-card` fill and weight 500. A section with several pages opens a List Popup, which moves over 200ms; still under reduced motion.

### Sidebar
**Role:** The frame of a desktop application: navigation left, content right.
On the ground, without a fill: 240px open, 64px as a rail of 20px icons, a Drawer below 768px. Entries 36px high, 12px radius, padding 8px / 12px, 12px between icon and label, labels 14px / 300. The current page has the `--secondary-on-card` fill, weight 500 and a 4px bar in `--foreground` at the edge. The second level is indented by 32px, or a List Popup beside the rail. The content is a white card with 16px radius, the card shadow and 8px of ground around it. The width changes over 200ms.

### BottomNav
**Role:** The main places of a phone app. Three to five.
A white bar 8px from the edges: 16px radius, 8px padding, the card shadow and a hairline ring. Icons 20px, labels 12px / 300 below them. The current place has the `--secondary-on-card` fill behind its icon only, 48px by 28px and fully round, and a label at weight 500.

### Stat Card
**Role:** One figure and what it means — reported emails this month, all teams.
A frame in `--muted` with 16px radius and 4px padding: a title at 18px / 600 and a line at 14px / 300. In it a white panel with 16px radius, 20px padding and a hairline ring, holding the figure in Inter Display at the H3 size, a hairline and a few facts at 16px / 300.

### Workflow Steps
**Role:** What happens in a workflow, in order.
White cards with 16px radius, the card shadow and a hairline ring, joined by a line 1px wide and 20px long in `--foreground`. The header has a 32px tile in `--foreground` with a 16px icon in `--background`, a 14px title, and room for a Badge. A hairline, then the details at 14px / 300.

### Week Calendar
**Role:** The hours of a week, with the meetings in them.
Columns with hairlines, 52px for each hour, so half an hour is a 24px target. A meeting is a `--secondary-on-card` block with 8px radius, a bar at its left, the title at 14px and the time at 12px. The current meeting is the ground reversed, and a 2px line in `--foreground` marks the time. Meetings at the same time share the width. Narrower than 768px it shows one day.

### Time Slots
**Role:** Pick exactly one time.
Like the outline Toggle: a hairline edge, the ground reversed when selected. A full slot is at 50%, crossed out, and read as "full".

### Bubble
**Role:** One thing that somebody said.
16px radius, padding 8px / 16px, 16px / 300, at most 80% wide. The fills are the ground reversed, `--secondary-on-card`, `--muted`, a hairline, or none for a long answer. A failed message has the error colour at 10% and words in full ink. Never violet.

### Input Group
**Role:** A text field with buttons or an icon inside its edge.
The look of the Text Field, with one focus ring around the whole. Buttons inside are 24px or 32px with 8px radius, 44px on touch screens.

### SkipLink
**Role:** Lets keyboard users jump over the navigation.
Hidden until it has focus, then a List Popup surface at the top left, 16px from the edges: 12px radius, 36px high, a 14px label.

### Inline Badge
**Role:** A short label — a category, a count, a state in words.
8px radius, padding 2px / 8px, Inter 12px / 500. Three neutral styles: the ground reversed, the `--secondary-on-card` fill, or a hairline. Never violet, never a colour for a verdict.

### Breadcrumb
**Role:** Where a page sits, and the way back up.
14px / 300, every level in full ink, underlined under the pointer, with 14px chevrons between them. The first level is a 16px house. The current page has weight 500 on the `--secondary-on-card` fill, 8px radius, padding 2px / 8px.

### Avatar
**Role:** A colleague or a team, next to the name.
A circle (100px radius) of 24, 32 or 40px with a hairline edge. A photo fills the circle. Without one, initials in Inter 500, or the outline of a person, in full ink on the `--secondary-on-card` fill. In a group they overlap by 4px, so every initial can be read. No status dot, and never a picture from an email.

### Table
**Role:** Things with the same details, to go through or compare — the quarantine list.
Text 14px / 300 / −0.2px in `--foreground`, headings at 500 and 40px high, 8px cell padding, so a one-line row is 36px. With fixed widths a heading that does not fit ends in "…", or shows a short form where the table is narrower than 28rem. Numbers stand at the end of their column. Hairlines between rows. The row under the pointer takes `--accent`; a selected one `--muted` and a checked checkbox. Long text wraps.

### DescriptionList
**Role:** The details of one thing, as names and values.
Table's type and hairlines: names at 500, values at 300, 10px above and below each pair, 16px between. Side by side from 24rem of its own width, one third to two thirds; stacked below that.

### EmptyState
**Role:** Stands where content would be — "No emails match this filter".
Centred, at most 24rem wide, 24px padding, no surface of its own. An optional 48px icon in full ink with 1.5px lines and no tile, a Card Title, one sentence in `--muted-foreground`, and one button. Say what is true: "No reported emails", never "All safe".

### Error and Not-Found Pages
**Role:** Replace the whole page when it cannot be shown, or does not exist.
An EmptyState centred on the ground, with its 48px icon, a Card Title as the page's only `h1`, one sentence, and one primary button. The icon is in ink, never red: a circle with an exclamation mark for an error, a page with a question mark for not found. Say what happened and what to do next, never the technical details.

### Alert
**Role:** A message that stays in the page — "Reports could not be loaded".
12px radius, 16px padding, no shadow and a hairline ring in its own colour. Text 14px / 300, the title at 500. Four variants (ADR 0031): default, a `--card` surface with a bell; info, Info Blue on Info Wash with an i; warning, Marker on Marker Wash with a triangle; error, Error on Error Wash with an exclamation mark. The 20px icon and the title take the colour, the description keeps its ink. Never for a verdict on an email.

### Progress
**Role:** How far something has come.
A full-round bar, 8px high, `--border` filled with `--foreground`; never violet. Grows over 200ms. While nobody knows the value the whole bar pulses; under reduced motion it stands still at 50%, so it never looks finished.

### Spinner and Skeleton
**Role:** Something is going on; something is about to appear.
The spinner is an open circle in the colour of the text, 16px, one turn a second. A skeleton block has the `--secondary-on-card` fill and 8px radius, and pulses over 2s. Under reduced motion both stand still, so a long wait also needs words.

### Accordion
**Role:** Parts under each other that open one at a time — common questions.
No surface of its own. Headings 14px / 500, content 14px / 300, hairlines between the parts. A part opens over 200ms while the arrow turns; at once under reduced motion.

### Collapsible
**Role:** One part that opens and closes — technical details.
A `--card` surface with 12px radius and a hairline ring, no shadow. The title 14px / 500, padding 12px / 16px, with a 16px arrow in front that turns by 90° over 200ms; `--muted` under the pointer. The content 14px / 300, in line with the title. The plain variant has no look, for menus and other parts that bring their own.

### Scrollbar
**Role:** Shows and moves the position in a scrolling box.
A full-round thumb, 6px wide, in `--border`, without a track. It is there whenever something can be scrolled. It is faint, so the content must show that there is more.

### Heading
**Role:** The outline of a page.
Level 1 is 48px, level 2 32px and level 3 20px, all at 600; levels 4 to 6 are the 18px card heading at 300. Any size can be set on any level. Phones keep the sizes, and long words break.

### Code
**Role:** A technical value inside a sentence — a header name.
Roboto Mono 14px / 600 on the `--secondary-on-card` fill, 4px radius, padding 2px / 4px. Long values break, never cut off.

### Toggle Button
**Role:** Stays on until pressed again — "Unread only".
The button's measurements, 36px high and 44px on touch screens. On, the ground is reversed: Ink with white words on paper, white with dark words on midnight, as in the Setting Toggle. Never violet. In a group they stand 4px apart.

### Hidden-Character Marker
**Role:** Makes a character a reader cannot see visible inside untrusted text, such as the right-to-left override in a disguised file name.
An inline chip: `--marker` fill (`#FFF4D6` on paper, `#3A2E12` on midnight), `--marker-foreground` text (`#7A4B00`, `#FCD58A`), radius 8px, padding 0 4px, Inter 500 at 12px. It shows the code point, such as `U+202E`; screen readers and the tooltip get its name. Amber means "something is hidden here", never a verdict (ADR 0025).

### Violet CTA
**Role:** The suggested next step in the Inspect view, such as "Quarantine email".
Padding 12px / 16px, radius 12px, border none, shadow none, fill a `#6349EA` → `#875FE0` gradient. Its ghost sibling fills `rgba(255, 255, 255, 0.1)` and carries the alternative, such as "Mark as safe". Both stay available, because the administrator decides. A headline may borrow the accent: a span runs `#6349EA` → `#C292FF` across a few words, as in "Every finding, in plain language".

## Do's and Don'ts

### Do
- Set every paragraph, button label and nav label in Inter at weight 300. Weights 400–600 belong to `--font-ui` and `--font-interface`: tile captions, names, calendar numerals and finding labels.
- Reach for 12px radius first, 16px for card-sized things.
- Let size carry hierarchy and leave tracking at normal. The 64px hero ("Report easily. Respond confidently. Learn continuously.") and a 48px section heading ("See the risk, not the person") both use normal letter-spacing.
- Build elevation from `--shadow-card`, and add the 1px spread ring only where a white card sits on white, as the Email Summary Card does.
- Give every dark button the 2px white top-inset: 15% on the `#242424` gradient, full opacity on the near-white secondary.
- Draw the section grid with `rgba(20, 20, 20, 0.15)` as a 1px fill, full-bleed, crossing at the corners.
- Keep the info blue and its wash as a pair: `#006FBF` on the "New lesson" text, `#EFF6FE` behind it.
- Write for someone without security expertise: finding, reason, suggested next step. Explain a technical term where it first appears.
- State verdicts in words, never by colour alone.

### Don't
- Don't put violet on the light canvas. `#6349EA`, `#875FE0` and `#C292FF` belong to the Inspect view.
- Don't treat `#0000EE` as a brand blue. It is the browser's default anchor ink.
- Don't add a border to a card. Both card types use `border: none`; where an edge is needed, use a shadow ring.
- Don't set a heading in the display style (Inter 600) below 20px. The 18px card heading is Inter Light, at 300.
- Don't blur a shadow past 8px — the largest blur in the core card shadows, paired with a 5px blur pulled back by a −4px spread.
- Don't mix the two grounds in one view: Inspect swaps `body` to `#0D0C27` wholesale rather than dropping a dark section into paper.
- Don't use pure black for headings. `#242424` carries every heading; `#000000` is the eyebrow pill's label and inherited default ink.
- Don't rank, score or name employees in charts, cards or lesson results.
- Don't let a reported email's own styling, links or buttons reach the interface.

## Surfaces

| Level | Name | Value | Purpose |
|-------|------|-------|---------|
| 0 | Paper (light canvas) | `#F4F4F4` | Body ground for Report, Respond, Understand and Educate. |
| 1 | Panel | `#FCFCFC` | Bands and table rows, such as the quarantine list. |
| 2 | Card | `#FFFFFF` | Every card, tile and pill. |
| 2b | Sunken card | `#F5F5F5` | Reporter feedback, going *down* from white. |
| 3 | Slot | `#E5E7EB` | Interactive-looking cells inside product views. |
| 0 | Midnight (dark canvas) | `#0D0C27` | Body ground of the Inspect view. |
| 1 | Night card | `#15142E` | The card plane on midnight. |
| 2 | Night bubble | `#1D1C3C` | Quiet panels on midnight. |
| 3 | Night chip | `#262543` | Pills and chips on midnight. |

## Elevation

Depth is carried three ways and they do not mix. On paper it is shadow: a 1px blur at −4px spread plus a 4px/8px lift at 5%, plus a 1px spread ring where a card sits on true white. Inside controls it reverses — a 1.9px inset on the toggle track, a 2px inset white line at the top edge of every button. On midnight, shadow nearly disappears and depth becomes luminance: `#0D0C27` to `#15142E` to `#1D1C3C` to `#262543`, four small steps, no blur. The dark system's one real shadow is a focus stack of three rings at 3px, 4px and 1px.

## Logo

The Guardian Owl is the only owl in Minerva. It appears as the logo and app icon, never as an illustration, mascot or status symbol.

- **Colour:** `#242424` on paper and white cards; `#FFFFFF` on midnight. Never violet, blue or a gradient.
- **Small sizes:** use the small version from 16px to 32px and the master above 32px.
- **Minimum size:** symbol 16px wide; symbol with name 20px high.
- **Clear space:** at least one eye's width on every side.
- **Don't** rotate, outline, animate the eyes, add a beak, or place it inside a reported email.
- **Never a verdict:** the owl does not signal "safe" or "suspicious".

## Imagery

No photography, no illustration. That includes hooded hackers, padlocks, owls and goddesses. The imagery *is* the product: flat renders of the report button in Outlook, the email inspector, the quarantine list, the team overview and a lesson, drawn with the same white cards, 12px radii and hairline dividers. Sample emails use invented senders and `example.com` addresses. Connector logos (Microsoft Exchange, Google, AWS) keep their brand colours in the integrations grid — the only saturated colour on paper besides the info-blue flag. The greyscale logo rail is reserved for organisations that really use Minerva; leave it out until there are some. Faces appear only as small circular avatars. The Inspect view narrows to one frame with the email and its findings, and a video poster may repeat the headline in white and violet.

## Layout

Full-bleed bands, a centred content column, hairline rails running the page height on either side; where a section rule crosses a rail, the intersection is a small plus with 4px arms in Muted. The vertical rhythm is 96px standard, 80px tighter. The composition alternates two shapes: a white card spanning the column (hero, Outlook add-on, closing CTA), and a bare-paper band holding a centred eyebrow pill, a 48px headline, a 16px muted deck, then a grid of cards at 24px gaps. The nav is a floating white pill fixed to the top — logo left, six items centre (Report, Inspect, Respond, Understand, Educate, Docs), sign-in and a black "Report email" CTA right. The footer is a five-column link matrix, one column per capability, with licence and version badges, a language select, a status chip and the connector chips on the left.

## Typography Voice

The system runs two modes and refuses the middle. Mode one is Inter at 600, in its display optical size, at 64px, 57px, 48px and 32px with 1.1 line-heights at the display sizes and no tracking adjustment. It states the point. Mode two is Inter at 300: paragraphs at 16px/24px, labels at 14px/20px, card headings at 18px/23.4px, micro-copy at 12px. It explains the point calmly. Running text never goes to 400 or 500; those weights are kept for captions and product data. The display style steps from 600 to 700 for a single 57px emphasis span. A card heading and its paragraph share a weight and nearly a size; hierarchy inside a card falls to ink, `#242424` against `#898989`. Tracking inverts the usual: display normal, small text −0.2px. Roboto Mono at 600/14px set solid, in black at 60%, is the only other texture.

The words match the type: short sentences, no alarm, no blame. Write "Thanks for reporting this. It was a phishing email, and it is now in quarantine." Don't write "Threat detected!" or "You failed the phishing test."

## Agent Prompt Guide

## Quick Color Reference
- background: `#F4F4F4`
- text: `#242424`
- surface: `#FFFFFF`
- border: `rgba(20, 20, 20, 0.15)`
- accent: `#6349EA`
- primary action: `#242424` (dark stop of the `#292929` → `#242424` gradient)

## Example Component Prompts
1. **Primary Button**: "Report email" button with a vertical gradient `#292929` → `#242424`, padding 8px 12px, radius 12px, no border, `box-shadow: rgba(255,255,255,0.15) 0px 2px 0px 0px inset`. Label in Inter 14px/300, line-height 20px, −0.2px, `#FFFFFF`, an 8px gap before a small chevron.
2. **Feature Card**: Card introducing one Minerva capability, filled `#FFFFFF`, 24px padding, radius 16px, no border, `box-shadow: rgba(36,36,36,0.7) 0px 1px 5px -4px, rgba(36,36,36,0.05) 0px 4px 8px 0px`. A 32px gap between copy and product view; heading Inter 18px/300/23.4px, −0.2px, `#242424`; paragraph same face 16px/300/24px, `#898989`.
3. **Section Header Block**: Centre an eyebrow pill reading "Educate" (`#FFFFFF` fill, `#000000` ink, padding 4px 8px, radius 9999px, `box-shadow: rgba(34,42,53,0.05) 0px 4px 8px 0px`) above an h2 in Inter 48px/600/52.8px, tracking normal, `#242424`, then a deck in Inter 16px/300/24px, `#898989`. Wrap in 96px vertical section padding on `#F4F4F4`.
4. **Team Reporting Calendar**: 7-column grid of day cells, padding 4px, radius 4px, no border, no shadow. No reports unfilled; reports received `#E5E7EB`; selected `#242424`. Numerals Inter 14px/500/16px, `#242424`, white on the selected day. Weekday labels 14px in `#6B7280`. Team totals only, no employee names.
5. **Inspect View**: Ground `#0D0C27`. Card filled `#15142E`, 24px padding, radius 16px, `box-shadow: rgba(36,36,36,0.7) 0px 1px 5px -4px, rgba(36,36,36,0.05) 0px 4px 8px 0px`. Inside, the findings as a DescriptionList: the name says what was checked ("Sender", "Links", "Attachment"), then one sentence, and the technical detail as Code. The "Quarantine email" CTA is a `#6349EA` → `#875FE0` gradient, padding 12px 16px, radius 12px; "Mark as safe" sits beside it in `rgba(255,255,255,0.1)`.

## Similar Brands
- **Cal.com** — the source of this system's tokens, type scale and component measurements.
- **Linear** — near-monochrome, one accent released only where the product goes dark, hierarchy by size not weight.
- **Vercel (Geist)** — paper-and-ink discipline: grey canvas, true-white cards, hairline rules, a black pill as the only call to action.
- **Stripe** — rendered product UI as the entire image library, in the page's own radii and shadow language.
- **Raycast** — the kindred dark half: indigo-black ground, a violet gradient for one action, depth from luminance steps.
- **Framer** — drawn-grid marketing: full-bleed hairline rails, corner crosses, floating pill navigation.

## Quick Start

Load `fonts.css` first, then `variables.css` for plain CSS or `theme.css` for Tailwind v4.

### CSS Custom Properties
```css
:root {
  /* Colors — light system */
  --color-paper: #F4F4F4;
  --color-panel: #FCFCFC;
  --color-card: #FFFFFF;
  --color-card-sunken: #F5F5F5;
  --color-card-alt: #F7F7F7;
  --color-wash: #F3F4F6;
  --color-ink: #242424;
  --color-ink-soft: #292929;
  --color-ink-title: #101010;
  --color-link-ink: #111111;
  --color-muted: #898989;
  --color-black: #000000;
  --color-link-default: #0000EE;
  --color-rule: rgba(20, 20, 20, 0.15);
  --color-rule-soft: rgba(20, 20, 20, 0.07);
  --color-line: #E1E2E3;
  --color-line-strong: #D3D3D3;
  --color-line-faint: #EEEEEE;
  --color-slot: #E5E7EB;
  --color-track: #E0E0E0;
  --color-selected: #374151;
  --color-label-muted: #9CA3AF;
  --color-label-dim: #6B7280;
  --color-info: #006FBF;
  --color-info-wash: #EFF6FE;
  --color-marker: #7A4B00;
  --color-marker-wash: #FFF4D6;
  --color-chip-start: #F7F7F8;
  --color-chip-end: #EAEAEB;
  --color-chip-ghost: rgba(255, 255, 255, 0.8);
  --color-veil: rgba(36, 36, 36, 0.2);
  --color-step-ink: rgba(20, 20, 20, 0.6);
  /* Colors — dark system */
  --color-night: #0D0C27;
  --color-night-card: #15142E;
  --color-night-bubble: #1D1C3C;
  --color-night-raised: #2A2947;
  --color-night-chip: #262543;
  --color-night-chip-alt: #2C2D42;
  --color-night-border: #352F4B;
  --color-violet: #6349EA;
  --color-violet-light: #875FE0;
  --color-violet-pale: #C292FF;
  --color-night-ink: rgba(255, 255, 255, 0.7);
  --color-night-marker: #FCD58A;
  --color-night-marker-wash: #3A2E12;
  --color-night-ink-soft: rgba(255, 255, 255, 0.6);
  --color-night-ink-dim: rgba(255, 255, 255, 0.4);
  --color-night-fill: rgba(255, 255, 255, 0.1);
  /* Gradients */
  --gradient-primary: linear-gradient(#292929, #242424);
  --gradient-secondary: linear-gradient(#FCFCFC, #FFFFFF);
  --gradient-tertiary: linear-gradient(#F7F7F8, #EAEAEB);
  --gradient-panel: linear-gradient(#FFFFFF, #EEEEEE);
  --gradient-violet: linear-gradient(#6349EA, #875FE0);
  --gradient-violet-deep: linear-gradient(#352F4B, #875FE0);
  --gradient-violet-text: linear-gradient(#6349EA, #C292FF);
  /* Typography — Families */
  --font-display: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-body: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-ui: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-interface: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'Roboto Mono', ui-monospace, SFMono-Regular, monospace;
  /* Typography — Scale */
  --text-display: 64px;      --leading-display: 70.4px;
  --text-display-alt: 57px;  --leading-display-alt: 62.7px;
  --text-h2: 48px;           --leading-h2: 52.8px;
  --text-h3: 32px;           --leading-h3: 38.4px;
  --text-quote: 24px;        --leading-quote: 31.2px;
  --text-title: 20px;        --leading-title: 30px;
  --text-lead: 18px;         --leading-lead: 23.4px;
  --text-body: 16px;         --leading-body: 24px;
  --text-label: 14px;        --leading-label: 20px;
  --text-caption: 12px;      --leading-caption: 16.8px;
  --text-mono: 14px;         --leading-mono: 14px;
  --tracking-tight: -0.2px;
  --tracking-normal: normal;
  --tracking-wide: 0.2px;
  /* Spacing */
  --spacing-2: 2px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --section-sm: 48px;
  --section-md: 80px;
  --section-lg: 96px;
  --card-padding: 24px;
  /* Border Radius */
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-tool: 6px;
  --radius-chip: 7px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-track: 29px;
  --radius-pill: 100px;
  --radius-full: 9999px;
  /* Shadows */
  --shadow-card: rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px;
  --shadow-card-ring: rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-card-ring-strong: rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.1) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-pill: rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-inset-dark: rgba(255, 255, 255, 0.15) 0px 2px 0px 0px inset;
  --shadow-inset-light: rgb(255, 255, 255) 0px 2px 0px 0px inset;
  --shadow-track: rgba(0, 0, 0, 0.16) 0px 1px 1.9px 0px inset;
  --shadow-tile: rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 0px 2px 0px;
  --shadow-focus-night: rgb(43, 37, 75) 0px 0px 0px 3px, rgb(44, 43, 90) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px;
}
```

### Tailwind v4
```css
@theme {
  --color-paper: #F4F4F4;
  --color-panel: #FCFCFC;
  --color-card: #FFFFFF;
  --color-card-sunken: #F5F5F5;
  --color-card-alt: #F7F7F7;
  --color-wash: #F3F4F6;
  --color-ink: #242424;
  --color-ink-soft: #292929;
  --color-ink-title: #101010;
  --color-link-ink: #111111;
  --color-muted: #898989;
  --color-black: #000000;
  --color-link-default: #0000EE;
  --color-rule: rgba(20, 20, 20, 0.15);
  --color-rule-soft: rgba(20, 20, 20, 0.07);
  --color-line: #E1E2E3;
  --color-line-strong: #D3D3D3;
  --color-line-faint: #EEEEEE;
  --color-slot: #E5E7EB;
  --color-track: #E0E0E0;
  --color-selected: #374151;
  --color-label-muted: #9CA3AF;
  --color-label-dim: #6B7280;
  --color-info: #006FBF;
  --color-info-wash: #EFF6FE;
  --color-marker: #7A4B00;
  --color-marker-wash: #FFF4D6;
  --color-chip-start: #F7F7F8;
  --color-chip-end: #EAEAEB;
  --color-chip-ghost: rgba(255, 255, 255, 0.8);
  --color-veil: rgba(36, 36, 36, 0.2);
  --color-step-ink: rgba(20, 20, 20, 0.6);
  --color-night: #0D0C27;
  --color-night-card: #15142E;
  --color-night-bubble: #1D1C3C;
  --color-night-raised: #2A2947;
  --color-night-chip: #262543;
  --color-night-chip-alt: #2C2D42;
  --color-night-border: #352F4B;
  --color-violet: #6349EA;
  --color-violet-light: #875FE0;
  --color-violet-pale: #C292FF;
  --color-night-ink: rgba(255, 255, 255, 0.7);
  --color-night-marker: #FCD58A;
  --color-night-marker-wash: #3A2E12;
  --color-night-ink-soft: rgba(255, 255, 255, 0.6);
  --color-night-ink-dim: rgba(255, 255, 255, 0.4);
  --color-night-fill: rgba(255, 255, 255, 0.1);
  --font-display: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-body: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-ui: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-interface: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'Roboto Mono', ui-monospace, SFMono-Regular, monospace;
  --text-display: 64px;      --leading-display: 70.4px;
  --text-display-alt: 57px;  --leading-display-alt: 62.7px;
  --text-h2: 48px;           --leading-h2: 52.8px;
  --text-h3: 32px;           --leading-h3: 38.4px;
  --text-quote: 24px;        --leading-quote: 31.2px;
  --text-title: 20px;        --leading-title: 30px;
  --text-lead: 18px;         --leading-lead: 23.4px;
  --text-body: 16px;         --leading-body: 24px;
  --text-label: 14px;        --leading-label: 20px;
  --text-caption: 12px;      --leading-caption: 16.8px;
  --text-mono: 14px;         --leading-mono: 14px;
  --tracking-tight: -0.2px;
  --tracking-wide: 0.2px;
  --spacing-2: 2px;
  --spacing-4: 4px;
  --spacing-8: 8px;
  --spacing-10: 10px;
  --spacing-12: 12px;
  --spacing-16: 16px;
  --spacing-20: 20px;
  --spacing-24: 24px;
  --spacing-32: 32px;
  --spacing-48: 48px;
  --spacing-section-sm: 48px;
  --spacing-section-md: 80px;
  --spacing-section-lg: 96px;
  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-tool: 6px;
  --radius-chip: 7px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-track: 29px;
  --radius-pill: 100px;
  --radius-full: 9999px;
  --shadow-card: rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px;
  --shadow-card-ring: rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-card-ring-strong: rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.1) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-pill: rgba(34, 42, 53, 0.05) 0px 4px 8px 0px;
  --shadow-inset-dark: rgba(255, 255, 255, 0.15) 0px 2px 0px 0px inset;
  --shadow-inset-light: rgb(255, 255, 255) 0px 2px 0px 0px inset;
  --shadow-track: rgba(0, 0, 0, 0.16) 0px 1px 1.9px 0px inset;
  --shadow-tile: rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 0px 2px 0px;
  --shadow-focus-night: rgb(43, 37, 75) 0px 0px 0px 3px, rgb(44, 43, 90) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px;
}
```

## Appendix: Source Components

The component measurements were taken from Cal.com's site. This table keeps the original names and selectors for traceability. Don't use these class names in Minerva code.

| Minerva component | Original | Source selector |
|-------------------|----------|-----------------|
| Primary Button | Primary Button | `.framer-kMQ83.framer-14ri4cj.framer-v-14ri4cj.framer-c4zb5r` |
| Secondary Button, on paper | Secondary Button | `.framer-kMQ83.framer-14ri4cj.framer-v-fewsea.framer-c4zb5r` |
| Secondary Button, on card | Secondary Button | `.framer-kMQ83.framer-14ri4cj.framer-v-7n69qg.framer-c4zb5r` |
| Section Eyebrow Pill | Section Eyebrow Pill | `.framer-LieLO.framer-5k6112.framer-v-kat1mu.framer-igq0jt` |
| Feature Card | Feature Card | `.framer-1tym5sg`; heading `.framer-text.framer-styles-preset-1c21fzh` |
| Email Summary Card | Ringed Card | `.framer-euxzvm` |
| Training Topic Tile | Icon Feature Tile | `.framer-FTWLt.framer-Jd1N0.framer-VwO0E.framer-6enn03` |
| Reporter Feedback Card | Wall-of-Love Card | `.framer-11t5dr2` |
| Activity Day Cell | Calendar Day Cell | `.framer-156kf12` |
| Setting Toggle | Availability Toggle | `.framer-pg57i8`, `.framer-m5vs0a`, `.framer-zwha37`, `.framer-uu2px0` |
| Violet CTA | Cal.ai Violet CTA | `.framer-6xax6l` |
| Info flag chip | "Save 25%" flag | `.framer-mwmt7d` |
| Other violet carriers | AI page accents | `.framer-11yqvm8`, `.framer-1jzsd5m` |

Three typefaces were replaced with Inter so that every font can be self-hosted under an open licence. Sizes, line heights and tracking stayed the same.

| Token | Original typeface | Now |
|-------|-------------------|-----|
| `font-display` | Cal Sans, weight 600 | Inter, weight 600 (decided 23 December 2026: the supplied Cal Sans file was static, without the GEOM and weight axes) |
| `font-body` | Cal Sans UI Variable Light | Inter, weight 300 |
| `font-ui` | Matter Regular, Medium, SemiBold | Inter, weights 400, 500, 600 |
