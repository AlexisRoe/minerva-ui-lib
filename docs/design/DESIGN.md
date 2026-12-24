# Minerva design guidelines

> Paper-grey calm, black ink, and one midnight room where suspicious email is examined

How to design Minerva applications, websites and components. This document says **which** part to use, **when** and **why**. It holds no colour values and no measurements of single components, because those have one home each:

| Question | Single source |
| --- | --- |
| Which token or component, when and why | This document |
| The exact value of a token | [`tokens.ts`](../../packages/ui/src/lib/tokens.ts), shown in Storybook under **Foundations** |
| How one component is used, its rules and states | [`packages/ui/docs/components/`](../../packages/ui/docs/components/), shown on its page in Storybook |
| Why something was decided | [`docs/adr/`](../adr/), or a comment in the code for small things |
| What is still undecided | [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) |
| What Minerva is for, and where its name comes from | [`MISSION.md`](MISSION.md) and [`MYTHOLOGY.md`](MYTHOLOGY.md) |

If two of them disagree, report it. Don't pick one silently.

## 1. Character

Minerva serves people who are not security specialists: employees who report something in seconds, and IT administrators who need to reach a sound verdict. The interface is calm, plain and exact.

- **Quiet surfaces.** Paper-grey ground, white cards, near-black ink. Colour is rare, so it is noticed when it appears.
- **Size before weight.** A few strong headlines, and light text for everything that explains.
- **Little depth.** A soft shadow or a hairline, never both for effect.
- **Goddess in behaviour, not in pictures.** Watchful, prepared, restrained. No mythological decoration, and nothing that frightens people.

## 2. Principles as design decisions

The [principles](MISSION.md#principles) come from the mission. When two conflict, the higher one wins.

| Principle | In the interface |
| --- | --- |
| Secure by design | Reported email is hostile. Show it as quoted text inside its own card, with links as plain text and Minerva's buttons outside. |
| Private by default | Analytics show teams. No layout puts an employee's name beside a result by default. A view of individuals is reserved for named roles and says that access is logged. |
| Reporting stays effortless | One primary button, one short confirmation. Nothing competes with it. |
| Made for IT administrators | A plain sentence first, the technical detail second. Minerva suggests, the administrator decides, and undo stays in reach. |
| Support, not blame | No leaderboards, alarm styling or failure scores. A mistake leads to a lesson. |
| Useful alone, stronger together | Every application uses the same tokens, layout and type. |
| Independent of the mail provider | Provider names and logos appear on connectors only. |

## 3. Choose the layout

There are two layouts. Decide this first, because it settles navigation, density and headline size.

**If people work in it, it is an application. If they read it, it is a website.** When in doubt, choose the application layout.

| | Application (default) | Website |
| --- | --- | --- |
| For | Every Minerva tool | Documentation, product and advertising pages |
| Navigation | `Sidebar` at the left, on the ground | `SiteNav`, a floating bar at the top |
| On a phone | Logo and menu button at the top, navigation in a drawer | The same bar, sections in a drawer |
| Content | One card that fills the window and scrolls by itself | Bands over the full width, then `SiteFooter` |
| Density | Compact: lists, tables, hairlines | Spacious: one idea for each band |
| Leave out | Hero, `EyebrowPill`, `GridRails`, `SiteFooter` | `Sidebar`, `BottomNav` |
| See in Storybook | **Examples / Desktop app**, **Desktop app on a phone**, every page under **Views** | **Examples / Website** |

Don't mix the two in one product area. A website may link into an application; the frame changes there.

### Application

```
┌──────────┬──────────────────────────┐    ┌───────────────┐
│ Logo   ◧ │ Page title      [Action] │    │ Logo        ☰ │
│          │                          │    │ ┌───────────┐ │
│ Calendar │ Content                  │    │ │ Title     │ │
│ Bookings │                          │    │ │ Content   │ │
│ Insights │                          │    │ │           │ │
│ Settings │                          │    │ └───────────┘ │
└──────────┴──────────────────────────┘    └───────────────┘
  ground     one card                         phone
```

- **Frame.** The navigation stands on the ground without a surface of its own. The content is one card with a narrow margin of ground around it.
- **Navigation.** Every place has an icon and a label. Two levels at most; a third belongs on the page as `Tabs`. Settings stand at the bottom. The sidebar is open on wide windows, a rail of icons on medium ones and a drawer on phones.
- **Inside the card.** The content already lies on a card, so don't fill it with more shadowed cards. Separate things with space, hairlines and quiet fills. `StatCard` is made for this place. White tiles, such as `TopicTile`, stand on a quiet frame. A quoted email keeps its own card, because the edge is what marks it as foreign.
- **Page title.** One `h1`, in the `h3` or `title` size. Large headlines belong to websites.
- **Width follows the task:**

  | Task | Width |
  | --- | --- |
  | Read, answer, go through a short list | One narrow column, centred |
  | Compare figures or settings | A medium column with a grid |
  | Calendar, wide table | The whole card |

- **Actions.** One primary action for each page, near the title or the thing it changes. Filters and search stand beside the title.
- **Side panel.** A second panel, such as an assistant or details, stands beside the content on wide windows, separated by a hairline. Where there is no room it becomes a `Drawer`.
- **Going deeper.** A page below another one starts with a `Breadcrumb`.
- **Phones.** Same app, same order, one column. Main actions may take the full width. Tables use short headings or become lists. Design for 320px first.
- **Phone-only apps** with three to five places may use `BottomNav` instead of the drawer. Never use both.

The Outlook task pane has neither layout: Outlook brings its own frame. Show the task alone, without navigation, logo or footer.

### Website

- **Frame.** A `Container` holds the content column. `GridRails` and `SectionRule` draw the grid with hairlines.
- **Rhythm.** Bands with the large section spacing, the medium one where two bands belong together.
- **Section.** `EyebrowPill`, headline, one supporting sentence, then a grid of `FeatureCard`.
- **Headlines** use the `h2` size and larger. On phones they step down one size.
- **Action.** One primary button in the bar, the same on every page.

## 4. Choose the ground

The ground is a separate choice from the layout. It belongs to a whole view and is never mixed within one.

| Ground | For |
| --- | --- |
| **Paper** (default) | Reporting, quarantine, feedback, analytics, lessons, settings, every website |
| **Midnight** | Examining a suspicious email and deciding about it |

Midnight says "you are looking at something dangerous, in a safe room". Don't use it as a dark mode or for style. Components follow the ground by themselves as long as they use semantic tokens.

## 5. Colour

Use semantic tokens (`bg-card`, `text-muted-foreground`), never a palette colour or a value.

| Role | Token | Use |
| --- | --- | --- |
| Ground | `background` | The page. Never a card. |
| Surface | `card`, `popover` | Cards, dialogs, menus |
| Quiet surface | `muted`, `secondary-on-card` | Frames, chips, tracks, the current place |
| Text | `foreground` | Everything people need |
| Supporting text | `muted-foreground` | One or two explaining sentences, placeholders. Never something people must act on. |
| Primary action | `primary` with `primary-fill` | The one call to action |
| Dividers | `border` | Decoration only. It is too faint to mark a control. |
| Control edges | `input` | Fields and unchecked controls |
| On, checked, selected | `foreground` | The reversed ground. Never violet. |

### What a colour means

| Colour | Means | Never |
| --- | --- | --- |
| Violet | The step Minerva suggests. Midnight only. | A selected state, a decoration, anything on Paper |
| Red | A form error, an action that cannot be undone, something that failed | A verdict |
| Amber | A hidden character, or a warning | A verdict |
| Blue | Good to know, always on its own wash | An action, a verdict |

There is no green. **A verdict is always words**, such as "Suspicious" or "Safe to release", with the reason beside it.

The violet text gradient is for a few words of a headline at the `quote` size or larger. Its darker end is too faint for small text.

## 6. Accessibility

These are limits, not goals.

- **Contrast:** 4.5:1 for text, 3:1 for control edges, states and focus rings (WCAG 2.2 AA). `pnpm check:contrast` tests the pairs listed in `contrastPairs`. Add every new combination there; there are no exceptions left, and only the owner may add one.
- **Never colour alone.** A state also has words, an icon, a shape or a weight.
- **Focus** is always visible. Don't remove or replace the ring.
- **Targets** are at least 24 by 24px, and 44px for main actions on touch screens.
- **Reduced motion** turns movement off. Nothing may depend on seeing it.
- **Text** can grow to 200% and the page can shrink to 320px without losing anything.
- **Semantics first:** one `h1`, no skipped heading levels, real buttons, links and lists.

Passing the contrast check does not make an application conform to WCAG. That also needs a test with a keyboard and a screen reader.

## 7. Typography

Inter for everything, Roboto Mono for technical values and step numerals. The system has two voices, and a small step between them:

- **It states:** semibold, in the display sizes. Headlines, titles, figures.
- **It names:** medium, from `caption` to `body`. Small titles, such as those of an alert, a toast or an accordion; names, column headings and captions; the current place.
- **It explains:** light. Paragraphs, labels, buttons, navigation.

| Size | For |
| --- | --- |
| `display`, `display-alt`, `h2` | Websites only |
| `h3` | The title of an application page, a key figure |
| `title` | The title of a compact page, a dialog or a card |
| `lead` | A small heading inside a card, always light |
| `body` | Anything longer than two lines |
| `label` | Controls, tables, navigation |
| `caption` | Short additions. Never essential information. |

- Don't set the display style below the `title` size.
- Never set running text in medium or semibold. If everything is heavy, nothing is named.
- Leave letter spacing to the size token.
- Choose a heading level by the outline of the page, then a size by its look.

## 8. Space, shape and depth

**Space.** Steps of 4px, plus 10px as the default gap between small things. Less space inside a group than around it. Use `Stack` for gaps.

**Radius.** The larger the thing, the larger the radius. A shape inside another one has the smaller radius: the outer radius minus the gap, so the corners run parallel.

| Token | For |
| --- | --- |
| `sm` | Calendar cells, flags, checkboxes |
| `md` | Things inside controls: options, tabs, badges |
| `lg` | Controls, menus, alerts |
| `xl` | Cards, dialogs, the content of an application |
| `full` | Pills, dots, bars |

**Depth.** On Paper a card has the card shadow. Menus and popovers add a hairline ring, because they lie on other cards. On Midnight shadows hardly show, so each level is one step lighter. Edges are drawn as a ring, not as a border on the card.

## 9. Interaction and motion

| State | How it shows |
| --- | --- |
| Hover | One visible step in the fill: `accent`, the same for every quiet control, row and option. Muted text turns to full ink on it. Never the only sign that something can be pressed. |
| Pressed | The button moves down slightly |
| Current place | The fill of hover and a heavier label |
| Selected row | The fill of hover and a checked checkbox |
| On, chosen | The reversed ground |
| Disabled | Dimmed, with the reason beside it in full contrast. Prefer an enabled control that explains. |
| Invalid | Red ring, icon, and a message that starts with "Check this:" |
| Loading | `Skeleton` for content, `Spinner` for an action, words when it takes long |

Hover passes, so it needs only the fill. What lasts has a second sign, because the fill alone would look like hover.

Fills and small popups change in 120ms. Things that travel, such as a drawer or a toast, take 200ms. Motion explains where something came from; it never decorates.

## 10. Choose a component

| People want to | Use | Not |
| --- | --- | --- |
| Do something | `Button`: one `primary`, others `secondary` or `ghost` | A link that looks like a button |
| Go somewhere | `Link` | `Button` |
| Take something back | Do it at once, then `Toast` with Undo | A confirmation before every step |
| Do something that cannot be undone | `Dialog` with `variant="alert"` and a `destructive` button | A red button on the page |
| See details without leaving the page | `Drawer` for much, `Popover` for little | `Tooltip` |
| Switch between views of one thing | `Tabs` | `NavigationMenu` |
| Choose one of a few | `RadioGroup`, `TimeSlots` for times | `Select`, which hides the options |
| Choose one of many | `Select`, with search `Combobox` | `RadioGroup` |
| Turn a setting on at once | `Switch` with its state in words | `Checkbox` |
| Agree to something in a form | `Checkbox` | `Switch` |
| Filter a list | `Toggle`, `ToggleGroup`, `Select` | `Tabs` |
| Compare many things | `Table` | A grid of cards |
| Read the facts of one thing | `DescriptionList` | `Table` |
| Understand one figure | `StatCard` | `FeatureCard` |
| Learn that something went wrong | `Alert` in the page, `Field` error at a field | `Toast` |
| See that there is nothing | `EmptyState`: say what is true, offer one next step | An empty page |
| Read anything from an email | `UntrustedText`, `UntrustedUrl`, `UntrustedEmailAddress`, `EmailSummaryCard` | Plain text or HTML |

When Minerva suggests a step, always place the alternative beside it as a `secondary` button. The administrator decides.

An error page says what happened and what to do next, never the technical details. Its icon is ink, not red.

## 11. Design a new component

1. **Check that it is needed.** Can existing components be composed? Two uses in different places are a reason, one is not.
2. **Start from shadcn** and Base UI: same names, same behaviour. Write down every deviation and its reason.
3. **Use semantic tokens only.** If none fits, take the closest and add a line to [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md). Never invent a value. A component with its own surface also sets `--behind` to that colour.
4. **Design every state:** default, hover, focus, pressed, on, disabled, invalid, loading, empty, long text.
5. **Check both grounds** at 320px and 1280px, on the ground and on a card.
6. **Decide what is hostile.** Content from outside goes through `/security`, and such a component takes strings, not children.
7. **No fixed words.** Text comes from the `ui` namespace.
8. **Document it once,** in `packages/ui/docs/components/<name>.md`: when to use it, when not, what must stay and why. Add stories that test its measurements. Change this document only if a general rule changes.

## 12. Words, pictures and logo

**Words.** Finding, reason, next step. Short sentences, no alarm, no blame. Explain a technical term where it first appears. Buttons are verbs that name the result: "Report email", not "Submit".

| Write | Not |
| --- | --- |
| Thanks for reporting this. It was a phishing email, and it is now in quarantine. | Threat detected! |
| No reported emails | All safe |
| It was a phishing email | You failed the phishing test |

**Pictures.** The product is the picture: real screens with invented senders and `example.com` addresses. No photography, illustration, hooded hackers, padlocks or shields. Faces appear only as small avatars. Connector logos keep their own colours. Show logos of customers only if they really use Minerva.

**Logo.** The owl appears only as the logo and app icon. It never means "safe" or "suspicious" and never stands inside a reported email. Its rules are on the [Logo page](../../packages/ui/docs/components/logo.md).

## Origin

The first tokens, type scale and measurements were adapted from Cal.com's website and then changed for Minerva. The original selectors and typefaces are in the git history of this file and in [ADR 0013](../adr/0013-inter-replaces-cal-sans-for-display.md).
