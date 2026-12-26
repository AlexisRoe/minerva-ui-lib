import type { UiStrings } from './ui.en.ts'

/*
 * The library's strings in German. It says "du", as Minerva's apps do. What each is for: ui.en.ts.
 */
/** Every word the library says itself, in German. */
export const uiDe: UiStrings = {
  activityCalendar: {
    day: '{{date}}: {{reports}}',
    month: 'Dieser Monat: {{reports}}',
    reports_zero: 'keine Meldungen',
    reports_one: '{{count}} Meldung',
    reports_other: '{{count}} Meldungen',
  },
  siteFooter: {
    label: 'Fußzeile',
  },
  siteNav: {
    menu: 'Menü',
  },
  bottomNav: {
    label: 'Hauptnavigation',
  },
  breadcrumb: {
    home: 'Startseite',
    label: 'Brotkrumen-Navigation',
    more: 'Weitere Ebenen',
  },
  calendar: {
    months: 'Monat',
    previous: 'Voriger Monat',
    next: 'Nächster Monat',
    today: 'heute',
    first: 'erster Tag',
    last: 'letzter Tag',
    between: 'im Zeitraum',
    todayIs: 'Heute ist {{date}}.',
  },
  chart: {
    loading: 'Diagramm wird geladen',
    empty: {
      title: 'Noch keine Zahlen',
      reason: 'Das Diagramm beginnt mit der ersten Zahl.',
    },
    private: {
      title: 'Zum Schutz der Privatsphäre ausgeblendet',
      reason: 'Diese Gruppe ist so klein, dass eine Zahl auf eine einzelne Person hinweisen könnte.',
    },
    failed: {
      title: 'Das Diagramm konnte nicht geladen werden',
      reason: 'Versuche es in ein paar Minuten noch einmal.',
      retry: 'Noch einmal versuchen',
    },
    numbers: 'Zahlen anzeigen',
    tooMany: 'Ein Diagramm kann höchstens {{most}} Datenreihen zeigen, und das hier sind {{count}}. Deshalb stehen hier die Zahlen.',
    noValue: 'kein Wert',
    sentence: '{{point}}: {{values}}.',
    value: '{{name}} {{value}}',
    named: '{{name}}:',
    goal: 'Ziel: {{value}}',
    goalSentence: 'Das Ziel ist {{value}}.',
    point: 'Punkt {{number}}',
  },
  combobox: {
    clear: 'Leeren',
    open: 'Optionen anzeigen',
  },
  copyButton: {
    copied: 'Kopiert.',
    failed: 'Nicht kopiert. Markiere den Text und kopiere ihn.',
  },
  datePicker: {
    open: 'Datum wählen',
    change: 'Datum ändern, {{date}}',
    day: 'TT',
    month: 'MM',
    year: 'JJJJ',
    problems: {
      format: 'Schreibe das Datum als {{pattern}}, zum Beispiel {{example}}.',
      year: 'Schreibe das Jahr mit vier Ziffern, zum Beispiel {{example}}.',
      impossible: '{{month}} hat nur {{count}} Tage.',
      early: 'Wähle {{date}} oder einen späteren Tag.',
      late: 'Wähle {{date}} oder einen früheren Tag.',
      blocked: 'Dieser Tag kann nicht gewählt werden.',
    },
  },
  dateRangePicker: {
    start: 'Erster Tag',
    end: 'Letzter Tag',
    title: 'Zeitraum wählen',
    chooseStart: 'Ersten Tag wählen',
    chooseEnd: 'Letzten Tag wählen',
    order: 'Der letzte Tag liegt vor dem ersten.',
    presets: 'Schnellauswahl',
    lastDays: 'Letzte {{days}} Tage',
    lastMonth: 'Letzter Monat',
  },
  dateTimePicker: {
    date: 'Datum',
    time: 'Uhrzeit',
    zone: 'Zeitzone: {{zone}}',
    problems: {
      time: 'Schreibe die Uhrzeit als {{example}}.',
      halfDay: 'Ergänze AM oder PM.',
      noDay: 'Ergänze ein Datum.',
      noTime: 'Ergänze eine Uhrzeit.',
      skipped: '{{time}} gibt es an diesem Tag nicht, weil die Uhr vorgestellt wird.',
      repeated: 'Wähle, welches {{time}} du meinst.',
    },
    twice: '{{time}} gibt es an diesem Tag zweimal, weil die Uhr zurückgestellt wird. Welches meinst du?',
    first: 'Das erste, {{distance}}',
    second: 'Das zweite, {{distance}}',
  },
  emailSummaryCard: {
    label: 'Gemeldete E-Mail',
    subject: 'Betreff',
    sender: 'Absender',
    address: 'Adresse',
    received: 'Empfangen',
    links: 'Links',
    attachments: 'Anhänge',
  },
  errorPage: {
    title: 'Diese Seite konnte nicht angezeigt werden',
    description: 'Bei uns ist etwas schiefgelaufen. Lade die Seite neu oder versuche es in ein paar Minuten noch einmal.',
    reload: 'Seite neu laden',
  },
  field: {
    errorPrefix: 'Bitte prüfen:',
  },
  insights: {
    loading: 'Die Zahl wird geladen',
  },
  metricsBar: {
    order: 'Vom kleinsten zum größten Wert',
    named: '{{name}}:',
    noValue: 'kein Wert',
    log: 'Jeder Schritt ist zehnmal so groß wie der vorige.',
  },
  navigationMenu: {
    label: 'Hauptnavigation',
  },
  notFoundPage: {
    title: 'Diese Seite gibt es nicht',
    description: 'Der Link ist vielleicht veraltet, oder die Seite ist umgezogen.',
    home: 'Zur Startseite',
  },
  numberField: {
    decrease: 'Verringern',
    increase: 'Erhöhen',
    role: 'Zahlenfeld',
  },
  overlay: {
    close: 'Schließen',
  },
  pageContents: {
    label: 'Auf dieser Seite',
  },
  pagination: {
    label: 'Seitennavigation',
    previous: 'Zurück',
    next: 'Weiter',
    previousPage: 'Zur vorherigen Seite',
    nextPage: 'Zur nächsten Seite',
    more: 'Weitere Seiten',
  },
  progress: {
    unknown: 'Läuft',
  },
  searchField: {
    clear: 'Suche leeren',
  },
  security: {
    code: {
      mark: 'Beleg',
      more: 'Mehr zeigen',
      search: 'Alle {{lines, number}} Zeilen durchsuchen',
      found: 'Zeile {{line}}, {{at, number}} von {{of, number}}',
      copied: 'Kopiert, mit funktionierenden Adressen.',
      part: 'Zeilen: {{shown, number}} von {{total, number}}',
    },
    hidden: {
      label: 'Verstecktes Zeichen: {{name}}',
      names: {
        lre: 'Einbettung von links nach rechts',
        rle: 'Einbettung von rechts nach links',
        pdf: 'Ende der Richtungsänderung',
        lro: 'erzwungene Richtung von links nach rechts',
        rlo: 'erzwungene Richtung von rechts nach links',
        lri: 'Isolierung von links nach rechts',
        rli: 'Isolierung von rechts nach links',
        fsi: 'Isolierung nach dem ersten eindeutigen Zeichen',
        pdi: 'Ende der Isolierung',
        lrm: 'Links-nach-rechts-Zeichen',
        rlm: 'Rechts-nach-links-Zeichen',
        alm: 'arabisches Richtungszeichen',
        zwsp: 'Leerzeichen ohne Breite',
        zwnj: 'Trennzeichen ohne Breite',
        zwj: 'Verbindungszeichen ohne Breite',
        wj: 'Wortverbinder',
        bom: 'geschütztes Leerzeichen ohne Breite',
        softHyphen: 'weiches Trennzeichen',
        tab: 'Tabulator',
        lineBreak: 'Zeilenumbruch',
        carriageReturn: 'Wagenrücklauf',
        lineSeparator: 'Zeilentrenner',
        paragraphSeparator: 'Absatztrenner',
        control: 'Steuerzeichen',
        format: 'unsichtbares Formatzeichen',
        blank: 'leerer Buchstabe',
        invalid: 'defektes Zeichen',
      },
    },
    truncated: 'Gekürzt: {{shown}} von {{total}} Zeichen.',
    url: {
      punycode: 'Internationale Adresse in ihrer codierten Form (Punycode).',
      hiddenLeftOut: 'Diese Adresse enthielt versteckte Zeichen. Sie sind hier weggelassen.',
      copy: 'Adresse kopieren',
      copied: 'In einer Form kopiert, die sich nicht als Link öffnet.',
      copyFailed: 'Kopieren nicht möglich. Markiere die Adresse und kopiere sie von Hand.',
    },
  },
  sidebar: {
    label: 'Hauptnavigation',
    menu: 'Menü',
    collapse: 'Seitenleiste einklappen',
    expand: 'Seitenleiste öffnen',
  },
  skipLink: {
    label: 'Zum Hauptinhalt springen',
  },
  spinner: {
    loading: 'Wird geladen',
  },
  table: {
    scrolls: 'Tabelle, seitlich scrollbar',
  },
  timeSlots: {
    full: 'belegt',
  },
  toast: {
    close: 'Ausblenden',
    region: 'Benachrichtigungen',
  },
  weekCalendar: {
    day: 'Tag',
    empty: 'Keine Termine',
    now: 'jetzt',
    times: '{{start}} bis {{end}}',
  },
}
