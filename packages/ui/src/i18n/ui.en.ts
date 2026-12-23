/*
 * The library's own strings: the `ui` namespace (spec 6.1, rule 3). English ships first. A new
 * language adds a file with the same keys; the type below makes a missing key a type error.
 */
export const uiEn = {
  field: {
    /** Starts every error message (spec 5.3, "Invalid field"). */
    errorPrefix: 'Check this:',
  },
  security: {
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
      /** `scripts` is a list such as "Latin and Cyrillic", in the reader's language. */
      mixedScript: 'This name mixes alphabets: {{scripts}}.',
      punycode: 'International address, shown in its coded form (Punycode).',
      /** `host` is the real host name. */
      userinfo: 'The text before “@” is not the address. The address is {{host}}.',
      copy: 'Copy address',
      copied: 'Copied in a form that does not open as a link.',
      copyFailed: 'Could not copy. Select the address and copy it by hand.',
    },
  },
} as const

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> }

/** The shape every language's `ui` strings must have. */
export type UiStrings = Strings<typeof uiEn>
