import { type Context, createContext } from 'react'

/* What DropZone and FileInput share, and the rules for a dropped file. */

/** Whether a `DropZone` around it is busy or switched off. `FileInput` is then off too. */
export const DropZoneOffContext: Context<boolean> = createContext(false)

/**
 * Whether a file fits `accept`, as the HTML standard describes it: a list of endings such as `.eml`,
 * types such as `message/rfc822`, and `image/*`. The browser applies it only in its own window for
 * choosing a file. It compares the name and the type, which both may lie, so it is a hint, not a check.
 * @param file - only its name and type are read
 * @param accept - the attribute of the input. Empty allows every file
 */
export function fitsAccept({ name, type }: Pick<File, 'name' | 'type'>, accept: string): boolean {
  const wanted = accept
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
  const [kind = ''] = type.toLowerCase().split(';')
  return (
    wanted.length === 0 ||
    wanted.some((entry) => {
      if (entry.startsWith('.')) return name.toLowerCase().endsWith(entry)
      if (entry === '*/*') return true
      return entry.endsWith('/*') ? kind.startsWith(entry.slice(0, -1)) : kind.trim() === entry
    })
  )
}
