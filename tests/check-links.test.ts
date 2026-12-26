import { describe, expect, it } from 'vitest'
import { anchorsOf, checkRepository, type RepositoryFile } from '../scripts/check-links.ts'

const page = (path: string, text: string): RepositoryFile => ({ path, text })
const picture = (path: string): RepositoryFile => ({ path, text: '' })
const guide = page('docs/guide.md', '# Guide\n\n## With npm\n\nText\n')
const problems = (text: string, ...others: RepositoryFile[]): string[] => checkRepository([page('README.md', text), guide, ...others])

describe('links', () => {
  it('fails for a file that does not exist, and names the line', () => {
    expect(problems('# Title\n\n[a](docs/nothing.md)')).toEqual(['README.md:3: docs/nothing.md does not exist.'])
    expect(problems('[a](docs/Guide.md)'), 'another case, which only some computers accept').toHaveLength(1)
  })

  it('fails for an anchor without a heading, in another file and in the same one', () => {
    expect(problems('[a](docs/guide.md#with-yarn)')).toEqual(['README.md:1: docs/guide.md has no heading #with-yarn.'])
    expect(problems('# Title\n[a](#nothing)')).toEqual(['README.md:2: README.md has no heading #nothing.'])
  })

  it('accepts files, folders, headings and other sites', () => {
    expect(problems('# Title\n[a](docs/guide.md) [b](docs) [c](docs/) [d](docs/guide.md#with-npm) [e](#title) [f](https://example.com/x.md#y)')).toEqual([])
    expect(problems('[a](mailto:help@example.com) [b](?path=/story/a--b)')).toEqual([])
  })

  it('finds every way to write a link', () => {
    expect(problems('[a]: nothing-1.md\n<a href="nothing-2.md">b</a>\n![c](nothing-3.png "Title")\n[`d`](<nothing-4.md>)')).toHaveLength(4)
    expect(problems('[![badge](nothing-1.svg)](nothing-2.md)')).toHaveLength(2)
  })

  it('reads the full address of a file of this repository as a link to it', () => {
    const own = 'https://github.com/AlexisRoe/minerva-ui-lib/blob/main/'
    expect(problems(`${own}docs/guide.md#with-npm [a](${own}docs/guide.md).`)).toEqual([])
    expect(problems(`See ${own}docs/nothing.md.`)).toEqual(['README.md:1: docs/nothing.md does not exist.'])
    expect(problems('https://github.com/AlexisRoe/minerva-ui-lib/blob/v0.1.0/docs/nothing.md'), 'a tag keeps its files').toEqual([])
  })

  it('leaves code, comments and placeholders alone', () => {
    expect(problems('```md\n[a](nothing.md)\n```\n`[b](nothing.md)`\n<!-- [c](nothing.md) -->\n[d](NNNN-title.md)')).toEqual([])
  })

  it('accepts a page of GitHub above the repository, and no other way out', () => {
    expect(problems('[a](../../security/advisories/new)')).toEqual([])
    expect(problems('[a](../other/README.md)')).toHaveLength(1)
  })
})

describe('anchorsOf', () => {
  it('names headings as GitHub does', () => {
    const text = '# What is it for?\n## `init` and `doctor`\n## See [the guide](a.md)\n## Same\n## Same\n### Größe & more\n```\n# no heading\n```\n<a id="own"></a>'
    expect([...anchorsOf(text)]).toEqual(['what-is-it-for', 'init-and-doctor', 'see-the-guide', 'same', 'same-1', 'größe--more', 'own'])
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
    expect(problems('Text', picture('packages/ui/assets/logo/a.png'), picture('packages/ui/templates/public/favicon.svg'))).toEqual([])
  })
})
