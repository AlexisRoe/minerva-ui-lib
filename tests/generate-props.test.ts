import { describe, expect, it } from 'vitest'
import { cell, fillPage, type Part, propsMarkdown, readComment } from '../scripts/generate-props.ts'

const button: Part = {
  name: 'Button',
  description: 'Starts an action.',
  renders: '',
  props: [{ name: 'variant', type: "'a' | 'b'", fallback: "`'a'`", description: 'How much it stands out.' }],
}
const group: Part = { name: 'ButtonGroup', description: 'Holds buttons.', renders: '`<div>`', props: [] }

describe('readComment', () => {
  it('joins the lines and separates the tags', () => {
    const { text, tags } = readComment("/**\n * Two\n * lines.\n * @default 'a'\n * @renders `<div>`\n */")
    expect(text).toBe('Two lines.')
    expect(tags.get('default')).toBe("'a'")
    expect(tags.get('renders')).toBe('`<div>`')
  })

  it('ignores a normal comment above', () => {
    expect(readComment('/*\n * For us.\n */\n\n/** For readers. */').text).toBe('For readers.')
    expect(readComment('/* For us. */').text).toBe('')
  })

  it('reads an empty comment as no text', () => {
    expect(readComment('').text).toBe('')
  })
})

describe('propsMarkdown', () => {
  it('writes one table for a single component, with the bars of a type escaped', () => {
    expect(propsMarkdown([button])).toBe(
      ['| Prop | Type | Default | What it does |', '| --- | --- | --- | --- |', "| `variant` | `'a' \\| 'b'` | `'a'` | How much it stands out. |"].join('\n'),
    )
  })

  it('lists the parts first when there are several', () => {
    const markdown = propsMarkdown([button, group])
    expect(markdown).toContain('| Part | Renders | What it is for |')
    expect(markdown).toContain('| `Button` | | Starts an action. |')
    expect(markdown).toContain('Props of `Button`:')
    expect(markdown).not.toContain('Props of `ButtonGroup`:')
  })

  it('shows a component without props of its own as a part', () => {
    expect(propsMarkdown([group])).toBe('| Part | Renders | What it is for |\n| --- | --- | --- |\n| `ButtonGroup` | `<div>` | Holds buttons. |')
  })
})

describe('cell', () => {
  it('keeps one line, and does not escape twice', () => {
    expect(cell('a |\n b \\| c')).toBe('a \\| b \\| c')
  })
})

describe('fillPage', () => {
  const page = 'Before\n\n<!-- props: components/button Button -->\nold\n<!-- /props -->\n\nAfter'

  it('replaces only the block, and passes on the module and the names', () => {
    const asked: unknown[] = []
    const filled = fillPage(page, (module, names) => {
      asked.push(module, names)
      return [button]
    })
    expect(asked).toEqual(['components/button', ['Button']])
    expect(filled).toMatch(/^Before\n\n<!-- props: components\/button Button -->\n\n\| Prop/)
    expect(filled).toMatch(/<!-- \/props -->\n\nAfter$/)
    expect(filled).not.toContain('old')
    expect(fillPage(filled, () => [button])).toBe(filled)
  })

  it('leaves a page without a block alone', () => {
    expect(fillPage('Nothing here', () => [button])).toBe('Nothing here')
  })
})
