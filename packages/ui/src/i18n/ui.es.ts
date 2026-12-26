import type { UiStrings } from './ui.en.ts'

/*
 * The library's strings in Spanish. It says "tú". What each is for: ui.en.ts.
 * Spanish has a plural form of its own for millions, `many`.
 */
/** Every word the library says itself, in Spanish. */
export const uiEs: UiStrings & {
  readonly activityCalendar: { readonly reports_many: string }
  readonly security: { readonly hex: { readonly range_many: string } }
} = {
  activityCalendar: {
    day: '{{date}}: {{reports}}',
    month: 'Este mes: {{reports}}',
    reports_zero: 'ningún aviso',
    reports_one: '{{count}} aviso',
    reports_other: '{{count}} avisos',
    reports_many: '{{count}} avisos',
  },
  siteFooter: {
    label: 'Pie de página',
  },
  siteNav: {
    menu: 'Menú',
  },
  bottomNav: {
    label: 'Principal',
  },
  breadcrumb: {
    home: 'Página de inicio',
    label: 'Ruta de navegación',
    more: 'Más niveles',
  },
  calendar: {
    months: 'Mes',
    previous: 'Mes anterior',
    next: 'Mes siguiente',
    today: 'hoy',
    first: 'primer día',
    last: 'último día',
    between: 'dentro del periodo',
    todayIs: 'Hoy es {{date}}.',
  },
  chart: {
    loading: 'Cargando el gráfico',
    empty: {
      title: 'Todavía no hay cifras',
      reason: 'El gráfico empieza con la primera.',
    },
    private: {
      title: 'Oculto por privacidad',
      reason: 'Este grupo es tan pequeño que una cifra podría señalar a una persona.',
    },
    failed: {
      title: 'No se pudo cargar el gráfico',
      reason: 'Inténtalo de nuevo en unos minutos.',
      retry: 'Intentar de nuevo',
    },
    numbers: 'Mostrar las cifras',
    tooMany: 'Un gráfico puede mostrar {{most}} series como máximo, y estas son {{count}}. Por eso aquí están las cifras.',
    noValue: 'sin valor',
    sentence: '{{point}}: {{values}}.',
    value: '{{name}} {{value}}',
    named: '{{name}}:',
    goal: 'Objetivo: {{value}}',
    goalSentence: 'El objetivo es {{value}}.',
    point: 'Punto {{number}}',
  },
  combobox: {
    clear: 'Borrar',
    open: 'Mostrar opciones',
  },
  copyButton: {
    copied: 'Copiado.',
    failed: 'No se ha copiado. Selecciona el texto y cópialo.',
  },
  datePicker: {
    open: 'Elegir una fecha',
    change: 'Cambiar la fecha, {{date}}',
    day: 'DD',
    month: 'MM',
    year: 'AAAA',
    problems: {
      format: 'Escribe la fecha como {{pattern}}, por ejemplo {{example}}.',
      year: 'Escribe el año con cuatro cifras, por ejemplo {{example}}.',
      impossible: '{{month}} solo tiene {{count}} días.',
      early: 'Elige {{date}} o un día posterior.',
      late: 'Elige {{date}} o un día anterior.',
      blocked: 'Este día no se puede elegir.',
    },
  },
  dateRangePicker: {
    start: 'Primer día',
    end: 'Último día',
    title: 'Elegir un periodo',
    chooseStart: 'Elegir el primer día',
    chooseEnd: 'Elegir el último día',
    order: 'El último día es anterior al primero.',
    presets: 'Selección rápida',
    lastDays: 'Últimos {{days}} días',
    lastMonth: 'Mes pasado',
  },
  dateTimePicker: {
    date: 'Fecha',
    time: 'Hora',
    zone: 'Zona horaria: {{zone}}',
    problems: {
      time: 'Escribe la hora como {{example}}.',
      halfDay: 'Añade a. m. o p. m.',
      noDay: 'Añade una fecha.',
      noTime: 'Añade una hora.',
      skipped: 'Las {{time}} no existen este día, porque el reloj se adelanta.',
      repeated: 'Elige a qué {{time}} te refieres.',
    },
    twice: 'Las {{time}} se repiten este día, porque el reloj se atrasa. ¿A cuáles te refieres?',
    first: 'Las primeras, {{distance}}',
    second: 'Las segundas, {{distance}}',
  },
  emailSummaryCard: {
    label: 'Correo notificado',
    subject: 'Asunto',
    sender: 'Remitente',
    address: 'Dirección',
    received: 'Recibido',
    links: 'Enlaces',
    attachments: 'Archivos adjuntos',
  },
  errorPage: {
    title: 'No se ha podido mostrar esta página',
    description: 'Algo ha fallado por nuestra parte. Vuelve a cargar la página o inténtalo de nuevo en unos minutos.',
    reload: 'Volver a cargar la página',
  },
  field: {
    errorPrefix: 'Revisa esto:',
  },
  insights: {
    loading: 'Cargando la cifra',
  },
  metricsBar: {
    order: 'Del valor más pequeño al más grande',
    named: '{{name}}:',
    noValue: 'sin valor',
    log: 'Cada paso es diez veces el anterior.',
  },
  navigationMenu: {
    label: 'Principal',
  },
  notFoundPage: {
    title: 'Esta página no existe',
    description: 'Puede que el enlace sea antiguo o que la página se haya movido.',
    home: 'Ir a la página de inicio',
  },
  numberField: {
    decrease: 'Disminuir',
    increase: 'Aumentar',
    role: 'Campo numérico',
  },
  overlay: {
    close: 'Cerrar',
  },
  pagination: {
    label: 'Paginación',
    previous: 'Anterior',
    next: 'Siguiente',
    previousPage: 'Ir a la página anterior',
    nextPage: 'Ir a la página siguiente',
    more: 'Más páginas',
  },
  progress: {
    unknown: 'En curso',
  },
  searchField: {
    clear: 'Borrar la búsqueda',
  },
  security: {
    code: {
      mark: 'prueba',
      more: 'Mostrar más',
      search: 'Buscar en las {{lines, number}} líneas',
      found: 'Línea {{line}}, {{at, number}} de {{of, number}}',
      copied: 'Copiado, con direcciones que funcionan.',
      part: 'Líneas: {{shown, number}} de {{total, number}}',
    },
    hex: {
      offset: 'Posición',
      text: 'Texto',
      shown: '{{size}}, se muestran los bytes {{first, number}} a {{last, number}}',
      empty: 'Este archivo está vacío.',
      character: 'carácter {{character}}',
      space: 'espacio',
      unprintable: 'no imprimible',
      at: 'posición {{offset}}',
      chosen_one: '{{count, number}} byte elegido',
      chosen_other: '{{count, number}} bytes elegidos',
      asText: 'como texto «{{text}}»',
      marked: 'Marcado:',
      range_one: '{{count, number}} byte desde {{offset}}',
      range_many: '{{count, number}} de bytes desde {{offset}}',
      range_other: '{{count, number}} bytes desde {{offset}}',
      show: 'Mostrar',
    },
    hidden: {
      label: 'Carácter oculto: {{name}}',
      names: {
        lre: 'incrustación de izquierda a derecha',
        rle: 'incrustación de derecha a izquierda',
        pdf: 'fin del cambio de dirección',
        lro: 'dirección forzada de izquierda a derecha',
        rlo: 'dirección forzada de derecha a izquierda',
        lri: 'aislamiento de izquierda a derecha',
        rli: 'aislamiento de derecha a izquierda',
        fsi: 'aislamiento según el primer carácter con dirección',
        pdi: 'fin del aislamiento',
        lrm: 'marca de izquierda a derecha',
        rlm: 'marca de derecha a izquierda',
        alm: 'marca de letra árabe',
        zwsp: 'espacio de ancho cero',
        zwnj: 'separador de ancho cero',
        zwj: 'conector de ancho cero',
        wj: 'conector de palabras',
        bom: 'espacio de no separación de ancho cero',
        softHyphen: 'guion opcional',
        tab: 'tabulación',
        lineBreak: 'salto de línea',
        carriageReturn: 'retorno de carro',
        lineSeparator: 'separador de líneas',
        paragraphSeparator: 'separador de párrafos',
        control: 'carácter de control',
        format: 'carácter de formato invisible',
        blank: 'letra en blanco',
        invalid: 'carácter dañado',
      },
    },
    truncated: 'Texto acortado: se muestran {{shown}} de {{total}} caracteres.',
    url: {
      punycode: 'Dirección internacional, mostrada en su forma codificada (Punycode).',
      hiddenLeftOut: 'Esta dirección contenía caracteres ocultos. Aquí se han omitido.',
      copy: 'Copiar la dirección',
      copied: 'Copiada en una forma que no se abre como enlace.',
      copyFailed: 'No se ha podido copiar. Selecciona la dirección y cópiala a mano.',
    },
  },
  sidebar: {
    label: 'Principal',
    menu: 'Menú',
    collapse: 'Contraer la barra lateral',
    expand: 'Abrir la barra lateral',
  },
  skipLink: {
    label: 'Saltar al contenido principal',
  },
  spinner: {
    loading: 'Cargando',
  },
  table: {
    scrolls: 'Tabla, se desplaza hacia los lados',
  },
  timeSlots: {
    full: 'completo',
  },
  toast: {
    close: 'Descartar',
    region: 'Notificaciones',
  },
  weekCalendar: {
    day: 'Día',
    empty: 'Sin reuniones',
    now: 'ahora',
    times: 'De {{start}} a {{end}}',
  },
}
