/*
 * The token source (spec section 5.1): the one place where a value is written (ADR 0033).
 * docs/design/DESIGN.md says when to use which token, and carries these values in its front matter.
 *
 * scripts/generate-css.ts writes css/theme.css and css/variables.css from this file, scripts/generate-design.ts
 * the front matter of DESIGN.md, and CI fails when they are stale. Storybook's Foundations pages, the contrast script and cn() read it too.
 * Change a value here, never in the generated CSS.
 *
 * Every token has a role. Add one only when something uses it, and remove it with its last use.
 */

/** The two grounds. */
export type Ground = 'light' | 'dark'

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
  { label: 'Light Ground', name: 'paper', value: '#FFFFFF', ground: 'light', role: 'The light ground, painted on body.' },
  { label: 'Card', name: 'card', value: '#FFFFFF', ground: 'light', role: 'Card fill. A card is told from the ground by its edge, not by its colour.' },
  { label: 'Wash', name: 'wash', value: '#F2F2F2', ground: 'light', role: "A quiet surface, such as reporter feedback. shadcn's muted maps here (spec 5.1)." },
  { label: 'Ink', name: 'ink', value: '#000000', ground: 'light', role: 'Headlines, text, edges, the primary button and everything selected.' },
  { label: 'Muted', name: 'ink-muted', value: '#555555', ground: 'light', role: 'Supporting sentences. The one grey allowed to carry running text.' },
  { label: 'Black', name: 'black', value: '#000000', ground: 'both', role: 'True black. The same on both grounds.' },
  { label: 'White', name: 'white', value: '#FFFFFF', ground: 'both', role: 'True white. The same on both grounds.' },
  {
    label: 'Hairline',
    name: 'rule',
    value: 'rgba(20, 20, 20, 0.15)',
    ground: 'light',
    role: 'The quiet lines of a grid that would shout in ink, such as the hours of a calendar.',
  },
  { label: 'Slot Grey', name: 'slot', value: '#D9D9D9', ground: 'light', role: 'The fill for a day with reports in the activity calendar. Never a surface.' },
  {
    label: 'Track',
    name: 'track',
    value: '#898989',
    ground: 'both',
    role: 'The track of a switch that is off, and of a slider and a progress bar. Dark enough to be seen, and for the knob on it.',
  },
  { label: 'Info', name: 'info', value: '#0B4FD8', ground: 'light', role: 'Info badges, flags and alerts.' },
  { label: 'Info Wash', name: 'info-wash', value: '#E3ECFF', ground: 'light', role: 'The fill of an info alert.' },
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
    ground: 'light',
    role: 'Warning text, and the code point in a hidden-character marker, on Marker Wash (ADR 0025).',
  },
  {
    label: 'Marker Wash',
    name: 'marker-wash',
    value: '#FFF4D6',
    ground: 'light',
    role: 'The fill of a warning, and the chip behind a hidden-character marker (ADR 0025).',
  },
  { label: 'Error', name: 'error', value: '#C81E1E', ground: 'light', role: 'Form errors, failures, and the action that cannot be undone (ADR 0023).' },
  { label: 'Error Wash', name: 'error-wash', value: '#FDE8E8', ground: 'light', role: 'The fill of an error alert.' },
  { label: 'Success', name: 'success', value: '#14713A', ground: 'light', role: 'Something that worked. Never the verdict on an email (ADR 0044).' },
  { label: 'Success Wash', name: 'success-wash', value: '#E4F5EA', ground: 'light', role: 'The fill of a success alert.' },
  { label: 'Suspicious', name: 'suspicious', value: '#6B21C8', ground: 'light', role: 'Something that may be an attack. Always beside the word (ADR 0044).' },
  { label: 'Suspicious Wash', name: 'suspicious-wash', value: '#F1E8FD', ground: 'light', role: 'The fill of a suspicious alert.' },
  { label: 'Quiet', name: 'quiet', value: '#E6E6E6', ground: 'light', role: 'The fill of what is hovered, and of quiet chips and tracks.' },
  { label: 'Veil', name: 'veil', value: 'rgba(0, 0, 0, 0.55)', ground: 'light', role: 'Overlay backdrop on the light ground (spec 5.3).' },
  // Labels that people name themselves (ADR 0060). Not the colours of the states, and only for Badge.
  { label: 'Label Red', name: 'label-red', value: '#F01C58', ground: 'light', role: 'The square of a red label. Only for Badge, never a state.' },
  { label: 'Label Orange', name: 'label-orange', value: '#D06212', ground: 'light', role: 'The square of an orange label. Only for Badge, never a state.' },
  { label: 'Label Yellow', name: 'label-yellow', value: '#928100', ground: 'light', role: 'The square of a yellow label. Only for Badge, never a state.' },
  { label: 'Label Green', name: 'label-green', value: '#3F9036', ground: 'light', role: 'The square of a green label. Only for Badge, never a state.' },
  { label: 'Label Blue', name: 'label-blue', value: '#0A82D8', ground: 'light', role: 'The square of a blue label. Only for Badge, never a state.' },
  { label: 'Label Purple', name: 'label-purple', value: '#CE3CE9', ground: 'light', role: 'The square of a purple label. Only for Badge, never a state.' },
  { label: 'Label Gray', name: 'label-gray', value: '#737373', ground: 'light', role: 'The square of a gray label. Only for Badge, never a state.' },
  // Dark ground
  { label: 'Dark Ground', name: 'night', value: '#0A0A0A', ground: 'dark', role: 'The dark ground.' },
  { label: 'Night Card', name: 'night-card', value: '#141414', ground: 'dark', role: 'The card plane on the dark ground.' },
  { label: 'Night Bubble', name: 'night-bubble', value: '#2A2A2A', ground: 'dark', role: 'Quiet panels, and the fill of what is hovered on the dark ground.' },
  { label: 'Night Chip', name: 'night-chip', value: '#333333', ground: 'dark', role: 'Quiet chips and tracks on the dark ground.' },
  { label: 'Night Edge', name: 'night-border', value: '#E6E6E6', ground: 'dark', role: 'The solid line around cards and fields on the dark ground.' },
  { label: 'Night Hairline', name: 'night-rule', value: 'rgba(255, 255, 255, 0.2)', ground: 'dark', role: 'The quiet lines of a grid on the dark ground.' },
  {
    label: 'Night Shadow',
    name: 'night-raised',
    value: '#7A7A7A',
    ground: 'dark',
    role: 'The hard shadow on the dark ground. Darker than the edge, so the two stay apart.',
  },
  { label: 'Night Ink', name: 'night-ink', value: '#B3B3B3', ground: 'dark', role: 'Supporting sentences on the dark ground.' },
  { label: 'Night Info', name: 'night-info', value: '#7CB0FF', ground: 'dark', role: 'Info badges, flags and alerts on the dark ground.' },
  { label: 'Night Info Wash', name: 'night-info-wash', value: '#12233F', ground: 'dark', role: 'The fill of an info alert on the dark ground.' },
  { label: 'Night Marker', name: 'night-marker', value: '#FFC53D', ground: 'dark', role: 'Warning text and the hidden-character marker on the dark ground.' },
  {
    label: 'Night Marker Wash',
    name: 'night-marker-wash',
    value: '#33270A',
    ground: 'dark',
    role: 'The fill of a warning, and the chip behind a hidden-character marker, on the dark ground.',
  },
  {
    label: 'Night Error',
    name: 'night-error',
    value: '#FF7A70',
    ground: 'dark',
    role: 'Form errors, failures and the action that cannot be undone, on the dark ground.',
  },
  { label: 'Night Error Wash', name: 'night-error-wash', value: '#3A1614', ground: 'dark', role: 'The fill of an error alert on the dark ground.' },
  { label: 'Night Success', name: 'night-success', value: '#5FD68A', ground: 'dark', role: 'Something that worked, on the dark ground.' },
  { label: 'Night Success Wash', name: 'night-success-wash', value: '#10301D', ground: 'dark', role: 'The fill of a success alert on the dark ground.' },
  { label: 'Night Suspicious', name: 'night-suspicious', value: '#C79BFF', ground: 'dark', role: 'Something that may be an attack, on the dark ground.' },
  {
    label: 'Night Suspicious Wash',
    name: 'night-suspicious-wash',
    value: '#291A3D',
    ground: 'dark',
    role: 'The fill of a suspicious alert on the dark ground.',
  },
  // Labels that people name themselves (ADR 0060). Not the colours of the states, and only for Badge.
  {
    label: 'Night Label Red',
    name: 'night-label-red',
    value: '#E8365F',
    ground: 'dark',
    role: 'The square of a red label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Orange',
    name: 'night-label-orange',
    value: '#C26A00',
    ground: 'dark',
    role: 'The square of an orange label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Yellow',
    name: 'night-label-yellow',
    value: '#FBF07A',
    ground: 'dark',
    role: 'The square of a yellow label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Green',
    name: 'night-label-green',
    value: '#4DAC00',
    ground: 'dark',
    role: 'The square of a green label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Blue',
    name: 'night-label-blue',
    value: '#1A7DEC',
    ground: 'dark',
    role: 'The square of a blue label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Purple',
    name: 'night-label-purple',
    value: '#CC2FD2',
    ground: 'dark',
    role: 'The square of a purple label on the dark ground. Only for Badge, never a state.',
  },
  {
    label: 'Night Label Gray',
    name: 'night-label-gray',
    value: '#A3A3A3',
    ground: 'dark',
    role: 'The square of a gray label on the dark ground. Only for Badge, never a state.',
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

/** Every font role. Text and headlines use the fonts of the device; Roboto Mono ships with the library (ADR 0044). */
export const fonts: readonly FontToken[] = [
  {
    name: 'display',
    family: "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    weights: [900],
    role: 'Every headline, title and key figure, at weight 900.',
  },
  { name: 'body', family: TEXT, weights: [400, 700], role: 'Everything people read, at 400. Names and labels at 700.' },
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

/**
 * Font weights. The fonts of the device have no reliable medium: Arial draws 500 as regular, so what
 * should stand out would not. The names between regular and bold therefore mean one of the two.
 */
export const weights: readonly ScalarToken[] = [
  { name: 'light', value: '400', role: 'The same as normal. Use normal.' },
  { name: 'normal', value: '400', role: 'Everything people read.' },
  { name: 'medium', value: '700', role: 'The same as bold. Use bold, or a voice of Text.' },
  { name: 'semibold', value: '700', role: 'The same as bold. Use bold.' },
  { name: 'bold', value: '700', role: 'Names, small headings and one strong word in a sentence.' },
  { name: 'black', value: '900', role: 'The headline font.' },
]

/** Letter spacing. */
export const tracking: readonly ScalarToken[] = [
  { name: 'normal', value: 'normal', role: 'Running prose.' },
  { name: 'wide', value: '0.6px', role: 'Labels in capitals: buttons, badges, field names, column headings.' },
]

/*
 * Only the space of a band has a name. Everything else uses Tailwind's 4px scale: 10px is 2.5, 24px is 6.
 * These stay out of Tailwind's @theme and are plain :root variables (spec 5.1).
 */
/** The space above and below a band of a page. */
export const spacing: readonly ScalarToken[] = [
  { name: 'section-sm', value: '48px', role: 'The space of a short band.' },
  { name: 'section-md', value: '80px', role: 'The shorter alternate section gap.' },
  { name: 'section-lg', value: '96px', role: 'The standard section gap.' },
]

/** Corner radii. */
export const radius: readonly ScalarToken[] = [
  { name: 'sm', value: '0px', role: 'Day cells, checkboxes, flags. Square, like every step up to xl (ADR 0044).' },
  { name: 'md', value: '0px', role: 'Options, tabs, badges.' },
  { name: 'lg', value: '0px', role: 'Buttons, fields, menus, alerts.' },
  { name: 'xl', value: '0px', role: 'Cards and dialogs.' },
  { name: 'full', value: '9999px', role: 'Radio buttons and small dots. Nothing else is round.' },
]

/** Shadows and focus rings. */
export const shadows: readonly ScalarToken[] = [
  // The first two are edges drawn as a shadow. They read a semantic token, so they follow the ground.
  { name: 'card', value: 'var(--border) 0px 0px 0px 1px', role: 'The edge of a card, a menu and a quoted email.' },
  { name: 'card-ring-strong', value: 'var(--border) 0px 0px 0px 2px', role: 'The heavy edge of a table, a dialog and the feedback card.' },
  { name: 'raised', value: 'var(--raised) 6px 6px 0px 0px', role: 'The hard shadow of dialogs, menus, toasts and the one highlighted card.' },
  {
    name: 'focus-night',
    value: 'rgb(10, 10, 10) 0px 0px 0px 2px, rgb(255, 255, 255) 0px 0px 0px 4px',
    role: 'Focus ring on the dark ground: a 2px gap, then a 2px line, as strong as on the light one.',
  },
]

/** How long one kind of movement takes. */
export interface MotionToken {
  /** What moves, such as `travel`. */
  readonly name: string
  /** Milliseconds. `120` is the class `duration-120`. */
  readonly duration: number
  /** What it is for. */
  readonly role: string
}

/** Durations. Components write the class, and a test holds them to these. */
export const motion: readonly MotionToken[] = [
  { name: 'state-change', duration: 120, role: 'Fills, and small popups that fade in place.' },
  { name: 'travel', duration: 200, role: 'What moves or changes its size, such as a drawer, a toast or an accordion.' },
]

/*
 * Semantic variables (spec 5.4). They switch with data-ground on <html>, and components use only
 * these, never a colour token directly. Values name a colour token, or a raw CSS value where
 * spec 5.3 gives one.
 */
/** A colour or shadow named after its use. It follows the ground, so components use only these. */
export interface SemanticToken {
  /** `card` is `--card` and `bg-card`. */
  readonly name: string
  /** Its value on the light ground: a colour token, `shadow:` with a name, or raw CSS. */
  readonly light: string
  /** Its value on the dark ground, in the same forms. */
  readonly dark: string
  /** What it is for. */
  readonly role: string
  /** Only for the library. Apps get no promise that it stays (ADR 0057). */
  readonly internal?: true
}

/**
 * What a semantic token holds: a colour or a shadow.
 * @param token - the token
 */
export function semanticKind(token: SemanticToken): 'color' | 'shadow' {
  return token.light.startsWith('shadow:') ? 'shadow' : 'color'
}

/** Every semantic token. */
export const semantic: readonly SemanticToken[] = [
  { name: 'background', light: 'paper', dark: 'night', role: 'The ground on body.' },
  {
    name: 'behind',
    light: 'paper',
    dark: 'night',
    role: 'The colour of the surface something lies on. Each surface sets it for its content, for gaps such as in AvatarGroup.',
  },
  { name: 'foreground', light: 'ink', dark: 'white', role: 'Default ink on the ground, and the fill of everything selected.' },
  { name: 'card', light: 'card', dark: 'night-card', role: 'Card plane.' },
  { name: 'card-foreground', light: 'ink', dark: 'white', role: 'Ink on a card.' },
  { name: 'popover', light: 'card', dark: 'night-card', role: 'Menus, popovers and dialogs.' },
  { name: 'popover-foreground', light: 'ink', dark: 'white', role: 'Ink in an overlay.' },
  { name: 'primary', light: 'ink', dark: 'white', role: 'The one call to action per view.' },
  { name: 'primary-foreground', light: 'white', dark: 'night', role: 'Label on the primary action.' },
  { name: 'secondary', light: 'card', dark: 'night-card', role: 'The alternative action, inside an edge in the foreground colour.' },
  { name: 'secondary-foreground', light: 'ink', dark: 'white', role: 'Label on the alternative action.' },
  { name: 'muted', light: 'wash', dark: 'night-bubble', role: 'A quiet surface (spec 5.1).' },
  { name: 'muted-foreground', light: 'ink-muted', dark: 'night-ink', role: 'Supporting sentences.' },
  {
    name: 'accent',
    light: 'quiet',
    dark: 'night-bubble',
    role: 'The fill of everything hovered or highlighted. Muted text turns to full ink on it (ADR 0035).',
  },
  { name: 'accent-foreground', light: 'ink', dark: 'white', role: 'Ink on the accent surface.' },
  { name: 'border', light: 'ink', dark: 'night-border', role: 'The solid line around cards and between rows (ADR 0044).' },
  { name: 'border-quiet', light: 'rule', dark: 'night-rule', role: 'The faint lines of a dense grid, such as the hours of a calendar. Decoration only.' },
  { name: 'raised', light: 'ink', dark: 'night-raised', role: 'The colour of the hard shadow.' },
  { name: 'input', light: 'ink', dark: 'night-border', role: 'The outline of fields and unchecked controls.' },
  { name: 'ring', light: 'ink', dark: 'white', role: 'Focus outline colour (spec 5.3: 2px).' },
  { name: 'overlay', light: 'veil', dark: 'rgba(0, 0, 0, 0.7)', role: 'Overlay backdrop (spec 5.3).' },
  { name: 'destructive', light: 'error', dark: 'night-error', role: 'Form errors (ADR 0023) and the action that cannot be undone (ADR 0024).' },
  { name: 'destructive-foreground', light: 'white', dark: 'night', role: 'Label on the destructive button (ADR 0024).' },
  { name: 'marker', light: 'marker-wash', dark: 'night-marker-wash', role: 'The chip that makes a hidden character visible in untrusted text (ADR 0025).' },
  { name: 'marker-foreground', light: 'marker', dark: 'night-marker', role: 'The code point on the marker chip.' },
  // States (ADR 0044): a solid fill with its ink, for badges and the bar of an alert.
  { name: 'info', light: 'info', dark: 'night-info', role: 'The solid fill of info.' },
  { name: 'info-foreground', light: 'white', dark: 'night', role: 'Ink on the info fill.' },
  { name: 'success', light: 'success', dark: 'night-success', role: 'The solid fill of something that worked.' },
  { name: 'success-foreground', light: 'white', dark: 'night', role: 'Ink on the success fill.' },
  { name: 'warning', light: 'warning', dark: 'warning', role: 'The solid fill of a warning.' },
  { name: 'warning-foreground', light: 'black', dark: 'black', role: 'Ink on the warning fill.' },
  { name: 'error', light: 'error', dark: 'night-error', role: 'The solid fill of a failure.' },
  { name: 'error-foreground', light: 'white', dark: 'night', role: 'Ink on the error fill.' },
  { name: 'suspicious', light: 'suspicious', dark: 'night-suspicious', role: 'The solid fill of something suspicious.' },
  { name: 'suspicious-foreground', light: 'white', dark: 'night', role: 'Ink on the suspicious fill.' },
  // Alerts (ADR 0031): a pale fill, and the ink of the icon and the title on it.
  { name: 'alert-info', light: 'info-wash', dark: 'night-info-wash', role: 'The fill of an info alert.' },
  { name: 'alert-info-foreground', light: 'info', dark: 'night-info', role: 'The icon and title of an info alert.' },
  { name: 'alert-success', light: 'success-wash', dark: 'night-success-wash', role: 'The fill of a success alert.' },
  { name: 'alert-success-foreground', light: 'success', dark: 'night-success', role: 'The icon and title of a success alert.' },
  { name: 'alert-warning', light: 'marker-wash', dark: 'night-marker-wash', role: 'The fill of a warning.' },
  { name: 'alert-warning-foreground', light: 'marker', dark: 'night-marker', role: 'The icon and title of a warning.' },
  { name: 'alert-error', light: 'error-wash', dark: 'night-error-wash', role: 'The fill of an error alert.' },
  { name: 'alert-error-foreground', light: 'error', dark: 'night-error', role: 'The icon and title of an error alert.' },
  { name: 'alert-suspicious', light: 'suspicious-wash', dark: 'night-suspicious-wash', role: 'The fill of a suspicious alert.' },
  { name: 'alert-suspicious-foreground', light: 'suspicious', dark: 'night-suspicious', role: 'The icon and title of a suspicious alert.' },
  // Labels that people name themselves (ADR 0060): a small square, never a fill behind words and never a state.
  { name: 'label-red', light: 'label-red', dark: 'night-label-red', role: 'The square of a red label. Only for Badge, never for anything else.' },
  { name: 'label-orange', light: 'label-orange', dark: 'night-label-orange', role: 'The square of an orange label. Only for Badge, never for anything else.' },
  { name: 'label-yellow', light: 'label-yellow', dark: 'night-label-yellow', role: 'The square of a yellow label. Only for Badge, never for anything else.' },
  { name: 'label-green', light: 'label-green', dark: 'night-label-green', role: 'The square of a green label. Only for Badge, never for anything else.' },
  { name: 'label-blue', light: 'label-blue', dark: 'night-label-blue', role: 'The square of a blue label. Only for Badge, never for anything else.' },
  { name: 'label-purple', light: 'label-purple', dark: 'night-label-purple', role: 'The square of a purple label. Only for Badge, never for anything else.' },
  { name: 'label-gray', light: 'label-gray', dark: 'night-label-gray', role: 'The square of a gray label. Only for Badge, never for anything else.' },
  { name: 'secondary-on-card', light: 'quiet', dark: 'night-chip', role: 'The quiet fill of chips and tracks.' },
  { name: 'day-reports', light: 'slot', dark: 'night-chip', role: 'A day with reports in the activity calendar.' },
  { name: 'toggle-track', light: 'track', dark: 'track', role: 'The track of a switch that is off, and of a slider, a progress bar and a meter.' },
  { name: 'focus-ring-night', light: 'shadow:focus-night', dark: 'shadow:focus-night', role: 'The focus ring stack on the dark ground.', internal: true },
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
  { fg: 'ink', bg: 'paper', min: 4.5, use: 'Headings and body on the light ground' },
  { fg: 'ink', bg: 'card', min: 4.5, use: 'Headings, body and numerals on a card' },
  { fg: 'ink', bg: 'wash', min: 4.5, use: 'Text on a quiet surface, such as the feedback card' },
  { fg: 'ink-muted', bg: 'card', min: 4.5, use: 'Muted text on a card' },
  { fg: 'ink-muted', bg: 'wash', min: 4.5, use: 'Muted text on a quiet surface' },
  { fg: 'white', bg: 'ink', min: 4.5, use: 'Primary button label, and everything selected' },
  { fg: 'ink', bg: 'slot', min: 4.5, use: 'Numeral on a day with reports' },
  { fg: 'ink', bg: 'quiet', min: 4.5, use: 'Text on a hovered row or control' },
  { fg: 'error', bg: 'quiet', min: 4.5, use: 'Error text on a hovered row' },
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
  { fg: 'ink', bg: 'card', min: 3, use: 'Edges, field outlines and the focus ring' },
  { fg: 'track', bg: 'card', min: 3, use: 'Switch, slider and progress track' },
  { fg: 'white', bg: 'track', min: 3, use: 'Switch knob on the track; filled part of a bar on the dark ground' },
  { fg: 'ink', bg: 'track', min: 3, use: 'Filled part of a slider or progress bar' },
  // Light: datasets of a chart (ADR 0047). Warning is too pale for a thin line, so it has an ink edge.
  { fg: 'ink-muted', bg: 'card', min: 3, use: 'Dataset: an earlier period' },
  { fg: 'info', bg: 'card', min: 3, use: 'Dataset 2' },
  { fg: 'suspicious', bg: 'card', min: 3, use: 'Dataset 6' },
  { fg: 'success', bg: 'card', min: 3, use: 'Dataset 5' },
  { fg: 'error', bg: 'card', min: 3, use: 'Dataset 4' },
  // Light: the square of a label in Badge (ADR 0060)
  { fg: 'label-red', bg: 'paper', min: 3, use: 'Red label on the light ground' },
  { fg: 'label-red', bg: 'card', min: 3, use: 'Red label on a card' },
  { fg: 'label-red', bg: 'quiet', min: 3, use: 'Red label on a hovered row' },
  { fg: 'label-orange', bg: 'paper', min: 3, use: 'Orange label on the light ground' },
  { fg: 'label-orange', bg: 'card', min: 3, use: 'Orange label on a card' },
  { fg: 'label-orange', bg: 'quiet', min: 3, use: 'Orange label on a hovered row' },
  { fg: 'label-yellow', bg: 'paper', min: 3, use: 'Yellow label on the light ground' },
  { fg: 'label-yellow', bg: 'card', min: 3, use: 'Yellow label on a card' },
  { fg: 'label-yellow', bg: 'quiet', min: 3, use: 'Yellow label on a hovered row' },
  { fg: 'label-green', bg: 'paper', min: 3, use: 'Green label on the light ground' },
  { fg: 'label-green', bg: 'card', min: 3, use: 'Green label on a card' },
  { fg: 'label-green', bg: 'quiet', min: 3, use: 'Green label on a hovered row' },
  { fg: 'label-blue', bg: 'paper', min: 3, use: 'Blue label on the light ground' },
  { fg: 'label-blue', bg: 'card', min: 3, use: 'Blue label on a card' },
  { fg: 'label-blue', bg: 'quiet', min: 3, use: 'Blue label on a hovered row' },
  { fg: 'label-purple', bg: 'paper', min: 3, use: 'Purple label on the light ground' },
  { fg: 'label-purple', bg: 'card', min: 3, use: 'Purple label on a card' },
  { fg: 'label-purple', bg: 'quiet', min: 3, use: 'Purple label on a hovered row' },
  { fg: 'label-gray', bg: 'paper', min: 3, use: 'Gray label on the light ground' },
  { fg: 'label-gray', bg: 'card', min: 3, use: 'Gray label on a card' },
  { fg: 'label-gray', bg: 'quiet', min: 3, use: 'Gray label on a hovered row' },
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
  // Dark: datasets of a chart (ADR 0047)
  { fg: 'night-info', bg: 'night', min: 3, use: 'Dataset 2 on the dark ground' },
  { fg: 'night-suspicious', bg: 'night', min: 3, use: 'Dataset 6 on the dark ground' },
  { fg: 'night-success', bg: 'night', min: 3, use: 'Dataset 5 on the dark ground' },
  { fg: 'night-error', bg: 'night', min: 3, use: 'Dataset 4 on the dark ground' },
  { fg: 'warning', bg: 'night', min: 3, use: 'Dataset 3 on the dark ground' },
  { fg: 'night-info', bg: 'night-card', min: 3, use: 'Dataset 2 on Night Card' },
  { fg: 'night-suspicious', bg: 'night-card', min: 3, use: 'Dataset 6 on Night Card' },
  { fg: 'night-success', bg: 'night-card', min: 3, use: 'Dataset 5 on Night Card' },
  { fg: 'night-error', bg: 'night-card', min: 3, use: 'Dataset 4 on Night Card' },
  { fg: 'warning', bg: 'night-card', min: 3, use: 'Dataset 3 on Night Card' },
  // Dark: the square of a label in Badge (ADR 0060)
  { fg: 'night-label-red', bg: 'night', min: 3, use: 'Red label on the dark ground' },
  { fg: 'night-label-red', bg: 'night-card', min: 3, use: 'Red label on Night Card' },
  { fg: 'night-label-red', bg: 'night-bubble', min: 3, use: 'Red label on a hovered row on the dark ground' },
  { fg: 'night-label-orange', bg: 'night', min: 3, use: 'Orange label on the dark ground' },
  { fg: 'night-label-orange', bg: 'night-card', min: 3, use: 'Orange label on Night Card' },
  { fg: 'night-label-orange', bg: 'night-bubble', min: 3, use: 'Orange label on a hovered row on the dark ground' },
  { fg: 'night-label-yellow', bg: 'night', min: 3, use: 'Yellow label on the dark ground' },
  { fg: 'night-label-yellow', bg: 'night-card', min: 3, use: 'Yellow label on Night Card' },
  { fg: 'night-label-yellow', bg: 'night-bubble', min: 3, use: 'Yellow label on a hovered row on the dark ground' },
  { fg: 'night-label-green', bg: 'night', min: 3, use: 'Green label on the dark ground' },
  { fg: 'night-label-green', bg: 'night-card', min: 3, use: 'Green label on Night Card' },
  { fg: 'night-label-green', bg: 'night-bubble', min: 3, use: 'Green label on a hovered row on the dark ground' },
  { fg: 'night-label-blue', bg: 'night', min: 3, use: 'Blue label on the dark ground' },
  { fg: 'night-label-blue', bg: 'night-card', min: 3, use: 'Blue label on Night Card' },
  { fg: 'night-label-blue', bg: 'night-bubble', min: 3, use: 'Blue label on a hovered row on the dark ground' },
  { fg: 'night-label-purple', bg: 'night', min: 3, use: 'Purple label on the dark ground' },
  { fg: 'night-label-purple', bg: 'night-card', min: 3, use: 'Purple label on Night Card' },
  { fg: 'night-label-purple', bg: 'night-bubble', min: 3, use: 'Purple label on a hovered row on the dark ground' },
  { fg: 'night-label-gray', bg: 'night', min: 3, use: 'Gray label on the dark ground' },
  { fg: 'night-label-gray', bg: 'night-card', min: 3, use: 'Gray label on Night Card' },
  { fg: 'night-label-gray', bg: 'night-bubble', min: 3, use: 'Gray label on a hovered row on the dark ground' },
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
  { level: '0', color: 'paper', ground: 'light', purpose: 'The page. Cards are the same white inside a solid edge.' },
  { level: '1', color: 'wash', ground: 'light', purpose: 'Quiet panels, such as reporter feedback.' },
  { level: '2', color: 'quiet', ground: 'light', purpose: 'What is hovered, and quiet chips.' },
  { level: '3', color: 'ink', ground: 'light', purpose: 'What is selected, and the primary action.' },
  { level: '0', color: 'night', ground: 'dark', purpose: 'The page.' },
  { level: '1', color: 'night-card', ground: 'dark', purpose: 'Cards and overlays, inside a light edge.' },
  { level: '2', color: 'night-bubble', ground: 'dark', purpose: 'Quiet panels, and what is hovered.' },
  { level: '3', color: 'night-chip', ground: 'dark', purpose: 'Quiet chips and tracks.' },
]
