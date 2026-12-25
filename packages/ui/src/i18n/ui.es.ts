import type { UiStrings } from './ui.en.ts'

/*
 * The library's strings in Spanish. It says "tú". What each is for: ui.en.ts.
 * Spanish has a plural form of its own for millions, `many`.
 */
/** Every word the library says itself, in Spanish. */
export const uiEs: UiStrings & {
  readonly activityCalendar: { readonly reports_many: string }
  readonly security: { readonly code: { readonly missing_many: string; readonly found_many: string } }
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
      empty: 'Este texto está vacío.',
      missing_one: '{{count, number}} carácter más',
      missing_other: '{{count, number}} caracteres más',
      missing_many: '{{count, number}} de caracteres más',
      more: 'Mostrar más',
      moreOfLine: 'Mostrar más de la línea {{line}}',
      search: 'Buscar en las {{lines, number}} líneas',
      previous: 'Línea encontrada anterior',
      next: 'Línea encontrada siguiente',
      found_one: '{{at, number}} de {{count, number}} línea: línea {{line}}.',
      found_other: '{{at, number}} de {{count, number}} líneas: línea {{line}}.',
      found_many: '{{at, number}} de {{count, number}} líneas: línea {{line}}.',
      notFound: 'No encontrado.',
      deeper: 'Las palabras están en la parte de la línea que aún no se muestra.',
      copy: 'Copiar todas las líneas',
      copyHolds: 'La copia contiene direcciones que funcionan y caracteres ocultos.',
      copied: 'Copiado. Las direcciones que contiene funcionan, así que no las abras.',
      copiedPartly: 'Solo se copiaron las líneas visibles. Para copiar más, selecciona dentro del texto.',
      copyFailed: 'No se pudo copiar. Selecciona las líneas y cópialas a mano.',
      tooLong: 'Solo se muestran las primeras {{shown, number}} de {{total, number}} líneas.',
      printed: 'Solo se imprimen {{shown, number}} de {{total, number}} líneas.',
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
