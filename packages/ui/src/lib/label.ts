/*
 * The look of a name (ADR 0044): small, bold and in capitals. Only CSS makes the capitals, so
 * screen readers and tests get the words as written. Text from outside never appears in capitals:
 * the parts in /security set `normal-case` again.
 */

/** Names a thing: a column, a group of rows, a part of a page. */
export const nameClass = 'font-body text-caption leading-5 font-bold tracking-wide uppercase'

/** Names a control. A label around a checkbox, a radio button or a switch is a sentence, so it stays plain. */
export const fieldNameClass =
  'font-body text-caption leading-5 font-bold tracking-wide uppercase has-[[role]]:text-label has-[[role]]:font-normal has-[[role]]:tracking-normal has-[[role]]:normal-case'
