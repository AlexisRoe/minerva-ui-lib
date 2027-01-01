import type { TFunction } from 'i18next'
import { shorten, tokenize } from './characters.ts'
import { UNTRUSTED_TEXT_MAX_LENGTH } from './untrusted-text.tsx'

/*
 * For a name that can only be a string, such as `aria-label`. Everywhere else UntrustedText shows a
 * hostile text. Internal: an app names things with its own words.
 */

/**
 * A hostile text as a plain string, with each hidden character named in words, and cut where
 * `UntrustedText` cuts it. Nothing in it can turn the words around it.
 * @param text - the text as it arrived
 * @param t - the translations of the `ui` namespace
 */
export function spokenText(text: string, t: TFunction<'ui'>): string {
  const short = shorten(typeof text === 'string' ? text : String(text ?? ''), UNTRUSTED_TEXT_MAX_LENGTH)
  const words = tokenize(short.text)
    .map((token) => (token.kind === 'text' ? token.value : ` [${t('security.hidden.label', { name: t(`security.hidden.names.${token.name}`) })}] `))
    .join('')
  return `${words.trim()}${short.truncated ? '…' : ''}`
}
