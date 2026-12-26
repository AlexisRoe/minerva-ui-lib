import { type RefObject, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { asSeen } from './lines.ts'

/*
 * Internal to /security. A selection in the lines is copied from the lines themselves and not from
 * the page: without the numbers, and with the lines that are not in the page (ADR 0052).
 */

/** A place in the text. */
interface Place {
  /** Which line. */
  index: number
  /** How far into it, in UTF-16 units. */
  offset: number
}

/** A marker stands for one character, whatever it says: two UTF-16 units if its code has five digits or more. */
const unitsOf = (marker: string): number => (/^U\+[\dA-F]{5}/.test(marker) ? 2 : 1)

/** How many characters of the line stand before the end of a range that starts with the line. */
function lengthOf(range: Range): number {
  let length = 0
  for (const token of range.cloneContents().children) {
    const name = token.getAttribute('data-slot') === 'untrusted-marker' ? token.textContent : undefined
    if (name === undefined) length += token.textContent.length
    else if (name !== '') length += unitsOf(name)
  }
  return length
}

/**
 * The place of a character on the screen, for a line that is higher than its box.
 * @param row - the line
 * @param offset - how far into the line, in UTF-16 units
 */
export function rectOfCharacter(row: HTMLElement, offset: number): DOMRect | undefined {
  let left = offset
  for (const token of row.querySelector('bdi')?.children ?? []) {
    const marker = token.getAttribute('data-slot') === 'untrusted-marker'
    const length = marker ? unitsOf(token.textContent) : token.textContent.length
    if (left >= length) {
      left -= length
      continue
    }
    const text = token.firstChild
    if (marker || !text) return token.getBoundingClientRect()
    const range = document.createRange()
    range.setStart(text, left)
    range.setEnd(text, left + 1)
    return range.getBoundingClientRect()
  }
  return undefined
}

const rowOf = (list: HTMLElement, node: Node | null): HTMLElement | null => {
  const row = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[data-slot="code-editor-view-line"]') ?? null
  return row && list.contains(row) ? row : null
}

/** Where a point of the page is in the text. */
function placeOf(list: HTMLElement, lines: readonly string[], node: Node, offset: number): Place | undefined {
  if (node === list) {
    const next = list.children[offset] as HTMLElement | undefined
    if (next) return { index: Number(next.dataset.index), offset: 0 }
    return { index: lines.length - 1, offset: lines.at(-1)?.length ?? 0 }
  }
  const row = rowOf(list, node)
  const text = row?.querySelector('bdi')
  if (!row || !text) return undefined
  const index = Number(row.dataset.index)
  const range = document.createRange()
  range.selectNodeContents(text)
  const side = range.comparePoint(node, offset)
  if (side < 0) return { index, offset: 0 }
  if (side > 0) return { index, offset: lines[index]?.length ?? 0 }
  range.setEnd(node, offset)
  return { index, offset: lengthOf(range) }
}

/** The selection from its first to its last end. Firefox splits it at text that cannot be selected. */
function wholeRange(): Range | undefined {
  const selection = document.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return undefined
  const range = selection.getRangeAt(0).cloneRange()
  const last = selection.getRangeAt(selection.rangeCount - 1)
  range.setEnd(last.endContainer, last.endOffset)
  return range
}

/** What to copy. `partly` if the selection goes beyond the lines. */
function selectedText(list: HTMLElement, lines: readonly string[]): string | 'partly' | undefined {
  const range = wholeRange()
  if (!range?.intersectsNode(list)) return undefined
  if (!list.contains(range.endContainer)) {
    // Three clicks on the last line end at the start of what follows.
    const after = range.cloneRange()
    if (list.contains(range.startContainer)) after.setStartAfter(list)
    if (after.toString().trim() !== '') return 'partly'
    range.setEnd(list, list.childNodes.length)
  }
  const start = placeOf(list, lines, range.startContainer, range.startOffset)
  const end = placeOf(list, lines, range.endContainer, range.endOffset)
  if (!start || !end) return 'partly'
  if (start.index === end.index) return asSeen((lines[start.index] ?? '').slice(start.offset, end.offset))
  return [
    asSeen((lines[start.index] ?? '').slice(start.offset)),
    ...lines.slice(start.index + 1, end.index).map(asSeen),
    asSeen((lines[end.index] ?? '').slice(0, end.offset)),
  ].join('\n')
}

/** What `useLineCopy` needs to know. */
export interface LineCopyOptions {
  /** The list of lines. */
  list: RefObject<HTMLOListElement | null>
  /** The box around it, which has the focus. */
  box: RefObject<HTMLDivElement | null>
  /** All lines, whole. */
  lines: readonly string[]
  /** Whether only the lines in view are in the page. */
  long: boolean
  /** Called after a copy: `copied`, or `partly` if it may lack lines that are not in the page. */
  onCopy: (result: 'copied' | 'partly') => void
}

/**
 * Makes copying work as if every line was in the page.
 * @param options - the lines and where they are
 * @returns the lines with the ends of the selection, which have to stay in the page
 */
export function useLineCopy(options: LineCopyOptions): readonly number[] {
  const [pinned, setPinned] = useState<readonly number[]>([])
  const newest = useRef(options)
  useEffect(() => {
    newest.current = options
  })
  const { long } = options

  useEffect(() => {
    const onCopy = (event: ClipboardEvent): void => {
      const { list, lines, onCopy: report } = newest.current
      // A field copies its own words.
      if (event.defaultPrevented || !list.current || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      const text = selectedText(list.current, lines)
      if (text === undefined || text === '') return
      if (text === 'partly') {
        report(newest.current.long ? 'partly' : 'copied')
        return
      }
      event.clipboardData?.setData('text/plain', text)
      event.preventDefault()
      report('copied')
    }
    document.addEventListener('copy', onCopy)
    return () => document.removeEventListener('copy', onCopy)
  }, [])

  useEffect(() => {
    if (!long) return
    const onSelect = (): void => {
      const list = newest.current.list.current
      const selection = document.getSelection()
      if (!list || !selection) return
      const ends = selection.isCollapsed ? [] : [selection.anchorNode, selection.focusNode].flatMap((node) => rowOf(list, node)?.dataset.index ?? [])
      const next = [...new Set(ends.map(Number))].sort((a, b) => a - b)
      setPinned((now) => (now.join() === next.join() ? now : next))
    }
    /** Ctrl+A or Cmd+A in the box means these lines, not the page. */
    const onKey = (event: KeyboardEvent): void => {
      const { list, box, lines } = newest.current
      if (event.key.toLowerCase() !== 'a' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      if (!list.current || !(event.target instanceof Node) || !box.current?.contains(event.target)) return
      event.preventDefault()
      flushSync(() => setPinned(lines.length > 1 ? [0, lines.length - 1] : [0]))
      const { firstElementChild: first, lastElementChild: last } = list.current
      if (first && last) document.getSelection()?.setBaseAndExtent(first, 0, last, last.childNodes.length)
    }
    document.addEventListener('selectionchange', onSelect)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('selectionchange', onSelect)
      document.removeEventListener('keydown', onKey)
    }
  }, [long])

  return pinned
}
