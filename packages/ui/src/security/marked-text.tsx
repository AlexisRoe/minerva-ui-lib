import { type Context, createContext, type ReactElement, use } from 'react'
import { useTranslation } from 'react-i18next'
import { codePointLabel, type HiddenName, tokenize } from './characters.ts'

/*
 * Internal to /security. Draws text with each hidden character replaced by a marker. The
 * character itself is never rendered, so a direction override has nothing left to act on.
 */

/*
 * An amber chip in bold, so it does not read as part of the text, also
 * without colour (ADR 0025).
 */

/**
 * Whether tabs are quiet. Many harmless email headers start a line with one, and a warning on each
 * would hide the real ones. Only `CodeEditorView` sets it; it is not exported from /security.
 */
export const QuietTabs: Context<boolean> = createContext(false)

/** Makes one hidden character visible: its code point for the eye, its name for screen readers and on hover. */
function HiddenMarker({
  char,
  name,
}: {
  /** The hidden character. */
  char: string
  /** Which one it is, for its words. */
  name: HiddenName
}): ReactElement {
  const { t } = useTranslation('ui')
  if (use(QuietTabs) && name === 'tab') {
    const tab = t('security.hidden.names.tab')
    return (
      <span data-slot="untrusted-marker" data-name={name} title={tab} className="inline-block w-[2ch] text-muted-foreground">
        <span aria-hidden="true">→</span>
        <span className="sr-only">{tab}</span>
      </span>
    )
  }
  const label = t('security.hidden.label', { name: t(`security.hidden.names.${name}`) })
  return (
    <span
      data-slot="untrusted-marker"
      data-name={name}
      title={label}
      // Its letters are no part of the text, so they don't decide the direction of it.
      dir="ltr"
      className="mx-px inline-block rounded-md bg-marker px-1 align-baseline font-body text-caption font-bold text-marker-foreground"
    >
      <span aria-hidden="true">{codePointLabel(char)}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/**
 * Shows hostile text with a marker in place of each character nobody can see.
 * @renders text and `<span>`s, without an element around them
 */
export function MarkedText({
  text,
}: {
  /** The text as it arrived. */
  text: string
}): ReactElement {
  return (
    <>
      {tokenize(text).map((token) =>
        token.kind === 'text' ? <span key={token.offset}>{token.value}</span> : <HiddenMarker key={token.offset} char={token.value} name={token.name} />,
      )}
    </>
  )
}
