import { describe, expect, it } from 'vitest'
import { splitDocument, withoutHeader } from '../scripts/lib/front-matter.ts'

describe('splitDocument', () => {
  it('separates the header from the text', () => {
    expect(splitDocument('---\ntype: Guide\n---\n\n# A\n')).toEqual({ header: 'type: Guide\n', body: '\n# A\n' })
    expect(splitDocument('---\r\ntype: Guide\r\n---\r\n# A\r\n')).toEqual({ header: 'type: Guide\r\n', body: '# A\r\n' })
    expect(splitDocument('---\n---\n# A')).toEqual({ header: '', body: '# A' })
    expect(splitDocument('---\ntype: Guide\n---')).toEqual({ header: 'type: Guide\n', body: '' })
  })

  it('ends at the first line that is exactly ---', () => {
    expect(splitDocument('---\ntitle: a --- b\n----\n --- \n---\n# A\n\n---\n\nB')).toEqual({
      header: 'title: a --- b\n----\n --- \n',
      body: '# A\n\n---\n\nB',
    })
  })

  it.each(['# A\n\n---\ntype: Guide\n---\n', '\n---\ntype: Guide\n---\n', '---\ntype: Guide\n', '--- \ntype: Guide\n---\n', ''])(
    'finds no header in %j',
    (text) => {
      expect(splitDocument(text)).toEqual({ header: undefined, body: text })
      expect(withoutHeader(text)).toBe(text)
    },
  )
})

describe('withoutHeader', () => {
  it('starts with the text, and changes nothing in it', () => {
    expect(withoutHeader('---\ntype: Guide\n---\n\n\n# A\n\n---\n\nB\n')).toBe('# A\n\n---\n\nB\n')
  })

  it('keeps the space before code at the start', () => {
    expect(withoutHeader('---\ntype: Guide\n---\n\n    code\n')).toBe('    code\n')
  })
})
