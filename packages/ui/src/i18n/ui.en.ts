/*
 * The library's own strings: the `ui` namespace (spec 6.1, rule 3). English ships first. A new
 * language adds a file with the same keys; the type below makes a missing key a type error.
 */
export const uiEn = {
  field: {
    /** Starts every error message (spec 5.3, "Invalid field"). */
    errorPrefix: 'Check this:',
  },
} as const

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> }

/** The shape every language's `ui` strings must have. */
export type UiStrings = Strings<typeof uiEn>
