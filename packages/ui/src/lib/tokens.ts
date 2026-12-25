/*
 * The token source (spec section 5.1): the one place where a value is written (ADR 0033).
 * docs/design/DESIGN.md says when to use which token.
 *
 * scripts/generate-css.ts writes css/theme.css and css/variables.css from this file, and CI fails
 * when they are stale. Storybook's Foundations pages, the contrast script and cn() read it too.
 * Change a value here, never in the generated CSS.
 *
 * Every token has a role. Add one only when something uses it, and remove it with its last use.
 */

/** The two grounds: `paper` is the light mode, `night` the dark one. */
export type Ground = 'paper' | 'night'

/** One colour of the palette. Components use semantic tokens, never these. */
export interface ColorToken {
  /** Its name in words, or the token name when it has none. */
  readonly label: string
  /** Tailwind and CSS name without the prefix: `ink` is `--color-ink` and `text-ink`. */
  readonly name: string
  /** Any CSS colour in hex or `rgba()`. */
  readonly value: string
  /** What it is for, and what it is not for. */
  readonly role: string
  /** The ground it belongs to. */
  readonly ground: Ground | 'both'
}

/** The palette. */
export const colors: readonly ColorToken[] = [
  // Light ground
  { label: 'Paper', name: 'paper', value: '#FFFFFF', ground: 'paper', role: 'The light ground, painted on body.' },
  { label: 'Panel', name: 'panel', value: '#FFFFFF', ground: 'paper', role: 'Table rows and bands.' },
  { label: 'Card', name: 'card', value: '#FFFFFF', ground: 'paper', role: 'Card fill. A card is told from the ground by its edge, not by its colour.' },
  { label: 'Sunken Card', name: 'card-sunken', value: '#F2F2F2', ground: 'paper', role: 'Reporter feedback: a quiet grey inside an edge.' },
  { label: 'Wash', name: 'wash', value: '#F2F2F2', ground: 'paper', role: "Surface behind muted content. shadcn's muted maps here (spec 5.1)." },
  { label: 'Ink', name: 'ink', value: '#000000', ground: 'paper', role: 'Headlines, text, the primary button and everything selected.' },
  { label: 'Ink Soft', name: 'ink-soft', value: '#1A1A1A', ground: 'paper', role: 'Nav labels and table rows on Panel.' },
  { label: 'Link Ink', name: 'link-ink', value: '#000000', ground: 'paper', role: 'Footer and nav anchors only.' },
  { label: 'Muted', name: 'ink-muted', value: '#555555', ground: 'paper', role: 'Supporting sentences. The one grey allowed to carry running text.' },
  { label: 'Black', name: 'black', value: '#000000', ground: 'both', role: 'True black. The same on both grounds.' },
  { label: 'White', name: 'white', value: '#FFFFFF', ground: 'both', role: 'True white. The same on both grounds.' },
  { label: 'Edge', name: 'edge', value: '#000000', ground: 'paper', role: 'The solid line around cards, fields and tables, and between rows (ADR 0043).' },
  {
    label: 'Hairline',
    name: 'rule',
    value: 'rgba(20, 20, 20, 0.15)',
    ground: 'paper',
    role: 'The quiet lines of a grid that would shout in ink, such as the hours of a calendar.',
  },
  { label: 'Slot Grey', name: 'slot', value: '#D9D9D9', ground: 'paper', role: 'The fill for a day with reports in the activity calendar. Never a surface.' },
  {
    label: 'Track',
    name: 'track',
    value: '#898989',
    ground: 'both',
    role: 'The track of a switch that is off, and of a slider and a progress bar. Dark enough to be seen, and for the knob on it.',
  },
  { label: 'Control Edge', name: 'control-edge', value: '#000000', ground: 'paper', role: 'The outline of fields and unchecked controls. Never text.' },
  { label: 'Label Dim', name: 'label-dim', value: '#555555', ground: 'paper', role: 'The weekday labels in the activity calendar.' },
  { label: 'Info', name: 'info', value: '#0B4FD8', ground: 'paper', role: 'Info badges, flags and alerts.' },
  { label: 'Info Wash', name: 'info-wash', value: '#E3ECFF', ground: 'paper', role: 'The fill of an info alert.' },
  {
    label: 'Warning',
    name: 'warning',
    value: '#FFC53D',
    ground: 'both',
    role: 'The fill of a warning badge and the bar of a warning, always with black ink on it. Never text.',
  },
  {
    label: 'Marker',
    name: 'marker',
    value: '#7A4B00',
    ground: 'paper',
    role: 'Warning text, and the code point in a hidden-character marker, on Marker Wash (ADR 0025).',
  },
  {
    label: 'Marker Wash',
    name: 'marker-wash',
    value: '#FFF4D6',
    ground: 'paper',
    role: 'The fill of a warning, and the chip behind a hidden-character marker (ADR 0025).',
  },
  { label: 'Error', name: 'error', value: '#C81E1E', ground: 'paper', role: 'Form errors, failures, and the action that cannot be undone (ADR 0023).' },
  { label: 'Error Wash', name: 'error-wash', value: '#FDE8E8', ground: 'paper', role: 'The fill of an error alert.' },
  { label: 'Success', name: 'success', value: '#14713A', ground: 'paper', role: 'Something that worked. Never the verdict on an email (ADR 0043).' },
  { label: 'Success Wash', name: 'success-wash', value: '#E4F5EA', ground: 'paper', role: 'The fill of a success alert.' },
  { label: 'Suspicious', name: 'suspicious', value: '#6B21C8', ground: 'paper', role: 'Something that may be an attack. Always beside the word (ADR 0043).' },
  { label: 'Suspicious Wash', name: 'suspicious-wash', value: '#F1E8FD', ground: 'paper', role: 'The fill of a suspicious alert.' },
  { label: 'Chip End', name: 'chip-end', value: '#E6E6E6', ground: 'paper', role: 'The fill of what is hovered, and of quiet chips and tracks.' },
  { label: 'Veil', name: 'veil', value: 'rgba(0, 0, 0, 0.55)', ground: 'paper', role: 'Overlay backdrop on the light ground (spec 5.3).' },
  { label: 'Step Ink', name: 'step-ink', value: '#000000', ground: 'paper', role: 'Step numerals.' },
  // Dark ground
  { label: 'Night', name: 'night', value: '#0A0A0A', ground: 'night', role: 'The dark ground.' },
  { label: 'Night Card', name: 'night-card', value: '#141414', ground: 'night', role: 'The card plane on the dark ground.' },
  { label: 'Night Bubble', name: 'night-bubble', value: '#2A2A2A', ground: 'night', role: 'Quiet panels, and the fill of what is hovered on the dark ground.' },
  { label: 'Night Chip', name: 'night-chip', value: '#333333', ground: 'night', role: 'Quiet chips and tracks on the dark ground.' },
  { label: 'Night Edge', name: 'night-border', value: '#E6E6E6', ground: 'night', role: 'The solid line around cards and fields on the dark ground.' },
  { label: 'Night Hairline', name: 'night-rule', value: 'rgba(255, 255, 255, 0.2)', ground: 'night', role: 'The quiet lines of a grid on the dark ground.' },
  {
    label: 'Night Shadow',
    name: 'night-raised',
    value: '#7A7A7A',
    ground: 'night',
    role: 'The hard shadow on the dark ground. Darker than the edge, so the two stay apart.',
  },
  { label: 'Night Ink', name: 'night-ink', value: '#B3B3B3', ground: 'night', role: 'Supporting sentences on the dark ground.' },
  { label: 'Night Info', name: 'night-info', value: '#7CB0FF', ground: 'night', role: 'Info badges, flags and alerts on the dark ground.' },
  { label: 'Night Info Wash', name: 'night-info-wash', value: '#12233F', ground: 'night', role: 'The fill of an info alert on the dark ground.' },
  { label: 'Night Marker', name: 'night-marker', value: '#FFC53D', ground: 'night', role: 'Warning text and the hidden-character marker on the dark ground.' },
  {
    label: 'Night Marker Wash',
    name: 'night-marker-wash',
    value: '#33270A',
    ground: 'night',
    role: 'The fill of a warning, and the chip behind a hidden-character marker, on the dark ground.',
  },
  {
    label: 'Night Error',
    name: 'night-error',
    value: '#FF7A70',
    ground: 'night',
    role: 'Form errors, failures and the action that cannot be undone, on the dark ground.',
  },
  { label: 'Night Error Wash', name: 'night-error-wash', value: '#3A1614', ground: 'night', role: 'The fill of an error alert on the dark ground.' },
  { label: 'Night Success', name: 'night-success', value: '#5FD68A', ground: 'night', role: 'Something that worked, on the dark ground.' },
  { label: 'Night Success Wash', name: 'night-success-wash', value: '#10301D', ground: 'night', role: 'The fill of a success alert on the dark ground.' },
  { label: 'Night Suspicious', name: 'night-suspicious', value: '#C79BFF', ground: 'night', role: 'Something that may be an attack, on the dark ground.' },
  {
    label: 'Night Suspicious Wash',
    name: 'night-suspicious-wash',
    value: '#291A3D',
    ground: 'night',
    role: 'The fill of a suspicious alert on the dark ground.',
  },
]

/** One voice of the typography. */
export interface FontToken {
  /** `display` is `--font-display` and `font-display`. */
  readonly name: string
  /** The font and what replaces it while it loads. */
  readonly family: string
  /** The weights that ship. */
  readonly weights: readonly number[]
  /** What it is for. */
  readonly role: string
}

const TEXT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

/** Every font role. Text and headlines use the fonts of the device; Roboto Mono ships with the library (ADR 0043). */
export const fonts: readonly FontToken[] = [
  {
    name: 'display',
    family: "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    weights: [900],
    role: 'Every headline, title and key figure, at weight 900.',
  },
  { name: 'body', family: TEXT, weights: [400, 700], role: 'Everything people read, at 400. Names and labels at 700.' },
  { name: 'ui', family: TEXT, weights: [400, 700], role: 'Product-UI voice in mockups and topic-tile captions.' },
  { name: 'interface', family: TEXT, weights: [400, 700], role: 'Figures inside product screens, such as calendar numerals.' },
  { name: 'mono', family: "'Roboto Mono', ui-monospace, SFMono-Regular, monospace", weights: [400, 700], role: 'Data: identifiers, times, amounts and code.' },
]

/** One text style: size, line height and weight belong together. */
export interface TextToken {
  /** Its name in words. */
  readonly label: string
  /** `title` is `text-title`. */
  readonly name: string
  /** Pixels at a 16px root. Written to CSS in rem. */
  readonly size: number
  /** Pixels at a 16px root. */
  readonly lineHeight: number
  /** Pixels, or undefined for normal. */
  readonly letterSpacing?: number
  /** The name of a `FontToken`. */
  readonly font: string
  /** One of the weights of that font. */
  readonly weight: number
}

/** Every text style, from large to small. */
export const text: readonly TextToken[] = [
  { label: 'Display', name: 'display', size: 64, lineHeight: 64, letterSpacing: -2, font: 'display', weight: 900 },
  { label: 'Display Alt', name: 'display-alt', size: 56, lineHeight: 58, letterSpacing: -1.5, font: 'display', weight: 900 },
  { label: 'Section Heading', name: 'h2', size: 44, lineHeight: 48, letterSpacing: -1.2, font: 'display', weight: 900 },
  { label: 'Subsection', name: 'h3', size: 30, lineHeight: 36, letterSpacing: -0.8, font: 'display', weight: 900 },
  { label: 'Pull Quote', name: 'quote', size: 24, lineHeight: 30, letterSpacing: -0.5, font: 'display', weight: 900 },
  { label: 'Card Title', name: 'title', size: 20, lineHeight: 26, letterSpacing: -0.3, font: 'display', weight: 900 },
  { label: 'Card Heading', name: 'lead', size: 18, lineHeight: 25.2, font: 'body', weight: 700 },
  { label: 'Body', name: 'body', size: 16, lineHeight: 24, font: 'body', weight: 400 },
  { label: 'Label', name: 'label', size: 14, lineHeight: 20, font: 'body', weight: 400 },
  { label: 'Caption', name: 'caption', size: 12, lineHeight: 16.8, font: 'body', weight: 400 },
  { label: 'Badge', name: 'badge', size: 10, lineHeight: 16, font: 'body', weight: 700 },
  { label: 'Data', name: 'mono', size: 14, lineHeight: 20, font: 'mono', weight: 400 },
]

/** A token with one value, such as a radius. */
export interface ScalarToken {
  /** CSS name without the prefix. */
  readonly name: string
  /** The CSS value. */
  readonly value: string
  /** What it is for. */
  readonly role: string
}

/** Letter spacing. */
export const tracking: readonly ScalarToken[] = [
  { name: 'tight', value: '-0.3px', role: 'Headlines outside the type scale.' },
  { name: 'normal', value: 'normal', role: 'Running prose.' },
  { name: 'wide', value: '0.6px', role: 'Labels in capitals: buttons, badges, field names, column headings.' },
]

/*
 * Spacing stays out of Tailwind's @theme (spec 5.1): --spacing-4 there would make p-4 4px.
 * These are plain :root variables. In classes use Tailwind's 4px scale: 10px is 2.5, 24px is 6.
 */
/** Spaces, as plain CSS variables. */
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

/** Corner radii. */
export const radius: readonly ScalarToken[] = [
  { name: 'xs', value: '0px', role: 'Square, like every step up to xl (ADR 0043).' },
  { name: 'sm', value: '0px', role: 'Day cells, checkboxes, flags.' },
  { name: 'tool', value: '0px', role: 'Toolbar tile.' },
  { name: 'md', value: '0px', role: 'Options, tabs, badges.' },
  { name: 'lg', value: '0px', role: 'Buttons, fields, menus, alerts.' },
  { name: 'xl', value: '0px', role: 'Cards and dialogs.' },
  { name: 'full', value: '9999px', role: 'Radio buttons and small dots. Nothing else is round.' },
]

/** Shadows and focus rings. */
export const shadows: readonly ScalarToken[] = [
  // The first three are edges drawn as a shadow. They read a semantic token, so they follow the ground.
  { name: 'card', value: 'var(--border) 0px 0px 0px 1px', role: 'The edge of a card.' },
  { name: 'card-ring', value: 'var(--border) 0px 0px 0px 1px', role: 'The edge of a quoted email.' },
  { name: 'card-ring-strong', value: 'var(--border) 0px 0px 0px 2px', role: 'The heavy edge of the feedback card.' },
  { name: 'raised', value: 'var(--raised) 6px 6px 0px 0px', role: 'The hard shadow of dialogs, menus, toasts and the one highlighted card.' },
  {
    name: 'focus-night',
    value: 'rgb(10, 10, 10) 0px 0px 0px 2px, rgb(255, 255, 255) 0px 0px 0px 4px',
    role: 'Focus ring on the dark ground: a 2px gap, then a 2px line, as strong as on the light one.',
  },
]

/*
 * Semantic variables (spec 5.4). They switch with data-ground on <html>, and components use only
 * these, never a colour token directly. Values name a colour token, or a raw CSS value where
 * spec 5.3 gives one.
 */
/** A colour, shadow or fill named after its use. It follows the ground, so components use only these. */
export interface SemanticToken {
  /** `card` is `--card` and `bg-card`. */
  readonly name: string
  /** Its value on the light ground: a colour token, `shadow:` with a name, or raw CSS. */
  readonly paper: string
  /** Its value on the dark ground, in the same forms. */
  readonly night: string
  /** What it is for. */
  readonly role: string
  /** A fill is used as `background`. Fills get no Tailwind colour class. */
  readonly kind?: 'fill'
}

/**
 * What a semantic token holds: a colour (which gets a Tailwind class), a shadow or a fill.
 * @param token - the token
 */
export function semanticKind(token: SemanticToken): 'color' | 'shadow' | 'fill' {
  if (token.kind === 'fill') return 'fill'
  return token.paper.startsWith('shadow:') ? 'shadow' : 'color'
}

/** Every semantic token. */
export const semantic: readonly SemanticToken[] = [
  { name: 'background', paper: 'paper', night: 'night', role: 'The ground on body.' },
  {
    name: 'behind',
    paper: 'paper',
    night: 'night',
    role: 'The colour of the surface something lies on. Each surface sets it for its content, for gaps such as in AvatarGroup.',
  },
  { name: 'foreground', paper: 'ink', night: 'white', role: 'Default ink on the ground, and the fill of everything selected.' },
  { name: 'card', paper: 'card', night: 'night-card', role: 'Card plane.' },
  { name: 'card-foreground', paper: 'ink', night: 'white', role: 'Ink on a card.' },
  { name: 'popover', paper: 'card', night: 'night-card', role: 'Menus, popovers and dialogs.' },
  { name: 'popover-foreground', paper: 'ink', night: 'white', role: 'Ink in an overlay.' },
  { name: 'primary', paper: 'ink', night: 'white', role: 'The one call to action per view.' },
  { name: 'primary-foreground', paper: 'white', night: 'night', role: 'Label on the primary action.' },
  { name: 'secondary', paper: 'card', night: 'night-card', role: 'The alternative action, inside an edge in the foreground colour.' },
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
  { name: 'border', paper: 'edge', night: 'night-border', role: 'The solid line around cards and between rows (ADR 0043).' },
  { name: 'border-quiet', paper: 'rule', night: 'night-rule', role: 'The faint lines of a dense grid, such as the hours of a calendar. Decoration only.' },
  { name: 'raised', paper: 'ink', night: 'night-raised', role: 'The colour of the hard shadow.' },
  { name: 'input', paper: 'control-edge', night: 'night-border', role: 'The outline of fields and unchecked controls.' },
  { name: 'ring', paper: 'ink', night: 'white', role: 'Focus outline colour (spec 5.3: 2px).' },
  { name: 'overlay', paper: 'veil', night: 'rgba(0, 0, 0, 0.7)', role: 'Overlay backdrop (spec 5.3).' },
  { name: 'destructive', paper: 'error', night: 'night-error', role: 'Form errors (ADR 0023) and the action that cannot be undone (ADR 0024).' },
  { name: 'destructive-foreground', paper: 'white', night: 'night', role: 'Label on the destructive button (ADR 0024).' },
  { name: 'marker', paper: 'marker-wash', night: 'night-marker-wash', role: 'The chip that makes a hidden character visible in untrusted text (ADR 0025).' },
  { name: 'marker-foreground', paper: 'marker', night: 'night-marker', role: 'The code point on the marker chip.' },
  // States (ADR 0043): a solid fill with its ink, for badges and the bar of an alert.
  { name: 'info', paper: 'info', night: 'night-info', role: 'The solid fill of info.' },
  { name: 'info-foreground', paper: 'white', night: 'night', role: 'Ink on the info fill.' },
  { name: 'success', paper: 'success', night: 'night-success', role: 'The solid fill of something that worked.' },
  { name: 'success-foreground', paper: 'white', night: 'night', role: 'Ink on the success fill.' },
  { name: 'warning', paper: 'warning', night: 'warning', role: 'The solid fill of a warning.' },
  { name: 'warning-foreground', paper: 'black', night: 'black', role: 'Ink on the warning fill.' },
  { name: 'error', paper: 'error', night: 'night-error', role: 'The solid fill of a failure.' },
  { name: 'error-foreground', paper: 'white', night: 'night', role: 'Ink on the error fill.' },
  { name: 'suspicious', paper: 'suspicious', night: 'night-suspicious', role: 'The solid fill of something suspicious.' },
  { name: 'suspicious-foreground', paper: 'white', night: 'night', role: 'Ink on the suspicious fill.' },
  // Alerts (ADR 0031): a pale fill, and the ink of the icon and the title on it.
  { name: 'alert-info', paper: 'info-wash', night: 'night-info-wash', role: 'The fill of an info alert.' },
  { name: 'alert-info-foreground', paper: 'info', night: 'night-info', role: 'The icon and title of an info alert.' },
  { name: 'alert-success', paper: 'success-wash', night: 'night-success-wash', role: 'The fill of a success alert.' },
  { name: 'alert-success-foreground', paper: 'success', night: 'night-success', role: 'The icon and title of a success alert.' },
  { name: 'alert-warning', paper: 'marker-wash', night: 'night-marker-wash', role: 'The fill of a warning.' },
  { name: 'alert-warning-foreground', paper: 'marker', night: 'night-marker', role: 'The icon and title of a warning.' },
  { name: 'alert-error', paper: 'error-wash', night: 'night-error-wash', role: 'The fill of an error alert.' },
  { name: 'alert-error-foreground', paper: 'error', night: 'night-error', role: 'The icon and title of an error alert.' },
  { name: 'alert-suspicious', paper: 'suspicious-wash', night: 'night-suspicious-wash', role: 'The fill of a suspicious alert.' },
  { name: 'alert-suspicious-foreground', paper: 'suspicious', night: 'night-suspicious', role: 'The icon and title of a suspicious alert.' },
  { name: 'secondary-on-card', paper: 'chip-end', night: 'night-chip', role: 'The quiet fill of chips and tracks.' },
  // The Minerva components (docs/components).
  { name: 'pill-foreground', paper: 'black', night: 'white', role: 'The label of the eyebrow.' },
  { name: 'sunken', paper: 'card-sunken', night: 'night-bubble', role: 'The reporter feedback card.' },
  { name: 'anchor', paper: 'link-ink', night: 'white', role: 'Links in the footer.' },
  { name: 'step-numeral', paper: 'step-ink', night: 'white', role: 'Step numerals.' },
  { name: 'info-flag', paper: 'info', night: 'night-info', role: 'The chip of the info flag.' },
  { name: 'info-flag-foreground', paper: 'white', night: 'night', role: 'The words of the info flag.' },
  { name: 'day-reports', paper: 'slot', night: 'night-chip', role: 'A day with reports in the activity calendar.' },
  { name: 'day-selected', paper: 'ink', night: 'white', role: 'The selected day in the activity calendar.' },
  // One token for each use, so a colour can change without touching a component (spec 5.2).
  { name: 'weekday-ink', paper: 'label-dim', night: 'night-ink', role: 'The weekday labels in the activity calendar.' },
  { name: 'day-selected-ink', paper: 'white', night: 'night', role: 'The numeral on the selected day.' },
  { name: 'toggle-track', paper: 'track', night: 'track', role: 'The track of a switch that is off, and of a slider, a progress bar and a meter.' },
  { name: 'focus-ring-night', paper: 'shadow:focus-night', night: 'shadow:focus-night', role: 'The focus ring stack on the dark ground.' },
  { name: 'primary-fill', kind: 'fill', paper: 'ink', night: 'white', role: 'Primary fill, as a background in markup of your own.' },
]

/*
 * Pairs the contrast script checks (spec section 12). Each one is a use in a component.
 * `min` is 4.5 for text and 3 for controls and focus rings (WCAG 2.2 AA). Only pairs in contrast-exceptions.json may fail.
 */
/** Two colours that meet in a component, and how much they must differ. */
export interface ContrastPair {
  /** The text or control: a colour token, or `shadow:` with the name of a focus ring. */
  readonly fg: string
  /** What it lies on: a colour token. */
  readonly bg: string
  /** The lowest ratio: 4.5 for text, 3 for controls and focus rings. */
  readonly min: 4.5 | 3
  /** Where people see it. */
  readonly use: string
}

/** Every pair the contrast check measures. Add one for each new use. */
export const contrastPairs: readonly ContrastPair[] = [
  // Light: text
  { fg: 'ink', bg: 'paper', min: 4.5, use: 'Headings and body on Paper' },
  { fg: 'ink', bg: 'card-sunken', min: 4.5, use: 'Ink on the feedback card' },
  { fg: 'ink-soft', bg: 'panel', min: 4.5, use: 'Table rows on Panel' },
  { fg: 'link-ink', bg: 'paper', min: 4.5, use: 'Footer anchors' },
  { fg: 'ink-muted', bg: 'card', min: 4.5, use: 'Muted text on Card' },
  { fg: 'ink-muted', bg: 'wash', min: 4.5, use: 'Muted text on a quiet surface' },
  { fg: 'white', bg: 'ink', min: 4.5, use: 'Primary button label, and everything selected' },
  { fg: 'step-ink', bg: 'card', min: 4.5, use: 'Step numerals' },
  { fg: 'label-dim', bg: 'card', min: 4.5, use: 'Weekday label on Card' },
  { fg: 'ink', bg: 'slot', min: 4.5, use: 'Numeral on a day with reports' },
  { fg: 'ink', bg: 'chip-end', min: 4.5, use: 'Text on a hovered row or control' },
  { fg: 'error', bg: 'chip-end', min: 4.5, use: 'Error text on a hovered row' },
  { fg: 'error', bg: 'card', min: 4.5, use: 'Error message on Card' },
  { fg: 'white', bg: 'error', min: 4.5, use: 'Error badge, destructive button label' },
  { fg: 'white', bg: 'info', min: 4.5, use: 'Info badge and flag' },
  { fg: 'white', bg: 'success', min: 4.5, use: 'Success badge' },
  { fg: 'black', bg: 'warning', min: 4.5, use: 'Warning badge on both grounds' },
  { fg: 'white', bg: 'suspicious', min: 4.5, use: 'Suspicious badge' },
  { fg: 'info', bg: 'info-wash', min: 4.5, use: 'Title of an info alert' },
  { fg: 'success', bg: 'success-wash', min: 4.5, use: 'Title of a success alert' },
  { fg: 'marker', bg: 'marker-wash', min: 4.5, use: 'Title of a warning; hidden-character marker' },
  { fg: 'error', bg: 'error-wash', min: 4.5, use: 'Title of an error alert' },
  { fg: 'suspicious', bg: 'suspicious-wash', min: 4.5, use: 'Title of a suspicious alert' },
  { fg: 'ink', bg: 'info-wash', min: 4.5, use: 'Text of an info alert' },
  { fg: 'ink', bg: 'success-wash', min: 4.5, use: 'Text of a success alert' },
  { fg: 'ink', bg: 'marker-wash', min: 4.5, use: 'Text of a warning' },
  { fg: 'ink', bg: 'error-wash', min: 4.5, use: 'Text of an error alert' },
  { fg: 'ink', bg: 'suspicious-wash', min: 4.5, use: 'Text of a suspicious alert' },
  // Light: controls and focus
  { fg: 'edge', bg: 'card', min: 3, use: 'Edge of a card and a table' },
  { fg: 'control-edge', bg: 'card', min: 3, use: 'Field outline' },
  { fg: 'ink', bg: 'card', min: 3, use: 'Focus ring' },
  { fg: 'track', bg: 'card', min: 3, use: 'Switch, slider and progress track' },
  { fg: 'white', bg: 'track', min: 3, use: 'Switch knob on the track; filled part of a bar on the dark ground' },
  { fg: 'ink', bg: 'track', min: 3, use: 'Filled part of a slider or progress bar' },
  // Dark: text
  { fg: 'white', bg: 'night', min: 4.5, use: 'Headings and body on the dark ground' },
  { fg: 'night-ink', bg: 'night', min: 4.5, use: 'Muted text on the dark ground' },
  { fg: 'night-error', bg: 'night', min: 4.5, use: 'Error message on the dark ground' },
  { fg: 'white', bg: 'night-card', min: 4.5, use: 'Headings and body on Night Card' },
  { fg: 'night-ink', bg: 'night-card', min: 4.5, use: 'Muted text on Night Card' },
  { fg: 'night-error', bg: 'night-card', min: 4.5, use: 'Error message on Night Card' },
  { fg: 'white', bg: 'night-bubble', min: 4.5, use: 'Headings and body on a quiet surface and a hovered row' },
  { fg: 'night-ink', bg: 'night-bubble', min: 4.5, use: 'Muted text on a quiet surface and a hovered row' },
  { fg: 'night-error', bg: 'night-bubble', min: 4.5, use: 'Error message on a quiet surface and a hovered row' },
  { fg: 'white', bg: 'night-chip', min: 4.5, use: 'Chip labels' },
  { fg: 'night', bg: 'white', min: 4.5, use: 'Primary button label, and everything selected, on the dark ground' },
  { fg: 'night', bg: 'night-info', min: 4.5, use: 'Info badge on the dark ground' },
  { fg: 'night-info', bg: 'night-info-wash', min: 4.5, use: 'Title of an info alert on the dark ground' },
  { fg: 'white', bg: 'night-info-wash', min: 4.5, use: 'Text on the info wash on the dark ground' },
  { fg: 'night', bg: 'night-success', min: 4.5, use: 'Success badge on the dark ground' },
  { fg: 'night-success', bg: 'night-success-wash', min: 4.5, use: 'Title of a success alert on the dark ground' },
  { fg: 'white', bg: 'night-success-wash', min: 4.5, use: 'Text on the success wash on the dark ground' },
  { fg: 'night-marker', bg: 'night-marker-wash', min: 4.5, use: 'Title of a warning on the dark ground' },
  { fg: 'white', bg: 'night-marker-wash', min: 4.5, use: 'Text on the marker wash on the dark ground' },
  { fg: 'night', bg: 'night-error', min: 4.5, use: 'Error badge on the dark ground' },
  { fg: 'night-error', bg: 'night-error-wash', min: 4.5, use: 'Title of an error alert on the dark ground' },
  { fg: 'white', bg: 'night-error-wash', min: 4.5, use: 'Text on the error wash on the dark ground' },
  { fg: 'night', bg: 'night-suspicious', min: 4.5, use: 'Suspicious badge on the dark ground' },
  { fg: 'night-suspicious', bg: 'night-suspicious-wash', min: 4.5, use: 'Title of a suspicious alert on the dark ground' },
  { fg: 'white', bg: 'night-suspicious-wash', min: 4.5, use: 'Text on the suspicious wash on the dark ground' },
  // Dark: controls and focus
  { fg: 'shadow:focus-night', bg: 'night', min: 3, use: 'Focus ring on the dark ground' },
  { fg: 'shadow:focus-night', bg: 'night-card', min: 3, use: 'Focus ring on Night Card' },
  { fg: 'night-border', bg: 'night-card', min: 3, use: 'Edges and field outlines on Night Card' },
  { fg: 'track', bg: 'night-card', min: 3, use: 'Switch, slider and progress track on Night Card' },
  { fg: 'track', bg: 'night', min: 3, use: 'Slider and progress track on the dark ground' },
  { fg: 'night-card', bg: 'track', min: 3, use: 'Switch knob on the track on the dark ground' },
]

/** The surface a translucent colour sits on, for compositing. */
export const translucentBase: Readonly<Record<string, string>> = {
  'night-rule': 'night-card',
}

/** One step of the elevation order. */
export interface Surface {
  /** Higher lies on top of lower. */
  readonly level: string
  /** The name of a colour token. */
  readonly color: string
  /** The ground it belongs to. */
  readonly ground: Ground
  /** What lies on this level. */
  readonly purpose: string
}

/** The elevation order on each ground. */
export const surfaces: readonly Surface[] = [
  { level: '0', color: 'paper', ground: 'paper', purpose: 'The page. Cards are the same white inside a solid edge.' },
  { level: '1', color: 'card-sunken', ground: 'paper', purpose: 'Quiet panels, such as reporter feedback.' },
  { level: '2', color: 'chip-end', ground: 'paper', purpose: 'What is hovered, and quiet chips.' },
  { level: '3', color: 'ink', ground: 'paper', purpose: 'What is selected, and the primary action.' },
  { level: '0', color: 'night', ground: 'night', purpose: 'The page.' },
  { level: '1', color: 'night-card', ground: 'night', purpose: 'Cards and overlays, inside a light edge.' },
  { level: '2', color: 'night-bubble', ground: 'night', purpose: 'Quiet panels, and what is hovered.' },
  { level: '3', color: 'night-chip', ground: 'night', purpose: 'Quiet chips and tracks.' },
]
