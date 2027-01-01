import type { UiStringsWithMany } from './ui.en.ts'

/*
 * The library's strings in French. It says "vous". What each is for: ui.en.ts.
 * French has a plural form of its own for millions, `many`, and counts 0 as singular.
 */
/** The space before ":" and "?" and inside « », where no line may break. */
const nbsp = '\u00a0'

/** Every word the library says itself, in French. */
export const uiFr: UiStringsWithMany = {
  activityCalendar: {
    day: `{{date}}${nbsp}: {{reports}}`,
    month: `Ce mois-ci${nbsp}: {{reports}}`,
    reports_zero: 'aucun signalement',
    reports_one: '{{count}} signalement',
    reports_other: '{{count}} signalements',
    reports_many: '{{count}} signalements',
  },
  siteFooter: {
    label: 'Pied de page',
  },
  siteNav: {
    menu: 'Menu',
  },
  bottomNav: {
    label: 'Navigation principale',
  },
  breadcrumb: {
    home: 'Page d’accueil',
    label: 'Fil d’Ariane',
    more: 'Plus de niveaux',
  },
  calendar: {
    months: 'Mois',
    previous: 'Mois précédent',
    next: 'Mois suivant',
    today: 'aujourd’hui',
    first: 'premier jour',
    last: 'dernier jour',
    between: 'dans la période',
    todayIs: `Aujourd’hui${nbsp}: {{date}}.`,
  },
  chart: {
    loading: 'Chargement du graphique',
    empty: {
      title: 'Pas encore de chiffres',
      reason: 'Le graphique commence avec le premier.',
    },
    private: {
      title: 'Masqué pour protéger la vie privée',
      reason: 'Ce groupe est si petit qu’un chiffre pourrait désigner une personne.',
    },
    failed: {
      title: 'Le graphique n’a pas pu être chargé',
      reason: 'Réessayez dans quelques minutes.',
      retry: 'Réessayer',
    },
    numbers: 'Afficher les chiffres',
    tooMany: 'Un graphique peut montrer {{most}} séries au maximum, et il y en a {{count}}. Voici donc les chiffres.',
    noValue: 'aucune valeur',
    sentence: `{{point}}${nbsp}: {{values}}.`,
    value: '{{name}} {{value}}',
    named: `{{name}}${nbsp}:`,
    goal: `Objectif${nbsp}: {{value}}`,
    goalSentence: 'L’objectif est de {{value}}.',
    point: 'Point {{number}}',
  },
  combobox: {
    clear: 'Effacer',
    open: 'Afficher les options',
  },
  copyButton: {
    copied: 'Copié.',
    failed: 'Non copié. Sélectionnez le texte et copiez-le.',
  },
  datePicker: {
    open: 'Choisir une date',
    change: 'Modifier la date, {{date}}',
    day: 'JJ',
    month: 'MM',
    year: 'AAAA',
    problems: {
      format: 'Écrivez la date sous la forme {{pattern}}, par exemple {{example}}.',
      year: 'Écrivez l’année avec quatre chiffres, par exemple {{example}}.',
      impossible: '{{month}} n’a que {{count}} jours.',
      early: 'Choisissez le {{date}} ou un jour ultérieur.',
      late: 'Choisissez le {{date}} ou un jour antérieur.',
      blocked: 'Ce jour ne peut pas être choisi.',
    },
  },
  dateRangePicker: {
    start: 'Premier jour',
    end: 'Dernier jour',
    title: 'Choisir une période',
    chooseStart: 'Choisir le premier jour',
    chooseEnd: 'Choisir le dernier jour',
    order: 'Le dernier jour est avant le premier.',
    presets: 'Choix rapide',
    lastDays: '{{days}} derniers jours',
    lastMonth: 'Mois dernier',
  },
  dateTimePicker: {
    date: 'Date',
    time: 'Heure',
    zone: `Fuseau horaire${nbsp}: {{zone}}`,
    problems: {
      time: 'Écrivez l’heure sous la forme {{example}}.',
      halfDay: 'Ajoutez AM ou PM.',
      noDay: 'Ajoutez une date.',
      noTime: 'Ajoutez une heure.',
      skipped: '{{time}} n’existe pas ce jour-là, car on avance les horloges.',
      repeated: 'Choisissez la première ou la seconde fois où il est {{time}}.',
    },
    twice: `{{time}} revient deux fois ce jour-là, car on recule les horloges. Laquelle des deux fois voulez-vous dire${nbsp}?`,
    first: 'La première, {{distance}}',
    second: 'La seconde, {{distance}}',
  },
  dropZone: {
    type: `Non ajouté, car ce type de fichier ne convient pas${nbsp}:`,
    several: 'Rien n’a été ajouté. Déposez un seul fichier.',
    folder: 'Rien n’a été ajouté. Un dossier ne convient pas. Ouvrez-le et choisissez un fichier.',
    nothing: 'Aucun fichier n’a été reçu. Enregistrez d’abord le fichier sur votre appareil, puis choisissez-le.',
    more: 'et {{count}} de plus',
  },
  emailSummaryCard: {
    label: 'E-mail signalé',
    subject: 'Objet',
    sender: 'Expéditeur',
    address: 'Adresse',
    received: 'Reçu',
    links: 'Liens',
    attachments: 'Pièces jointes',
  },
  errorPage: {
    title: 'Cette page n’a pas pu être affichée',
    description: 'Un problème est survenu de notre côté. Rechargez la page ou réessayez dans quelques minutes.',
    reload: 'Recharger la page',
  },
  field: {
    errorPrefix: `À vérifier${nbsp}:`,
  },
  findingList: {
    number: `Constat {{number}}${nbsp}:`,
    states: {
      suspicious: 'Suspect',
      warning: 'Avertissement',
      passed: 'Contrôle réussi',
    },
  },
  findingMarker: {
    name: `Constat {{number}}${nbsp}: {{summary}}`,
  },
  insights: {
    loading: 'Chargement du chiffre',
  },
  metricsBar: {
    order: 'De la plus petite à la plus grande valeur',
    named: `{{name}}${nbsp}:`,
    noValue: 'aucune valeur',
    log: 'Chaque graduation vaut dix fois la précédente.',
  },
  navigationMenu: {
    label: 'Navigation principale',
  },
  notFoundPage: {
    title: 'Cette page n’existe pas',
    description: 'Le lien est peut-être ancien, ou la page a été déplacée.',
    home: 'Aller à la page d’accueil',
  },
  numberField: {
    decrease: 'Diminuer',
    increase: 'Augmenter',
    role: 'Champ numérique',
  },
  overlay: {
    close: 'Fermer',
  },
  pageContents: {
    label: 'Sur cette page',
  },
  pagination: {
    label: 'Pagination',
    previous: 'Précédent',
    next: 'Suivant',
    previousPage: 'Aller à la page précédente',
    nextPage: 'Aller à la page suivante',
    more: 'Plus de pages',
  },
  progress: {
    unknown: 'En cours',
  },
  searchField: {
    clear: 'Effacer la recherche',
  },
  security: {
    code: {
      mark: 'élément de preuve',
      more: 'Afficher plus',
      search: 'Rechercher dans les {{lines, number}} lignes',
      previous: 'Précédent',
      next: 'Suivant',
      found: 'Ligne {{line}}, {{at, number}} sur {{of, number}}',
      copied: 'Copié, avec des adresses qui fonctionnent.',
      part: `Lignes${nbsp}: {{shown, number}} sur {{total, number}}`,
    },
    hex: {
      offset: 'Position',
      text: 'Texte',
      shown: 'octets {{first, number}} à {{last, number}} affichés',
      empty: 'Ce fichier est vide.',
      character: 'caractère {{character}}',
      space: 'espace',
      unprintable: 'non imprimable',
      at: 'position {{offset}}',
      marks: 'Octets marqués',
      fromTo: 'position {{first}} à {{last}}',
      chosen_one: '{{count, number}} octet choisi',
      chosen_other: '{{count, number}} octets choisis',
      chosen_many: '{{count, number}} octets choisis',
      asText: `en texte «${nbsp}{{text}}${nbsp}»`,
      goTo: 'Aller à la position',
      go: 'Aller',
      missing: 'Cette position n’existe pas dans ce fichier. Écrivez par exemple 16 ou 0x10.',
      failed: 'Ces octets n’ont pas pu être chargés.',
      refused: 'La réponse n’a pas la bonne longueur, elle n’est donc pas affichée.',
    },
    hidden: {
      label: `Caractère masqué${nbsp}: {{name}}`,
      names: {
        lre: 'enchâssement de gauche à droite',
        rle: 'enchâssement de droite à gauche',
        pdf: 'fin du changement de direction',
        lro: 'direction forcée de gauche à droite',
        rlo: 'direction forcée de droite à gauche',
        lri: 'isolement de gauche à droite',
        rli: 'isolement de droite à gauche',
        fsi: 'isolement selon le premier caractère directionnel',
        pdi: 'fin de l’isolement',
        lrm: 'marque de gauche à droite',
        rlm: 'marque de droite à gauche',
        alm: 'marque de lettre arabe',
        zwsp: 'espace sans chasse',
        zwnj: 'antiliant sans chasse',
        zwj: 'liant sans chasse',
        wj: 'gluon de mots',
        bom: 'espace insécable sans chasse',
        softHyphen: 'trait d’union conditionnel',
        tab: 'tabulation',
        lineBreak: 'saut de ligne',
        carriageReturn: 'retour chariot',
        lineSeparator: 'séparateur de lignes',
        paragraphSeparator: 'séparateur de paragraphes',
        control: 'caractère de contrôle',
        format: 'caractère de mise en forme invisible',
        blank: 'lettre vide',
        invalid: 'caractère endommagé',
      },
    },
    truncated: `Texte raccourci${nbsp}: {{shown}} caractères affichés sur {{total}}.`,
    url: {
      punycode: 'Adresse internationale, affichée sous sa forme codée (Punycode).',
      hiddenLeftOut: 'Cette adresse contenait des caractères masqués. Ils sont omis ici.',
      copy: 'Copier l’adresse',
      copied: 'Copiée sous une forme qui ne s’ouvre pas comme un lien.',
      copyFailed: 'Copie impossible. Copiez à la main l’adresse ci-dessous. Elle ne s’ouvre pas comme un lien.',
      defanged: 'Adresse qui ne s’ouvre pas comme un lien',
    },
  },
  sidebar: {
    label: 'Navigation principale',
    menu: 'Menu',
    collapse: 'Réduire la barre latérale',
    expand: 'Ouvrir la barre latérale',
  },
  skipLink: {
    label: 'Aller au contenu principal',
  },
  spinner: {
    loading: 'Chargement',
  },
  table: {
    scrolls: 'Tableau, défile horizontalement',
  },
  timeSlots: {
    full: 'complet',
  },
  toast: {
    close: 'Fermer',
    region: 'Notifications',
  },
  weekCalendar: {
    day: 'Jour',
    empty: 'Aucune réunion',
    now: 'maintenant',
    times: 'De {{start}} à {{end}}',
  },
}
