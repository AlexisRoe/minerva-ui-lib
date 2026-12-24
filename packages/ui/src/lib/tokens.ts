/*
 * The token source (spec section 5.1): the one place where a value is written (ADR 0033).
 * docs/design/DESIGN.md says when to use which token.
 *
 * scripts/generate-css.ts writes css/theme.css and css/variables.css from this file, and CI fails
 * when they are stale. Storybook's Foundations pages, the contrast script and cn() read it too.
 * Change a value here, never in the generated CSS.
 *
 * "No role yet" marks a token from the first design that nothing uses. Those are listed in
 * docs/design/OPEN-QUESTIONS.md (P1-1). Do not use them in components until the owner gives them a
 * role.
 */

export type Ground = 'paper' | 'night'

export interface ColorToken {
  /** Its name in words, or the token name when it has none. */
  readonly label: string
  /** Tailwind and CSS name without the prefix: `ink` is `--color-ink` and `text-ink`. */
  readonly name: string
  readonly value: string
  readonly role: string
  readonly ground: Ground | 'both'
}

const UNDESCRIBED = 'No role yet.'

export const colors: readonly ColorToken[] = [
  // Light system
  { label: 'Paper', name: 'paper', value: '#F4F4F4', ground: 'paper', role: 'The light ground, painted on body. Never a card fill.' },
  { label: 'Panel', name: 'panel', value: '#FCFCFC', ground: 'paper', role: 'Table rows and bands.' },
  { label: 'Card', name: 'card', value: '#FFFFFF', ground: 'paper', role: 'Card fill and every eyebrow pill. The only true white.' },
  { label: 'Sunken Card', name: 'card-sunken', value: '#F5F5F5', ground: 'paper', role: 'Reporter feedback, going down from white.' },
  { label: 'card-alt', name: 'card-alt', value: '#F7F7F7', ground: 'paper', role: UNDESCRIBED },
  { label: 'wash', name: 'wash', value: '#F3F4F6', ground: 'paper', role: "Surface behind muted content. shadcn's muted maps here (spec 5.1)." },
  { label: 'Ink', name: 'ink', value: '#242424', ground: 'paper', role: 'Heading and display ink; the dark end of the primary button. Not pure black.' },
  { label: 'Ink Soft', name: 'ink-soft', value: '#292929', ground: 'paper', role: 'Nav labels, table rows, the light end of the button gradient.' },
  { label: 'ink-title', name: 'ink-title', value: '#101010', ground: 'paper', role: UNDESCRIBED },
  { label: 'Link Ink', name: 'link-ink', value: '#111111', ground: 'paper', role: 'Footer and nav anchors only.' },
  {
    label: 'Muted',
    name: 'ink-muted',
    value: '#6E6E6E',
    ground: 'paper',
    role: 'Supporting sentences. The one grey allowed to carry running text. Renamed from --color-muted (spec 5.1).',
  },
  { label: 'black', name: 'black', value: '#000000', ground: 'both', role: "The eyebrow pill's label and the inherited default ink." },
  { label: 'white', name: 'white', value: '#FFFFFF', ground: 'both', role: 'Labels on dark fills and headings on midnight (spec 5.1 keeps white and black).' },
  { label: 'link-default', name: 'link-default', value: '#0000EE', ground: 'paper', role: "The browser's default anchor ink. Not a brand blue." },
  {
    label: 'Hairline',
    name: 'rule',
    value: 'rgba(20, 20, 20, 0.15)',
    ground: 'paper',
    role: 'Section rules and in-card dividers, painted as a fill on 1px divs.',
  },
  { label: 'rule-soft', name: 'rule-soft', value: 'rgba(20, 20, 20, 0.07)', ground: 'paper', role: UNDESCRIBED },
  { label: 'line', name: 'line', value: '#E1E2E3', ground: 'paper', role: UNDESCRIBED },
  { label: 'line-strong', name: 'line-strong', value: '#D3D3D3', ground: 'paper', role: UNDESCRIBED },
  { label: 'line-faint', name: 'line-faint', value: '#EEEEEE', ground: 'paper', role: UNDESCRIBED },
  { label: 'Slot Grey', name: 'slot', value: '#E5E7EB', ground: 'paper', role: 'The fill for a day with reports in the activity calendar. Never a surface.' },
  {
    label: 'track',
    name: 'track',
    value: '#898989',
    ground: 'both',
    role: 'The track of a switch that is off, and of a slider and a progress bar. Dark enough to be seen, and for the knob on it.',
  },
  { label: 'Control Edge', name: 'control-edge', value: '#898989', ground: 'paper', role: 'The outline of fields and unchecked controls. Never text.' },
  { label: 'Selected Slate', name: 'selected', value: '#374151', ground: 'paper', role: UNDESCRIBED },
  { label: 'label-muted', name: 'label-muted', value: '#9CA3AF', ground: 'paper', role: UNDESCRIBED },
  { label: 'label-dim', name: 'label-dim', value: '#6B7280', ground: 'paper', role: 'The weekday labels in the activity calendar.' },
  {
    label: 'Info Blue',
    name: 'info',
    value: '#006FBF',
    ground: 'paper',
    role: 'Info flags and info alerts, only on Info Wash (ADRs 0022, 0031). Never a CTA, never a verdict.',
  },
  {
    label: 'Info Wash',
    name: 'info-wash',
    value: '#EFF6FE',
    ground: 'paper',
    role: 'The fill behind the info flag and the info alert; the ink of the info alert on midnight.',
  },
  {
    label: 'Error',
    name: 'error',
    value: '#C62828',
    ground: 'paper',
    role: 'Form errors only: the invalid ring, icon and message (ADR 0023). Never a verdict.',
  },
  {
    label: 'Marker',
    name: 'marker',
    value: '#7A4B00',
    ground: 'paper',
    role: 'The code point in a hidden-character marker, on Marker Wash (ADR 0025). Never a verdict.',
  },
  { label: 'Error Wash', name: 'error-wash', value: 'rgba(198, 40, 40, 0.08)', ground: 'paper', role: 'The fill of an error alert: Error at 8% (ADR 0031).' },
  { label: 'Marker Wash', name: 'marker-wash', value: '#FFF4D6', ground: 'paper', role: 'The chip behind a hidden-character marker (ADR 0025).' },
  { label: 'chip-start', name: 'chip-start', value: '#F7F7F8', ground: 'paper', role: UNDESCRIBED },
  { label: 'chip-end', name: 'chip-end', value: '#EAEAEB', ground: 'paper', role: 'The quiet fill of chips, tracks and the current entry of a menu.' },
  { label: 'chip-ghost', name: 'chip-ghost', value: 'rgba(255, 255, 255, 0.8)', ground: 'paper', role: UNDESCRIBED },
  { label: 'veil', name: 'veil', value: 'rgba(36, 36, 36, 0.2)', ground: 'paper', role: 'Overlay backdrop on Paper (spec 5.3).' },
  { label: 'step-ink', name: 'step-ink', value: 'rgba(20, 20, 20, 0.6)', ground: 'paper', role: 'Roboto Mono step numerals.' },
  // Dark system
  { label: 'Midnight', name: 'night', value: '#0D0C27', ground: 'night', role: "The Inspect view's body fill." },
  { label: 'Night Card', name: 'night-card', value: '#15142E', ground: 'night', role: 'The card plane on midnight.' },
  {
    label: 'Night Bubble',
    name: 'night-bubble',
    value: '#1D1C3C',
    ground: 'night',
    role: 'Quiet panels and chips on midnight. A luminance step, not a tint change.',
  },
  { label: 'night-raised', name: 'night-raised', value: '#2A2947', ground: 'night', role: UNDESCRIBED },
  { label: 'Night chip', name: 'night-chip', value: '#262543', ground: 'night', role: 'Pills and chips on midnight.' },
  { label: 'night-chip-alt', name: 'night-chip-alt', value: '#2C2D42', ground: 'night', role: UNDESCRIBED },
  { label: 'night-border', name: 'night-border', value: '#352F4B', ground: 'night', role: UNDESCRIBED },
  { label: 'Violet', name: 'violet', value: '#6349EA', ground: 'night', role: 'The only saturated accent; the start of every violet gradient.' },
  { label: 'Violet Light', name: 'violet-light', value: '#845CDE', ground: 'night', role: "The CTA gradient's end stop. Never a flat fill alone." },
  {
    label: 'Night Error',
    name: 'night-error',
    value: '#F97066',
    ground: 'night',
    role: 'Form errors on midnight: the invalid ring, icon and message (ADR 0023). Never a verdict.',
  },
  {
    label: 'Night Marker',
    name: 'night-marker',
    value: '#FCD58A',
    ground: 'night',
    role: 'The code point in a hidden-character marker on midnight, on Night Marker Wash (ADR 0025).',
  },
  {
    label: 'Night Marker Wash',
    name: 'night-marker-wash',
    value: '#3A2E12',
    ground: 'night',
    role: 'The chip behind a hidden-character marker on midnight (ADR 0025).',
  },
  {
    label: 'Night Error Wash',
    name: 'night-error-wash',
    value: 'rgba(249, 112, 102, 0.12)',
    ground: 'night',
    role: 'The fill of an error alert on midnight: Night Error at 12% (ADR 0031).',
  },
  {
    label: 'Night Info Wash',
    name: 'night-info-wash',
    value: 'rgba(0, 111, 191, 0.3)',
    ground: 'night',
    role: 'The fill of an info alert on midnight: Info Blue at 30% (ADR 0031).',
  },
  { label: 'violet-pale', name: 'violet-pale', value: '#C292FF', ground: 'night', role: 'The end stop of the violet text gradient.' },
  { label: 'Night Ink', name: 'night-ink', value: 'rgba(255, 255, 255, 0.7)', ground: 'night', role: 'Body copy on midnight.' },
  { label: 'night-ink-soft', name: 'night-ink-soft', value: 'rgba(255, 255, 255, 0.6)', ground: 'night', role: UNDESCRIBED },
  {
    label: 'night-ink-dim',
    name: 'night-ink-dim',
    value: 'rgba(255, 255, 255, 0.4)',
    ground: 'night',
    role: 'The outline of fields and unchecked controls on midnight. Never text.',
  },
  {
    label: 'night-fill',
    name: 'night-fill',
    value: 'rgba(255, 255, 255, 0.1)',
    ground: 'night',
    role: 'The quiet fill of chips, tracks and the current entry of a menu on midnight.',
  },
]

export interface GradientToken {
  readonly name: string
  /** Colour token names, top to bottom. */
  readonly stops: readonly string[]
  readonly role: string
}

export const gradients: readonly GradientToken[] = [
  { name: 'primary', stops: ['ink-soft', 'ink'], role: 'The primary button.' },
  { name: 'secondary', stops: ['panel', 'card'], role: UNDESCRIBED },
  { name: 'tertiary', stops: ['chip-start', 'chip-end'], role: UNDESCRIBED },
  { name: 'panel', stops: ['card', 'line-faint'], role: UNDESCRIBED },
  { name: 'violet', stops: ['violet', 'violet-light'], role: 'The violet CTA: the suggested next step on midnight.' },
  { name: 'violet-deep', stops: ['night-border', 'violet-light'], role: UNDESCRIBED },
  { name: 'violet-text', stops: ['violet', 'violet-pale'], role: 'Violet text on midnight.' },
]

export interface FontToken {
  readonly name: string
  readonly family: string
  readonly weights: readonly number[]
  readonly role: string
}

const INTER = "'Inter', ui-sans-serif, system-ui, sans-serif"

export const fonts: readonly FontToken[] = [
  { name: 'display', family: INTER, weights: [400, 600, 700], role: 'Every headline, section title and lesson name, at weight 600.' },
  { name: 'body', family: INTER, weights: [300], role: 'The body voice at 300: findings, recommendations, lesson text, labels.' },
  { name: 'ui', family: INTER, weights: [400, 500, 600], role: 'Product-UI voice in mockups and topic-tile captions.' },
  { name: 'interface', family: INTER, weights: [400, 500, 600], role: 'Data inside product screens: duration chips, calendar numerals, finding labels.' },
  { name: 'mono', family: "'Roboto Mono', ui-monospace, SFMono-Regular, monospace", weights: [600], role: 'Step numerals in numbered card sequences.' },
]

export interface TextToken {
  readonly label: string
  readonly name: string
  /** Pixels at a 16px root. Written to CSS in rem. */
  readonly size: number
  readonly lineHeight: number
  /** Pixels, or undefined for normal. */
  readonly letterSpacing?: number
  readonly font: string
  readonly weight: number
}

export const text: readonly TextToken[] = [
  { label: 'Display', name: 'display', size: 64, lineHeight: 70.4, font: 'display', weight: 600 },
  { label: 'Display Alt', name: 'display-alt', size: 57, lineHeight: 62.7, font: 'display', weight: 600 },
  { label: 'Section Heading', name: 'h2', size: 48, lineHeight: 52.8, font: 'display', weight: 600 },
  { label: 'Subsection', name: 'h3', size: 32, lineHeight: 38.4, font: 'display', weight: 600 },
  { label: 'Pull Quote', name: 'quote', size: 24, lineHeight: 31.2, font: 'display', weight: 600 },
  { label: 'Card Title', name: 'title', size: 20, lineHeight: 30, font: 'display', weight: 600 },
  { label: 'Card Heading', name: 'lead', size: 18, lineHeight: 23.4, letterSpacing: -0.2, font: 'body', weight: 300 },
  { label: 'Body', name: 'body', size: 16, lineHeight: 24, font: 'body', weight: 300 },
  { label: 'Label', name: 'label', size: 14, lineHeight: 20, letterSpacing: -0.2, font: 'body', weight: 300 },
  { label: 'Caption', name: 'caption', size: 12, lineHeight: 16.8, font: 'body', weight: 300 },
  { label: 'Step Numeral', name: 'mono', size: 14, lineHeight: 14, font: 'mono', weight: 600 },
]

export interface ScalarToken {
  readonly name: string
  readonly value: string
  readonly role: string
}

export const tracking: readonly ScalarToken[] = [
  { name: 'tight', value: '-0.2px', role: 'Labels, card headings and table rows.' },
  { name: 'normal', value: 'normal', role: 'Running prose and every heading.' },
  { name: 'wide', value: '0.2px', role: 'The one 20px/400 label.' },
]

/*
 * Spacing stays out of Tailwind's @theme (spec 5.1): --spacing-4 there would make p-4 4px.
 * These are plain :root variables. In classes use Tailwind's 4px scale: 10px is 2.5, 24px is 6.
 */
export const spacing: readonly ScalarToken[] = [
  { name: 'spacing-2', value: '2px', role: '2xs' },
  { name: 'spacing-4', value: '4px', role: 'xs' },
  { name: 'spacing-8', value: '8px', role: 'sm' },
  { name: 'spacing-10', value: '10px', role: 'The default flex gap.' },
  { name: 'spacing-12', value: '12px', role: 'md' },
  { name: 'spacing-16', value: '16px', role: 'lg' },
  { name: 'spacing-20', value: '20px', role: 'xl' },
  { name: 'spacing-24', value: '24px', role: '2xl' },
  { name: 'spacing-32', value: '32px', role: '3xl' },
  { name: 'spacing-48', value: '48px', role: '4xl' },
  { name: 'section-sm', value: '48px', role: 'Section gap, only in the Inspect view.' },
  { name: 'section-md', value: '80px', role: 'The shorter alternate section gap.' },
  { name: 'section-lg', value: '96px', role: 'The standard section gap.' },
  { name: 'card-padding', value: '24px', role: 'Standard card padding.' },
]

export const radius: readonly ScalarToken[] = [
  { name: 'xs', value: '2px', role: 'Chip strip, micro-bar.' },
  { name: 'sm', value: '4px', role: 'Activity day cell.' },
  { name: 'tool', value: '6px', role: 'Toolbar tile.' },
  { name: 'chip', value: '7px', role: UNDESCRIBED },
  { name: 'md', value: '8px', role: 'Icon tile, inline badge.' },
  { name: 'lg', value: '12px', role: 'Button, alert, sunken card.' },
  { name: 'xl', value: '16px', role: 'Card, panel, dark card.' },
  { name: 'track', value: '29px', role: 'Toggle track: a hard-coded half-height.' },
  { name: 'pill', value: '100px', role: 'Avatar dot, night chip.' },
  { name: 'full', value: '9999px', role: 'Eyebrow pill.' },
]

export const shadows: readonly ScalarToken[] = [
  { name: 'card', value: 'rgba(36, 36, 36, 0.7) 0px 1px 5px -4px, rgba(36, 36, 36, 0.05) 0px 4px 8px 0px', role: 'Card.' },
  {
    name: 'card-ring',
    value: 'rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px',
    role: 'Card with a ring, where a card sits on true white.',
  },
  {
    name: 'card-ring-strong',
    value: 'rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.1) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px',
    role: 'Card with the stronger ring: the sunken feedback card.',
  },
  { name: 'pill', value: 'rgba(34, 42, 53, 0.05) 0px 4px 8px 0px', role: 'Eyebrow pill.' },
  { name: 'inset-dark', value: 'rgba(255, 255, 255, 0.15) 0px 2px 0px 0px inset', role: 'Top light on dark buttons.' },
  { name: 'inset-light', value: 'rgb(255, 255, 255) 0px 2px 0px 0px inset', role: UNDESCRIBED },
  { name: 'track', value: 'rgba(0, 0, 0, 0.16) 0px 1px 1.9px 0px inset', role: 'Toggle track.' },
  { name: 'tile', value: 'rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 0px 2px 0px', role: UNDESCRIBED },
  {
    name: 'focus-night',
    value: 'rgb(43, 37, 75) 0px 0px 0px 2px, rgb(194, 146, 255) 0px 0px 0px 4px, rgb(12, 6, 30) 0px 0px 0px 1px',
    role: 'Focus ring on Midnight: a 2px gap, then a 2px line, as strong as on Paper.',
  },
]

/*
 * Semantic variables (spec 5.4). They switch with data-ground on <html>, and components use only
 * these, never a colour token directly. Values name a colour token, or a raw CSS value where
 * spec 5.3 gives one. Each mapping is listed in OPEN-QUESTIONS.md for review.
 */
export interface SemanticToken {
  readonly name: string
  readonly paper: string
  readonly night: string
  readonly role: string
  /** A fill is a colour or a gradient, used as `background`. Fills get no Tailwind colour class. */
  readonly kind?: 'fill'
}

/** What a semantic variable holds: a colour (a Tailwind colour class), a shadow or a fill. */
export function semanticKind(token: SemanticToken): 'color' | 'shadow' | 'fill' {
  if (token.kind === 'fill') return 'fill'
  return token.paper.startsWith('shadow:') ? 'shadow' : 'color'
}

export const semantic: readonly SemanticToken[] = [
  { name: 'background', paper: 'paper', night: 'night', role: 'The ground on body.' },
  {
    name: 'behind',
    paper: 'paper',
    night: 'night',
    role: 'The colour of the surface something lies on. Each surface sets it for its content, for gaps such as in AvatarGroup.',
  },
  { name: 'foreground', paper: 'ink', night: 'white', role: 'Default ink on the ground.' },
  { name: 'card', paper: 'card', night: 'night-card', role: 'Card plane.' },
  { name: 'card-foreground', paper: 'ink', night: 'white', role: 'Ink on a card.' },
  { name: 'popover', paper: 'card', night: 'night-card', role: 'Menus, popovers and dialogs.' },
  { name: 'popover-foreground', paper: 'ink', night: 'white', role: 'Ink in an overlay.' },
  { name: 'primary', paper: 'ink', night: 'violet', role: 'The one call to action per view.' },
  { name: 'primary-foreground', paper: 'white', night: 'white', role: 'Label on the primary action.' },
  { name: 'secondary', paper: 'card', night: 'night-card', role: 'The alternative action, inside a border in the foreground colour.' },
  { name: 'secondary-foreground', paper: 'ink', night: 'white', role: 'Label on the alternative action.' },
  { name: 'muted', paper: 'wash', night: 'night-bubble', role: 'A quiet surface (spec 5.1).' },
  { name: 'muted-foreground', paper: 'ink-muted', night: 'night-ink', role: 'Supporting sentences.' },
  {
    name: 'accent',
    paper: 'chip-end',
    night: 'night-bubble',
    role: 'The fill of everything hovered or highlighted. Muted text turns to full ink on it (ADR 0035).',
  },
  { name: 'accent-foreground', paper: 'ink', night: 'white', role: 'Ink on the accent surface.' },
  { name: 'border', paper: 'rule', night: 'night-border', role: 'Hairline rules and dividers.' },
  { name: 'input', paper: 'control-edge', night: 'night-ink-dim', role: 'The outline of fields and unchecked controls.' },
  { name: 'ring', paper: 'ink', night: 'violet-pale', role: 'Focus outline colour (spec 5.3: 2px Ink on Paper).' },
  { name: 'overlay', paper: 'veil', night: 'rgba(0, 0, 0, 0.6)', role: 'Overlay backdrop (spec 5.3).' },
  { name: 'destructive', paper: 'error', night: 'night-error', role: 'Form errors (ADR 0023) and the action that cannot be undone (ADR 0024).' },
  { name: 'destructive-foreground', paper: 'white', night: 'night-card', role: 'Label on the destructive button (ADR 0024).' },
  { name: 'marker', paper: 'marker-wash', night: 'night-marker-wash', role: 'The chip that makes a hidden character visible in untrusted text (ADR 0025).' },
  { name: 'marker-foreground', paper: 'marker', night: 'night-marker', role: 'The code point on the marker chip.' },
  // Alerts (ADR 0031): a fill, and the ink of the icon and the title on it.
  { name: 'alert-info', paper: 'info-wash', night: 'night-info-wash', role: 'The fill of an info alert.' },
  { name: 'alert-info-foreground', paper: 'info', night: 'info-wash', role: 'The icon and title of an info alert.' },
  { name: 'alert-warning', paper: 'marker-wash', night: 'night-marker-wash', role: 'The fill of a warning.' },
  { name: 'alert-warning-foreground', paper: 'marker', night: 'night-marker', role: 'The icon and title of a warning.' },
  { name: 'alert-error', paper: 'error-wash', night: 'night-error-wash', role: 'The fill of an error alert.' },
  { name: 'alert-error-foreground', paper: 'error', night: 'night-error', role: 'The icon and title of an error alert.' },
  { name: 'secondary-on-card', paper: 'chip-end', night: 'night-fill', role: 'The quiet fill of chips, tracks and the current entry of a menu.' },
  // The Minerva components (docs/components).
  { name: 'pill-foreground', paper: 'black', night: 'white', role: 'The label of the eyebrow pill.' },
  { name: 'sunken', paper: 'card-sunken', night: 'night-bubble', role: 'The reporter feedback card, and the quieter eyebrow pill.' },
  { name: 'anchor', paper: 'link-ink', night: 'white', role: 'Links in the footer.' },
  { name: 'step-numeral', paper: 'step-ink', night: 'night-ink', role: 'Step numerals.' },
  { name: 'info-flag', paper: 'info-wash', night: 'info-wash', role: 'The chip of the info flag, on Paper only.' },
  { name: 'info-flag-foreground', paper: 'info', night: 'info', role: 'The words of the info flag, on Paper only.' },
  { name: 'day-reports', paper: 'slot', night: 'slot', role: 'A day with reports in the activity calendar, on Paper only.' },
  { name: 'day-selected', paper: 'ink', night: 'ink', role: 'The selected day in the activity calendar, on Paper only.' },
  // One token for each use, so a colour can change without touching a component (spec 5.2).
  { name: 'weekday-ink', paper: 'label-dim', night: 'label-dim', role: 'The weekday labels in the activity calendar, on Paper only.' },
  { name: 'day-selected-ink', paper: 'white', night: 'white', role: 'The numeral on the selected day.' },
  { name: 'toggle-track', paper: 'track', night: 'track', role: 'The track of a switch that is off, and of a slider and a progress bar.' },
  { name: 'focus-ring-night', paper: 'shadow:focus-night', night: 'shadow:focus-night', role: 'The focus ring stack on midnight.' },
  // Button fills. Paper: the Ink gradient with its top light. Midnight:
  // the violet CTA gradient. Hover and press follow shadcn and mix from `primary` and `secondary`.
  { name: 'primary-fill', kind: 'fill', paper: 'gradient:primary', night: 'gradient:violet', role: 'Primary button, as a background image.' },
  { name: 'primary-inset', paper: 'shadow:inset-dark', night: 'none', role: 'Top light on the primary button.' },
]

/*
 * Pairs the contrast script checks (spec section 12). Each one is a use in a component.
 * `min` is 4.5 for text and 3 for controls and focus rings (WCAG 2.2 AA). A background may name a
 * gradient: then every stop is checked. Only pairs in contrast-exceptions.json may fail.
 */
export interface ContrastPair {
  readonly fg: string
  readonly bg: string
  readonly min: 4.5 | 3
  readonly use: string
}

export const contrastPairs: readonly ContrastPair[] = [
  // Paper: text
  { fg: 'ink', bg: 'paper', min: 4.5, use: 'Headings and body on Paper' },
  { fg: 'ink', bg: 'card', min: 4.5, use: 'Headings and body on Card' },
  { fg: 'ink', bg: 'card-sunken', min: 4.5, use: 'Ink on the sunken feedback card' },
  { fg: 'ink-soft', bg: 'panel', min: 4.5, use: 'Table rows on Panel' },
  { fg: 'ink-soft', bg: 'card', min: 4.5, use: 'Nav labels on the white nav pill' },
  { fg: 'link-ink', bg: 'paper', min: 4.5, use: 'Footer anchors on Paper' },
  { fg: 'link-ink', bg: 'card', min: 4.5, use: 'Nav anchors on the white nav pill' },
  { fg: 'ink-muted', bg: 'paper', min: 4.5, use: 'Muted text on Paper' },
  { fg: 'ink-muted', bg: 'card', min: 4.5, use: 'Muted text on Card' },
  { fg: 'black', bg: 'card', min: 4.5, use: 'Eyebrow pill label' },
  { fg: 'white', bg: 'gradient:primary', min: 4.5, use: 'Primary button label' },
  { fg: 'ink', bg: 'card', min: 4.5, use: 'Secondary button label and border on paper' },
  { fg: 'ink', bg: 'gradient:tertiary', min: 4.5, use: 'Secondary button label on a card' },
  { fg: 'step-ink', bg: 'card', min: 4.5, use: 'Step numerals on a topic tile' },
  { fg: 'step-ink', bg: 'paper', min: 4.5, use: 'Step numerals on Paper' },
  { fg: 'black', bg: 'card-sunken', min: 4.5, use: 'Label of the quieter eyebrow pill' },
  { fg: 'label-dim', bg: 'card', min: 4.5, use: 'Weekday label on Card' },
  { fg: 'ink', bg: 'slot', min: 4.5, use: 'Numeral on a day with reports' },
  { fg: 'white', bg: 'ink', min: 4.5, use: 'Numeral on the selected day' },
  { fg: 'info', bg: 'info-wash', min: 4.5, use: 'Info text on Info Wash' },
  { fg: 'ink', bg: 'chip-end', min: 4.5, use: 'Text on a hovered row or control on Paper' },
  { fg: 'error', bg: 'chip-end', min: 4.5, use: 'Error text on a hovered row on Paper' },
  { fg: 'error', bg: 'card', min: 4.5, use: 'Error message on Card' },
  { fg: 'error', bg: 'paper', min: 4.5, use: 'Error message on Paper' },
  { fg: 'white', bg: 'error', min: 4.5, use: 'Destructive button label on Paper' },
  { fg: 'marker', bg: 'marker-wash', min: 4.5, use: 'Hidden-character marker' },
  { fg: 'error', bg: 'error-wash', min: 4.5, use: 'Title of an error alert on Paper' },
  { fg: 'ink', bg: 'error-wash', min: 4.5, use: 'Text of an error alert on Paper' },
  { fg: 'ink', bg: 'info-wash', min: 4.5, use: 'Text of an info alert on Paper' },
  { fg: 'ink', bg: 'marker-wash', min: 4.5, use: 'Text of a warning on Paper' },
  // Paper: controls and focus
  { fg: 'ink', bg: 'paper', min: 3, use: 'Focus ring on Paper' },
  { fg: 'ink', bg: 'card', min: 3, use: 'Focus ring and toggle on-state on Card' },
  { fg: 'track', bg: 'card', min: 3, use: 'Switch, slider and progress track on Card' },
  { fg: 'track', bg: 'paper', min: 3, use: 'Switch, slider and progress track on Paper' },
  { fg: 'white', bg: 'track', min: 3, use: 'Switch knob on the track; filled part of a bar on Midnight' },
  { fg: 'ink', bg: 'track', min: 3, use: 'Filled part of a slider or progress bar on Paper' },
  { fg: 'control-edge', bg: 'card', min: 3, use: 'Field outline on Card' },
  { fg: 'control-edge', bg: 'paper', min: 3, use: 'Field outline on Paper' },
  // Night: text
  { fg: 'white', bg: 'night', min: 4.5, use: 'Headings on Midnight' },
  { fg: 'white', bg: 'night-card', min: 4.5, use: 'Headings on Night Card' },
  { fg: 'white', bg: 'night-bubble', min: 4.5, use: 'Headings on Night Bubble' },
  { fg: 'night-ink', bg: 'night', min: 4.5, use: 'Body copy on Midnight' },
  { fg: 'night-ink', bg: 'night-card', min: 4.5, use: 'Body copy on Night Card' },
  { fg: 'night-ink', bg: 'night-bubble', min: 4.5, use: 'Body copy on Night Bubble' },
  { fg: 'white', bg: 'night-chip', min: 4.5, use: 'Chip labels on midnight' },
  { fg: 'white', bg: 'gradient:violet', min: 4.5, use: 'White label on the violet CTA' },
  { fg: 'white', bg: 'night-fill', min: 4.5, use: 'Label on the ghost action ("Mark as safe")' },
  { fg: 'violet-pale', bg: 'night', min: 4.5, use: 'Violet text gradient end on Midnight' },
  { fg: 'night-error', bg: 'night-card', min: 4.5, use: 'Error message on Night Card' },
  { fg: 'night-error', bg: 'night', min: 4.5, use: 'Error message on Midnight' },
  { fg: 'night-card', bg: 'night-error', min: 4.5, use: 'Destructive button label on Midnight' },
  { fg: 'night-marker', bg: 'night-marker-wash', min: 4.5, use: 'Hidden-character marker on midnight' },
  { fg: 'night-error', bg: 'night-error-wash', min: 4.5, use: 'Title of an error alert on Midnight' },
  { fg: 'white', bg: 'night-error-wash', min: 4.5, use: 'Text of an error alert on Midnight' },
  { fg: 'info-wash', bg: 'night-info-wash', min: 4.5, use: 'Title of an info alert on Midnight' },
  { fg: 'white', bg: 'night-info-wash', min: 4.5, use: 'Text of an info alert on Midnight' },
  { fg: 'white', bg: 'night-marker-wash', min: 4.5, use: 'Text of a warning on Midnight' },
  // Night: focus
  { fg: 'shadow:focus-night', bg: 'night', min: 3, use: 'Night focus ring on Midnight' },
  { fg: 'shadow:focus-night', bg: 'night-card', min: 3, use: 'Night focus ring on Night Card' },
  // Night: controls
  { fg: 'track', bg: 'night-card', min: 3, use: 'Switch, slider and progress track on Night Card' },
  { fg: 'track', bg: 'night', min: 3, use: 'Slider and progress track on Midnight' },
  { fg: 'night-card', bg: 'track', min: 3, use: 'Switch knob on the track on midnight' },
  { fg: 'night-ink-dim', bg: 'night-card', min: 3, use: 'Field outline on Night Card' },
  { fg: 'night-ink-dim', bg: 'night', min: 3, use: 'Field outline on Midnight' },
]

/** The surface a translucent colour sits on, for compositing. */
export const translucentBase: Readonly<Record<string, string>> = {
  'night-fill': 'night-card',
  'error-wash': 'paper',
  'night-error-wash': 'night-card',
  'night-info-wash': 'night-card',
}

export interface Surface {
  readonly level: string
  readonly color: string
  readonly ground: Ground
  readonly purpose: string
}

/* The elevation order on each ground. */
export const surfaces: readonly Surface[] = [
  { level: '0', color: 'paper', ground: 'paper', purpose: 'Body ground for Report, Respond, Understand and Educate.' },
  { level: '1', color: 'panel', ground: 'paper', purpose: 'Bands and table rows, such as the quarantine list.' },
  { level: '2', color: 'card', ground: 'paper', purpose: 'Every card, tile and pill.' },
  { level: '2b', color: 'card-sunken', ground: 'paper', purpose: 'Reporter feedback, going down from white.' },
  { level: '3', color: 'slot', ground: 'paper', purpose: 'Interactive-looking cells inside product views.' },
  { level: '0', color: 'night', ground: 'night', purpose: 'Body ground of the Inspect view.' },
  { level: '1', color: 'night-card', ground: 'night', purpose: 'The card plane on midnight.' },
  { level: '2', color: 'night-bubble', ground: 'night', purpose: 'Quiet panels on midnight.' },
  { level: '3', color: 'night-chip', ground: 'night', purpose: 'Pills and chips on midnight.' },
]
