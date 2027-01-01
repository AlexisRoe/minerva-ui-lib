/*
 * For `Intl`, `pt` alone is Portuguese as in Brazil: 1234567 is "1.234.567" and not "1 234 567", and
 * 0 counts as singular. The library's `pt` is European. This is the only place that knows it.
 * Everything that gives the language of the app to `Intl` or to the calendar asks here first.
 */
/**
 * The locale for dates, numbers and plurals in a language of the app.
 * @param language - a language given to `createI18n`, such as `pt`
 * @returns the same, unless the browser would take it for another country's
 */
export const localeOf = (language: string): string => (language.toLowerCase() === 'pt' ? 'pt-PT' : language)

/**
 * The short name of a day of the week, in UTC, for a narrow column.
 * @param time - any moment of the day, in milliseconds
 * @param locale - from `localeOf`
 * @returns such as "Thu". For Portugal `Intl` has only "quinta", so the "qui." of plain `pt` is used, which people write there too
 */
export const shortWeekday = (time: number, locale: string): string =>
  new Intl.DateTimeFormat(locale.toLowerCase() === 'pt-pt' ? 'pt' : locale, { weekday: 'short', timeZone: 'UTC' }).format(time)

/**
 * Several values in one sentence, without "and".
 * @param values - such as "Reports 12"
 * @param locale - from `localeOf`
 * @returns such as "Reports 12, Clicks 3". Between units Chinese writes nothing, so there it is "举报 12、点击 3"
 */
export const listOf = (values: readonly string[], locale: string): string =>
  /^zh\b/i.test(locale) ? values.join('、') : new Intl.ListFormat(locale, { type: 'unit' }).format(values)
