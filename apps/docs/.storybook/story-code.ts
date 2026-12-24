/** Removes the indentation that all lines share. */
function dedent(code: string): string {
  const lines = code.split('\n')
  const indents = lines.filter((line) => line.trim() !== '').map((line) => line.length - line.trimStart().length)
  const shared = Math.min(...indents)
  return lines.map((line) => line.slice(shared)).join('\n')
}

/**
 * What "Show code" shows: only what `render` returns, so people copy the example and not our test.
 * The formatter keeps the shape of a story the same everywhere. Other code stays as it is.
 *
 * @param code - the source of a story, `meta.story({ … })`
 */
export function storyCode(code: string): string {
  if (/^\w+\.extend\(/.test(code)) return '// The same code as in the example above. The ground of the page does the rest.'
  if (!code.startsWith('meta.story(')) return code
  // render: () => <Button />,   or over several lines   render: () => ( … ),
  const jsx = /\n {2}render: \([^)]*\) => (?:\(\n([\s\S]*?)\n {2}\)|(<.*>)),\n/.exec(code)
  if (jsx) return dedent(jsx[1] ?? jsx[2] ?? '')
  // render: function DeleteEmail() { … },   for an example with state
  const component = /\n {2}render: (function \w+\([\s\S]*?\n {2}\}),\n/.exec(code)
  return component?.[1] ? component[1].replace(/\n {2}/g, '\n') : code
}
