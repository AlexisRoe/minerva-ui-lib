# Minerva design guidelines

> Black on white, square and ruled. Strong type leads, and colour appears only when something has a state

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

Minerva serves people who are not security specialists: employees who report something in seconds, and IT administrators who need to reach a sound verdict. The interface is bold, plain and exact ([ADR 0043](../adr/0043-bold-black-and-white.md)).

The inspiration is Dell's design of 1996: a page that looks like a printed catalogue, with heavy sans-serif headlines, boxes with hard edges and flat blocks of black. We take that directness, not the period: no pictures as text, no bevels, no patterns, no serif text. When a rule below and the inspiration disagree, the rule counts.

- **Black and white.** White ground, black ink, black edges, and the reverse in the dark. Colour belongs to states, so it is noticed when it appears.
- **Type leads.** A few very heavy headlines, small bold capitals for names, and regular text for everything that explains.
- **Lines, not shadows.** Square corners and solid edges order the page. A hard shadow lifts the one thing that lies above the rest.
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
| Navigation | `Sidebar` at the left, on the ground | `SiteNav`, a bar over the full width at the top |
| On a phone | Logo and menu button at the top, navigation in a drawer | The same bar, sections in a drawer |
| Content | One area that fills the window beside the navigation and scrolls by itself | Bands over the full width, then `SiteFooter` |
| Density | Compact: lists, tables, lines | Spacious: one idea for each band |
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
  navigation content                          phone
```

- **Frame.** One line separates the navigation from the content. Both reach the edges of the window.
- **Navigation.** Every place has an icon and a label. Two levels at most; a third belongs on the page as `Tabs`. Settings stand at the bottom. The sidebar is open on wide windows, a rail of icons on medium ones and a drawer on phones.
- **Inside the content.** Separate things with space and lines before you reach for a card. `StatCard` is made for this place. A quoted email keeps its own card, because the edge is what marks it as foreign.
- **Page title.** One `h1`, in the `h3` or `title` size. Large headlines belong to websites.
- **Width follows the task:**

  | Task | Width |
  | --- | --- |
  | Read, answer, go through a short list | One narrow column, centred |
  | Compare figures or settings | A medium column with a grid |
  | Calendar, wide table | The whole area |

- **Actions.** One primary action for each page, near the title or the thing it changes. Filters and search stand beside the title.
- **Side panel.** A second panel, such as an assistant or details, stands beside the content on wide windows, separated by a line. Where there is no room it becomes a `Drawer`.
- **Going deeper.** A page below another one starts with a `Breadcrumb`.
- **Phones.** Same app, same order, one column. Main actions may take the full width. Tables use short headings or become lists. Design for 320px first.
- **Phone-only apps** with three to five places may use `BottomNav` instead of the drawer. Never use both.

The Outlook task pane has neither layout: Outlook brings its own frame. Show the task alone, without navigation, logo or footer.

### Website

- **Frame.** A `Container` holds the content column. `GridRails` and `SectionRule` draw the grid with lines.
- **Rhythm.** Bands with the large section spacing, the medium one where two bands belong together. One band may be reversed, see [Choose the ground](#4-choose-the-ground).
- **Section.** `SectionHeader` (`EyebrowPill`, headline, one supporting sentence), then a grid of `FeatureCard`. Headlines and text start at the left edge, in line with the content below.
- **Headlines** use the `h2` size and larger. On phones they step down (`stepDown`).
- **Action.** One primary button in the bar, the same on every page.

## 4. Choose the ground

There are two, light and dark. In code they are called `paper` and `night`. The person or the system decides, not the content of the page. It belongs to a whole view.

A website may reverse one band or one card with `data-ground="night"`, to set it apart. An application never does.

How a view asks for its ground: [The two grounds](../../packages/ui/docs/guides/grounds.md). Components follow the ground by themselves as long as they use semantic tokens.

## 5. Colour

Use semantic tokens (`bg-card`, `text-muted-foreground`), never a palette colour or a value.

| Role | Token | Use |
| --- | --- | --- |
| Ground | `background` | The page. Never a card. |
| Surface | `card`, `popover` | Cards, dialogs, menus |
| Quiet surface | `muted`, `secondary-on-card` | Reporter feedback, code, chips. Never behind a list, a group of tiles or the facts of a page: there a line does the work. |
| Text | `foreground` | Everything people need |
| Supporting text | `muted-foreground` | One or two explaining sentences, placeholders. Never something people must act on. |
| Primary action | `primary` | The one call to action |
| Edges and dividers | `border` | Around cards and tables, and between rows |
| Quiet lines | `border-quiet` | Many lines close together, such as the hours of a calendar. Too faint to mark a control. |
| Control edges | `input` | Fields and unchecked controls |
| On, checked, selected | `foreground` | The reversed ground |
| Hard shadow | `raised` | Through `shadow-raised`, for what lies above the page |
| State | `info`, `success`, `warning`, `error`, `suspicious` | The solid fill of a badge. Each has a `-foreground` for the words on it. |

### What a colour means

| Colour | Means | Never |
| --- | --- | --- |
| Black and white | Everything without a state: actions, selection, structure | |
| Blue, `info` | Good to know, or in progress | An action |
| Green, `success` | A step worked, such as "Released" | A verdict. An email never gets a green mark |
| Amber, `warning` | Waiting, needs care soon, or a hidden character | |
| Red, `error` | Something failed, a form error, an action that cannot be undone | A verdict |
| Violet, `suspicious` | An email that may be an attack | A decoration, a selected state, an action |

No email looks safer than it is: "Safe to release" is a sentence without a colour, because a check can miss an attack.

**The words carry the verdict, the colour helps to find it.** A coloured badge always says its state, such as "Suspicious", and the reason stands beside it. The backend decides the state; the page never works it out from the content of an email.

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

The fonts of the device: Arial Black for headlines, Helvetica or Arial for text. Roboto Mono, delivered with the library, is for technical values. Four voices:

- **It states:** Arial Black, in the display sizes. Headlines, titles, figures. The largest sizes of websites are in capitals.
- **It names:** small bold capitals. Buttons, field labels, column headings, badges, the word above a headline.
- **It explains:** regular. Paragraphs, options, navigation, table cells.
- **It proves:** Roboto Mono. Numbers, times, addresses, technical results.

**Never set a text from outside in capitals.** They hide look-alikes, such as I and l. The parts of `/security` keep their own letters wherever they stand. Don't undo it.

| Size | For |
| --- | --- |
| `display`, `display-alt`, `h2` | Websites only |
| `h3` | The title of an application page, a key figure |
| `quote` | One highlighted sentence. A `Heading` only if it heads the part below it, otherwise a `Text` |
| `title` | The title of a compact page, a dialog or a card |
| `lead` | One sentence under a headline, or a small heading inside a card |
| `body` | Anything longer than two lines |
| `label` | Controls, tables, navigation |
| `caption` | Short additions. Never essential information. |
| `badge` | The one word of a `Badge` or an `InfoFlag`. Nothing else |

- **There is no medium weight.** Something that has to stand out is a heading, a name or a value: `Heading` in `lead`, or `Text` in `name` or `data`. In a sentence it is `<strong>`.
- Don't set the display style below the `title` size.
- Never set running text in bold or in capitals. If everything is heavy, nothing is named.
- Leave letter spacing to the size token.
- A badge or a flag stands above the title it belongs to, not below.
- Choose a heading level by the outline of the page, then a size by its look.

## 8. Space, shape and depth

**Space.** Steps of 4px, plus 10px as the default gap between small things. Less space inside a group than around it. Use `Stack` for gaps.

**Shape.** Every corner is square. Only what is a circle by nature is round: radio buttons and small dots. The radius tokens keep their names (`sm` to `xl`) and are all zero, so take the one that fits the thing.

**Edges.** A thin line around cards, fields and buttons. A heavy one around a table, a dialog and a drawer. Edges are drawn as a ring or a shadow, not as a border on the card, so they take no room.

**Depth.** There are no soft shadows. `shadow-raised` is hard and stands to the lower right. It is for what lies above the page: dialogs, menus, toasts, an open card, and at most one highlighted card in a view. In the dark it is grey, so it stays apart from the edge.

**Icons.** Lucide, with a heavy stroke, square ends and sharp corners. The base styles do this for every icon.

## 9. Interaction and motion

| State | How it shows |
| --- | --- |
| Hover | One visible step in the fill: `accent`, the same for every quiet control, row and option. Muted text turns to full ink on it. Never the only sign that something can be pressed. |
| Pressed | The button moves down slightly |
| Current place | The reversed ground and a bold label |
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

## 11. Build a screen in this look

Work in this order. Each step only adds what the one before could not say.

1. **Write the words first.** One headline that states the point, one sentence that explains it, one action. If the page works as plain text, the design only has to order it.
2. **Set the type.** One heavy headline, at the left. Names in small bold capitals, everything else regular. Jump clearly in size from one level to the next; two sizes that are nearly the same look like a mistake.
3. **Put it on the grid.** Everything in a band shares one left edge. Leave the right side empty rather than centring. Only what stands alone is centred: `EmptyState`, an error page, the label of a tile.
4. **Separate with space, then with a line.** A list or a row of facts gets a line between its rows and stands directly on the page, without a fill.
5. **Add a box** only for a thing people can pick up as one: a card, a tile, a quoted email. Boxes stand side by side with a gap. Never put a card into a card.
6. **Reverse one thing.** Black is the strongest tool: the primary action, the current place, the chosen option. On a website also one band or one card. If two things compete, one is too many.
7. **Add colour last,** and only if something has a state. A finished page without a state has no colour.
8. **Check it in the dark, at 320px and in grey.** The order must still be clear.

| Need | Use |
| --- | --- |
| The top of a website page | `Heading` in `display`, a `Text`, one or two `Button`s, all at the left |
| A band of a website | `Section`, `Container`, `SectionHeader`, then a grid of `FeatureCard` |
| The one reversed band | `<Section data-ground="night" className="bg-background text-foreground">` |
| The top of an application page | `Breadcrumb` if there is a page above, then the badge, the title, one sentence. Actions at the right, below the title on phones |
| Key figures | `StatCard`s side by side |
| Facts | `DescriptionList`, or rows between lines |
| A process | `WorkflowSteps`, or numbers in the headline face |
| Data | `Table`, with states as `Badge` and values in Roboto Mono |

**What breaks the look**

| Don't | Instead |
| --- | --- |
| A grey area behind a group | Space, or a line |
| Round corners, soft shadows, gradients, see-through panels | Square boxes and solid edges. Tailwind's classes for the others, such as `rounded-2xl` and `shadow-md`, do nothing here |
| Hard shadows on every card | `shadow-raised` for what lies above the page, and one highlighted card |
| A colour to make the page friendlier | A stronger headline, or a reversed band |
| Centred paragraphs and headlines | The left edge |
| Bold or capitals in running text | Regular text, and a better headline |
| A badge below or behind a title | Above it |
| A thin or a round icon set | The icons of `/icons` |

Whole screens to start from are in Storybook under **Examples** and **Views**.

## 12. Design a new component

1. **Check that it is needed.** Can existing components be composed? Two uses in different places are a reason, one is not.
2. **Start from shadcn** and Base UI: same names, same behaviour. Write down every deviation and its reason.
3. **Use semantic tokens only.** If none fits, take the closest and add a line to [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md). Never invent a value. A component with its own surface also sets `--behind` to that colour.
4. **Design every state:** default, hover, focus, pressed, on, disabled, invalid, loading, empty, long text.
5. **Check both grounds** at 320px and 1280px, on the ground and on a card.
6. **Decide what is hostile.** Content from outside goes through `/security`, and such a component takes strings, not children.
7. **No fixed words.** Text comes from the `ui` namespace.
8. **Document it once,** in `packages/ui/docs/components/<name>.md`: when to use it, when not, what must stay and why. Add stories that test its measurements. Change this document only if a general rule changes.

## 13. Words, pictures and logo

**Words.** Finding, reason, next step, without alarm or blame. The rules and examples are in [Writing style](../../packages/ui/docs/guides/writing-style.md).

**Pictures.** The product is the picture: real screens with invented senders and `example.com` addresses. No photography, illustration, hooded hackers, padlocks or shields. Faces appear only as small avatars. Connector logos keep their own colours. Show logos of customers only if they really use Minerva.

**Logo.** The owl appears only as the logo and app icon. It never means "safe" or "suspicious" and never stands inside a reported email. Its rules are on the [Logo page](../../packages/ui/docs/components/logo.md).

## Origin

The first tokens, type scale and measurements were adapted from Cal.com's website and then changed for Minerva. The original selectors and typefaces are in the git history of this file and in [ADR 0013](../adr/0013-inter-replaces-cal-sans-for-display.md). The look of today replaced it on 25 December 2026 ([ADR 0043](../adr/0043-bold-black-and-white.md)).
