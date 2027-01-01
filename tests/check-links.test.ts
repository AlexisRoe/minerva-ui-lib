import { describe, expect, it } from 'vitest'
import { anchorsOf, checkRepository, type RepositoryFile } from '../scripts/check-links.ts'

const page = (path: string, text: string): RepositoryFile => ({ path, text })
const picture = (path: string): RepositoryFile => ({ path, text: '' })
const guide = page('docs/guide.md', '# Guide\n\n## With npm\n\nText\n')
/** A link to each address. */
const links = (...addresses: string[]): string => addresses.map((address) => `[a](${address})`).join(' ')
const problems = (text: string, ...others: RepositoryFile[]): string[] => checkRepository([page('README.md', text), guide, ...others])

describe('links', () => {
  it('fails for a file that does not exist, and names the line', () => {
    expect(problems(`# Title\n\n${links('docs/nothing.md')}`)).toEqual(['README.md:3: docs/nothing.md does not exist.'])
    expect(problems('[a](docs/Guide.md)'), 'another case, which only some computers accept').toHaveLength(1)
  })

  it('fails for an anchor without a heading, in another file and in the same one', () => {
    expect(problems(links('docs/guide.md#with-yarn'))).toEqual(['README.md:1: docs/guide.md has no heading #with-yarn.'])
    expect(problems(`# Title\n${links('#nothing')}`)).toEqual(['README.md:2: README.md has no heading #nothing.'])
  })

  it('accepts files, folders, headings and other sites', () => {
    expect(problems(`# Title\n${links('docs/guide.md', 'docs', 'docs/', 'docs/guide.md#with-npm', '#title')}`)).toEqual([])
    expect(problems(links('https://example.com/x.md#y', 'mailto:help@example.com', '?path=/story/a--b'))).toEqual([])
  })

  it('finds every way to write a link', () => {
    for (const text of ['[a]: no.md', '<a href="no.md">b</a>', '![c](no.png "Title")', '[`d`](<no.md>)']) expect(problems(text), text).toHaveLength(1)
    expect(problems(`[![badge](no.svg)](no.md)`), 'a picture inside a link').toHaveLength(2)
  })

  it('reads the full address of a file of this repository as a link to it', () => {
    const own = 'https://github.com/AlexisRoe/minerva-ui-lib/blob/main/'
    expect(problems(`${own}docs/guide.md#with-npm [a](${own}docs/guide.md).`)).toEqual([])
    expect(problems(`See ${own}docs/nothing.md.`)).toEqual(['README.md:1: docs/nothing.md does not exist.'])
    expect(problems('https://github.com/AlexisRoe/minerva-ui-lib/blob/v0.1.0/docs/nothing.md'), 'a tag keeps its files').toEqual([])
  })

  it('leaves code, comments and placeholders alone', () => {
    const broken = links('nothing.md')
    for (const text of [`\`\`\`md\n${broken}\n\`\`\``, `\`${broken}\``, `<!-- ${broken} -->`, links('NNNN-title.md')]) expect(problems(text), text).toEqual([])
  })

  it('reads a footnote as words, and the links in it as links', () => {
    expect(problems('Text.[^a]\n\n[^a]: Words about it\n')).toEqual([])
    expect(problems('Text.[^a]\n\n[^a]: [Words](no.md)\n')).toEqual(['README.md:3: no.md does not exist.'])
  })

  it('leaves the header of a page alone, and counts its lines', () => {
    expect(problems(`---\ntype: Guide\n# a comment\n---\n\n${links('nothing.md', '#a-comment')}`)).toEqual([
      'README.md:6: nothing.md does not exist.',
      expect.stringContaining('README.md has no heading #a-comment.'),
    ])
  })

  it('accepts a page of GitHub above the repository, and no other way out', () => {
    expect(problems('[a](../../security/advisories/new)')).toEqual([])
    expect(problems('[a](../other/README.md)')).toHaveLength(1)
  })
})

describe('anchorsOf', () => {
  it('names headings as GitHub does', () => {
    const headings = [
      '# What is it for?',
      '## `init` and `doctor`',
      '## See [the guide](a.md)',
      '## Same',
      '## Same',
      '### Größe & more',
      '## A <em>new</em> part',
    ]
    const text = [...headings, '```', '# no heading', '```', '<a id="own"></a>'].join('\n')
    expect([...anchorsOf(text)]).toEqual(['what-is-it-for', 'init-and-doctor', 'see-the-guide', 'same', 'same-1', 'größe--more', 'a-new-part', 'own'])
  })
})

describe('pictures', () => {
  it('fails for a picture that nothing shows', () => {
    expect(problems('Text', picture('docs/screenshots/old.png'))).toEqual(['docs/screenshots/old.png is used nowhere. Delete it, or show it.'])
  })

  it('accepts a picture in a page, as an element, and in code', () => {
    const shown = page('apps/docs/src/a.tsx', "import face from './face.svg'")
    const pictures = ['docs/a.png', 'docs/b.png', 'apps/docs/src/face.svg'].map(picture)
    expect(problems('![a](docs/a.png) <img src="docs/b.png" alt="b" width="240">', shown, ...pictures)).toEqual([])
  })

  it('does not count a picture that only code of another folder names', () => {
    expect(problems('Text', page('scripts/a.ts', "'./face.svg'"), picture('docs/face.svg'))).toHaveLength(1)
  })

  it("leaves the owner's originals and the icons for apps alone", () => {
    expect(
      problems('Text', picture('packages/ui/assets/logo/a.png'), picture('packages/ui/templates/public/favicon.svg'), picture('tests/pictures/queue.png')),
    ).toEqual([])
  })
})
