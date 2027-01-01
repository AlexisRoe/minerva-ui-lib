import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

/*
 * Chinese, Japanese and Korean are typed with an input method: people type sounds, and choose the
 * characters from a list. Enter and Escape belong to that list until the characters are in the text.
 */
/**
 * Whether a key goes to an input method, and not to the page. Ask before you act on Enter or Escape in a text field.
 * Safari ends the composition before it reports the Enter that ended it, and only the old `keyCode` 229 tells.
 * @param event - of React, or of the browser
 */
export function isComposing(event: KeyboardEvent | ReactKeyboardEvent): boolean {
  const native = 'nativeEvent' in event ? event.nativeEvent : event
  return native.isComposing || native.keyCode === 229
}
