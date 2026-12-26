/** The box an element scrolls in: the nearest one that clips its content, or the page. */
export function scrollerOf(element: Element): HTMLElement {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (!['visible', 'clip'].includes(getComputedStyle(parent).overflowY)) return parent
  }
  return document.documentElement
}

const pixels = (length: string): number => Number.parseFloat(length) || 0

/**
 * How much room the bars that stay at the bottom of a box take away there.
 * @param scroller - the box
 * @param bars - a selector for the bars to look for
 */
export function heightBelow(scroller: HTMLElement, bars: string): number {
  let height = 0
  for (const bar of scroller.querySelectorAll<HTMLElement>(bars)) {
    const { position, bottom } = getComputedStyle(bar)
    if (bar.offsetHeight > 0 && (position === 'sticky' || position === 'fixed')) height = Math.max(height, bar.offsetHeight + pixels(bottom))
  }
  return height
}
