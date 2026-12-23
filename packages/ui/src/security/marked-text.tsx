import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { codePointLabel, type HiddenName, tokenize } from './characters.ts'

/*
 * Internal to /security. Draws text with each hidden character replaced by a marker. The
 * character itself is never rendered, so a direction override has nothing left to act on.
 */

/**
 * A hidden character, made visible: its code point on screen, its name for screen readers and on
 * hover. A chip in the finding-label face (Inter 500), so it does not read as part of the text,
 * even without colour.
 * DESIGN.md has no style for it; the values are the closest tokens (OPEN-QUESTIONS P3-1).
 */
function HiddenMarker({ char, name }: { char: string; name: HiddenName }): ReactElement {
  const { t } = useTranslation('ui')
  const label = t('security.hidden.label', { name: t(`security.hidden.names.${name}`) })
  return (
    <span
      data-slot="untrusted-marker"
      data-name={name}
      title={label}
      className="mx-px inline-block rounded-md bg-muted px-1 align-baseline font-interface text-caption font-medium text-foreground"
    >
      <span aria-hidden="true">{codePointLabel(char)}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** Text with markers in place of hidden characters. Renders a fragment. */
export function MarkedText({ text }: { text: string }): ReactElement {
  return (
    <>
      {tokenize(text).map((token) =>
        token.kind === 'text' ? <span key={token.offset}>{token.value}</span> : <HiddenMarker key={token.offset} char={token.value} name={token.name} />,
      )}
    </>
  )
}
