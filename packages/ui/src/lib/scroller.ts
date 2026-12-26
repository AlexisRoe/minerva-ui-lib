/** The box an element scrolls in: the nearest one that clips its content, or the page. */
export function scrollerOf(element: Element): HTMLElement {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (!['visible', 'clip'].includes(getComputedStyle(parent).overflowY)) return parent
  }
  return document.documentElement
}
