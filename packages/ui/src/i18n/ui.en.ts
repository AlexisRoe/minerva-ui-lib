/*
 * The library's own strings: the `ui` namespace (spec 6.1, rule 3). English ships first. A new
 * language adds a file with the same keys; the type below makes a missing key a type error.
 */
/** Every word the library says itself, in English. */
export const uiEn = {
  activityCalendar: {
    /** One day in words, for screen readers and below the calendar. */
    day: '{{date}}: {{reports}}',
    /** Below the calendar while no day is selected. */
    month: 'This month: {{reports}}',
    reports_zero: 'no reports',
    reports_one: '{{count}} report',
    reports_other: '{{count}} reports',
  },
  siteFooter: {
    /** What screen readers call the navigation, unless the app names it. */
    label: 'Footer',
  },
  siteNav: {
    /** The button that opens the sections on a narrow screen, and the title of what it opens. */
    menu: 'Menu',
  },
  bottomNav: {
    /** What screen readers call the navigation, unless the app names it. */
    label: 'Main',
  },
  breadcrumb: {
    /** The house that stands for the start page. */
    home: 'Start page',
    /** What screen readers call the navigation. */
    label: 'Breadcrumb',
    /** The three dots that stand for levels left out. */
    more: 'More levels',
  },
  chart: {
    /** While the figures are on their way. */
    loading: 'Loading the chart',
    /** There is nothing to count so far. */
    empty: {
      title: 'No figures yet',
      reason: 'The chart starts with the first one.',
    },
    /** The server left the figures out, because the group is too small. */
    private: {
      title: 'Hidden for privacy',
      reason: 'This group is so small that a figure could point to one person.',
    },
    failed: {
      title: 'The chart could not be loaded',
      reason: 'Try again in a few minutes.',
      retry: 'Try again',
    },
    /** The button that opens the table below a chart. */
    numbers: 'Show the numbers',
    /** Above the table that takes the place of a chart with too many datasets. */
    tooMany: 'A chart can show {{most}} datasets at most, and these are {{count}}. So here are the numbers instead.',
    /** In place of a figure that nobody counted. */
    noValue: 'no value',
    /** One point in words. The values are a list of `value`, or one number. */
    sentence: '{{point}}: {{values}}.',
    value: '{{name}} {{value}}',
    /** The name at the end of a line. The number follows it. */
    named: '{{name}}:',
    /** At the dashed line. */
    goal: 'Goal: {{value}}',
    goalSentence: 'The goal is {{value}}.',
    /** A point that came without a name. */
    point: 'Point {{number}}',
  },
  combobox: {
    /** The button that empties the field. */
    clear: 'Clear',
    /** The button that opens the list. */
    open: 'Show options',
  },
  emailSummaryCard: {
    /** Says that what follows is quoted, and not Minerva speaking. */
    label: 'Reported email',
    subject: 'Subject',
    sender: 'Sender',
    address: 'Address',
    received: 'Received',
    links: 'Links',
    attachments: 'Attachments',
  },
  errorPage: {
    /** The page shown instead of the app when something in it failed. */
    title: 'This page could not be shown',
    description: 'Something went wrong on our side. Reload the page, or try again in a few minutes.',
    reload: 'Reload page',
  },
  field: {
    /** Starts every error message (spec 5.3, "Invalid field"). */
    errorPrefix: 'Check this:',
  },
  navigationMenu: {
    /** What screen readers call the navigation, unless the app names it. */
    label: 'Main',
  },
  notFoundPage: {
    title: 'This page does not exist',
    description: 'The link may be old, or the page has moved.',
    home: 'Go to the start page',
  },
  numberField: {
    decrease: 'Decrease',
    increase: 'Increase',
    /** What screen readers call the input, instead of "edit text". */
    role: 'Number field',
  },
  overlay: {
    /** The X in the corner of a dialog or a drawer. */
    close: 'Close',
  },
  pagination: {
    /** What screen readers call the navigation. */
    label: 'Pagination',
    previous: 'Previous',
    next: 'Next',
    /** The full names, for screen readers and for narrow screens, where only the arrow shows. */
    previousPage: 'Go to previous page',
    nextPage: 'Go to next page',
    /** The three dots that stand for pages left out. */
    more: 'More pages',
  },
  progress: {
    /** What screen readers say while nobody knows how far it is. */
    unknown: 'In progress',
  },
  searchField: {
    clear: 'Clear search',
  },
  security: {
    code: {
      /** After the number of a marked line, for screen readers. */
      mark: 'evidence',
      empty: 'This text is empty.',
      /** After the start of a long line, before the button that shows more of it. */
      missing_one: '{{count, number}} more character',
      missing_other: '{{count, number}} more characters',
      more: 'Show more',
      /** The same button for screen readers. It starts with the words people see. */
      moreOfLine: 'Show more of line {{line}}',
      /** The search field of a long text. The search of the browser would miss lines. */
      search: 'Search all {{lines, number}} lines',
      previous: 'Previous line found',
      next: 'Next line found',
      found_one: '{{at, number}} of {{count, number}} line: line {{line}}.',
      found_other: '{{at, number}} of {{count, number}} lines: line {{line}}.',
      notFound: 'Not found.',
      /** After `found`, for a line that is too long to open by itself. */
      deeper: 'The words are in the part of the line that is not shown yet.',
      copy: 'Copy all lines',
      /** Beside the copy button. */
      copyHolds: 'The copy holds working addresses and hidden characters.',
      copied: 'Copied. The addresses in it work, so do not open them.',
      copiedPartly: 'Only the lines in view were copied. Select inside the text to copy more.',
      copyFailed: 'Could not copy. Select the lines and copy them by hand.',
      tooLong: 'Only the first {{shown, number}} of {{total, number}} lines are shown.',
      /** On paper only. */
      printed: 'Only {{shown, number}} of {{total, number}} lines are printed.',
    },
    hidden: {
      /** Read by screen readers and shown on hover for each marker in untrusted text. */
      label: 'Hidden character: {{name}}',
      names: {
        lre: 'left-to-right embedding',
        rle: 'right-to-left embedding',
        pdf: 'end of direction change',
        lro: 'left-to-right override',
        rlo: 'right-to-left override',
        lri: 'left-to-right isolate',
        rli: 'right-to-left isolate',
        fsi: 'first strong isolate',
        pdi: 'end of isolate',
        lrm: 'left-to-right mark',
        rlm: 'right-to-left mark',
        alm: 'Arabic letter mark',
        zwsp: 'zero-width space',
        zwnj: 'zero-width non-joiner',
        zwj: 'zero-width joiner',
        wj: 'word joiner',
        bom: 'zero-width no-break space',
        softHyphen: 'soft hyphen',
        tab: 'tab',
        lineBreak: 'line break',
        carriageReturn: 'carriage return',
        lineSeparator: 'line separator',
        paragraphSeparator: 'paragraph separator',
        control: 'control character',
        format: 'invisible formatting character',
        blank: 'blank letter',
        invalid: 'broken character',
      },
    },
    /** After text that was cut. */
    truncated: 'Shortened: showing {{shown}} of {{total}} characters.',
    url: {
      punycode: 'International address, shown in its coded form (Punycode).',
      copy: 'Copy address',
      copied: 'Copied in a form that does not open as a link.',
      copyFailed: 'Could not copy. Select the address and copy it by hand.',
    },
  },
  sidebar: {
    /** What screen readers call the navigation, unless the app names it. */
    label: 'Main',
    /** The button that opens the drawer on a narrow screen, and the title of the drawer. */
    menu: 'Menu',
    /** The button that switches between the open sidebar and the rail of icons. */
    collapse: 'Collapse the sidebar',
    expand: 'Open the sidebar',
  },
  skipLink: {
    label: 'Skip to main content',
  },
  spinner: {
    /** Hidden text for screen readers. */
    loading: 'Loading',
  },
  table: {
    /** What screen readers call the box around a table that is too wide for its place. */
    scrolls: 'Table, scrolls sideways',
  },
  timeSlots: {
    /** After a time that is no longer free, for screen readers. */
    full: 'full',
  },
  toast: {
    /** The button that dismisses a toast. */
    close: 'Dismiss',
    /** What screen readers call the corner where toasts appear. */
    region: 'Notifications',
  },
  weekCalendar: {
    /** What screen readers call the buttons that choose the day where there is room for one only. */
    day: 'Day',
    empty: 'No meetings',
    /** After the time of the current meeting. */
    now: 'now',
    times: '{{start}} to {{end}}',
  },
} as const

/** The same keys, with any words. */
type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> }

/** The shape every language's `ui` strings must have. */
export type UiStrings = Strings<typeof uiEn>
