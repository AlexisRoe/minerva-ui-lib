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
  calendar: {
    /** What screen readers call the buttons for the months. */
    months: 'Month',
    previous: 'Previous month',
    next: 'Next month',
    /** After the date of a day, for screen readers. */
    today: 'today',
    first: 'first day',
    last: 'last day',
    between: 'in the period',
    /** Below the days. The day in the calendar is underlined. */
    todayIs: 'Today is {{date}}.',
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
  copyButton: {
    /** Beside the button, and read aloud. */
    copied: 'Copied.',
    /** The browser refused. Says how to go on. */
    failed: 'Not copied. Select the text and copy it.',
  },
  datePicker: {
    /** The button with the calendar, and the title of what it opens. */
    open: 'Choose a date',
    /** The same button once there is a date. */
    change: 'Change the date, {{date}}',
    /** One letter for each digit, put in the order of the language: MM/DD/YYYY. */
    day: 'DD',
    month: 'MM',
    year: 'YYYY',
    /** What is wrong with a typed date. */
    problems: {
      format: 'Write the date as {{pattern}}, such as {{example}}.',
      year: 'Write the year with four digits, such as {{example}}.',
      impossible: '{{month}} has only {{count}} days.',
      early: 'Choose {{date}} or a later day.',
      late: 'Choose {{date}} or an earlier day.',
      blocked: 'This day cannot be chosen.',
    },
  },
  dateRangePicker: {
    start: 'First day',
    end: 'Last day',
    /** The title of the calendar. */
    title: 'Choose a period',
    /** The buttons with the calendar, and what to do next in it. */
    chooseStart: 'Choose the first day',
    chooseEnd: 'Choose the last day',
    order: 'The last day is before the first day.',
    /** The group of quick choices, and the choices. */
    presets: 'Quick choice',
    lastDays: 'Last {{days}} days',
    lastMonth: 'Last month',
  },
  dateTimePicker: {
    date: 'Date',
    time: 'Time',
    zone: 'Time zone: {{zone}}',
    problems: {
      time: 'Write the time as {{example}}.',
      halfDay: 'Add AM or PM.',
      noDay: 'Add a date.',
      noTime: 'Add a time.',
      /** The hour left out when the clocks go forward. */
      skipped: '{{time}} does not exist on this day, because the clocks go forward.',
      repeated: 'Choose which {{time}} you mean.',
    },
    /** The hour that comes twice when the clocks go back, and the two choices with their distance to UTC. */
    twice: '{{time}} comes twice on this day, because the clocks go back. Which one do you mean?',
    first: 'The first, {{distance}}',
    second: 'The second, {{distance}}',
  },
  dropZone: {
    /** Why a dropped file was refused. Read aloud. After `type` come the names of the files. */
    type: 'Not added, because this kind of file does not fit:',
    several: 'Nothing added. Drop only one file.',
    folder: 'Nothing added. A folder does not fit, so open it and choose a file.',
    /** Some programs promise a file when people drag, and the browser gets none. */
    nothing: 'No file arrived. Save it on your device first, and then choose it.',
    /** After the first three names. */
    more: 'and {{count}} more',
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
  findingList: {
    /** Before the summary, for screen readers. People who see the page read it in the marker. */
    number: 'Finding {{number}}:',
    /** Never "safe": one passed check does not make an email safe. */
    states: {
      suspicious: 'Suspicious',
      warning: 'Warning',
      passed: 'Check passed',
    },
  },
  findingMarker: {
    /** What screen readers call the button with the number. */
    name: 'Finding {{number}}: {{summary}}',
  },
  insights: {
    /** Hidden text for screen readers, in place of a figure that is on its way. */
    loading: 'Loading the figure',
  },
  metricsBar: {
    /** What screen readers call the list. */
    order: 'From the smallest to the largest',
    /** Before a figure. */
    named: '{{name}}:',
    /** In place of a figure that is no number. */
    noValue: 'no value',
    /** Below a log scale. */
    log: 'Each step is ten times the one before.',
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
  pageContents: {
    /** Above the links to the parts of a page, and what screen readers call them. */
    label: 'On this page',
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
      more: 'Show more',
      /** The search field of a long text. The search of the browser would miss lines. */
      search: 'Search all {{lines, number}} lines',
      /** The two arrows beside it: the line found before, and the one after. */
      previous: 'Previous',
      next: 'Next',
      /** What the search is at: the number of the line, then which one of all it found. */
      found: 'Line {{line}}, {{at, number}} of {{of, number}}',
      /** After people copied lines: the addresses in them still open. */
      copied: 'Copied, with working addresses.',
      /** How many lines are printed, shown, copied or found, where that is not all of them. */
      part: 'Lines: {{shown, number}} of {{total, number}}',
    },
    hex: {
      /** The heads of the two outer columns. The first one also starts the sentence about what is chosen. */
      offset: 'Offset',
      text: 'Text',
      /** Beside the file name and after the size, if the file has more bytes than the page. */
      shown: 'bytes {{first, number}} to {{last, number}} shown',
      empty: 'This file is empty.',
      /** A byte for screen readers: its number, one of these, then its place. */
      character: 'character {{character}}',
      space: 'space',
      unprintable: 'not printable',
      at: 'offset {{offset}}',
      /** What the app marks: the name of the list above the table, and where a range is, after its label. */
      marks: 'Marked bytes',
      fromTo: 'offset {{first}} to {{last}}',
      /** What is chosen, after its offset and before its numbers. */
      chosen_one: '{{count, number}} byte chosen',
      chosen_other: '{{count, number}} bytes chosen',
      asText: 'as text “{{text}}”',
      /** The field that leads to a place in the file, its button, and what is wrong with the place. */
      goTo: 'Go to offset',
      go: 'Go',
      missing: 'This file has no such offset. Write one such as 16 or 0x10.',
      /** In place of a page that did not arrive, or that has too many or too few bytes. */
      failed: 'These bytes could not be loaded.',
      refused: 'The answer has the wrong length, so it is not shown.',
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
      hiddenLeftOut: 'This address contained hidden characters. They are left out here.',
      copy: 'Copy address',
      copied: 'Copied in a form that does not open as a link.',
      copyFailed: 'Could not copy. Copy the address below by hand. It does not open as a link.',
      /** What screen readers call the field that appears then. */
      defanged: 'Address that does not open as a link',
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

/** The same for a language with a plural form of its own for millions, such as Spanish, French and Portuguese. */
export type UiStringsWithMany = UiStrings & {
  readonly activityCalendar: { readonly reports_many: string }
  readonly security: { readonly hex: { readonly chosen_many: string } }
}

/** The same for Arabic, which has six plural forms. */
export type UiStringsInArabic = UiStringsWithMany & {
  readonly activityCalendar: { readonly reports_two: string; readonly reports_few: string }
  readonly security: { readonly hex: { readonly chosen_zero: string; readonly chosen_two: string; readonly chosen_few: string } }
}
