import { useCallback, useContext, useMemo, useSyncExternalStore } from 'react'
import { I18nContext } from 'react-i18next'

/** One language people can choose. */
export interface LanguageOption {
  /** The code from `createI18n`, such as `de`. */
  code: string
  /** What the language calls itself, such as "Deutsch", so people find it in any language. */
  nativeName: string
}

/** What a language switcher needs. */
export interface LanguageChoice {
  /** The code of the language the app is shown in. */
  language: string
  /** The languages of the app, in the order given to `createI18n`. */
  options: readonly LanguageOption[]
  /** Shows the app in another language. Done once its texts are there, which takes a moment if they are loaded on demand. */
  setLanguage: (code: string) => Promise<void>
}

function nativeName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
    // Many languages write their name in lower case inside a sentence. In a list it starts one.
    return name === code ? code : name.charAt(0).toLocaleUpperCase(code) + name.slice(1)
  } catch {
    return code
  }
}

/**
 * Everything for a language switcher: the current language, the languages of the app, and the way to
 * change it. It stores nothing, so the choice is gone after a reload unless the app keeps it.
 * @returns the language, the choices, and the function that switches.
 */
export function useLanguage(): LanguageChoice {
  // The context and not useTranslation: it needs no texts, and stays small.
  const i18n = useContext(I18nContext)?.i18n
  if (!i18n) throw new Error('useLanguage: there are no languages here. Give the result of createI18n to MinervaProviders, around this component.')

  const subscribe = useCallback(
    (changed: () => void) => {
      i18n.on('languageChanged', changed)
      return () => i18n.off('languageChanged', changed)
    },
    [i18n],
  )
  const language = useSyncExternalStore(
    subscribe,
    () => i18n.language,
    () => i18n.language,
  )
  const options = useMemo(() => {
    // i18next adds `cimode`, which shows keys instead of texts.
    const codes = (i18n.options.supportedLngs || []).filter((code) => code !== 'cimode')
    return codes.map((code) => ({ code, nativeName: nativeName(code) }))
  }, [i18n])
  const setLanguage = useCallback(async (code: string) => void (await i18n.changeLanguage(code)), [i18n])

  return { language, options, setLanguage }
}
