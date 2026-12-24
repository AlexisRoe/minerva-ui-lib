import { describe, expect, it } from 'vitest'
import { checkPackage } from '../scripts/check-package.ts'

const files = ['LICENSE', 'README.md', 'THIRD-PARTY-NOTICES.md', 'dist/lib/cn.mjs', 'package.json', 'templates/app/src/start.test.tsx']

describe('checkPackage', () => {
  it('accepts exactly the listed files, with the test that init writes', () => {
    expect(checkPackage({ files, manifest: { scripts: { build: 'tsdown' }, dependencies: { clsx: '2.1.1' } } }, files)).toEqual([])
  })

  it('reports a new file', () => {
    expect(checkPackage({ files: [...files, 'dist/notes.txt'], manifest: {} }, files)).toEqual(['dist/notes.txt is new in the package.'])
  })

  it('reports a missing file', () => {
    expect(checkPackage({ files: files.filter((file) => file !== 'dist/lib/cn.mjs'), manifest: {} }, files)).toEqual([
      'dist/lib/cn.mjs is missing from the package.',
    ])
  })

  it('needs the licence, even if the list forgot it', () => {
    const without = files.filter((file) => file !== 'LICENSE')
    expect(checkPackage({ files: without, manifest: {} }, without)).toEqual(['LICENSE must be in every release.'])
  })

  it.each(['dist/Button.stories.mjs', 'dist/lib/cn.test.mjs', 'assets/logo/logo.svg', 'src/lib/cn.ts', 'dist/lib/cn.mjs.map', '.env.local', '.npmrc'])(
    'refuses %s, even if the list has it',
    (file) => {
      const all = [...files, file]
      expect(checkPackage({ files: all, manifest: {} }, all)).toEqual([expect.stringContaining(`${file} is a`)])
    },
  )

  it.each(['preinstall', 'install', 'postinstall', 'prepare'])('refuses the script "%s"', (name) => {
    expect(checkPackage({ files, manifest: { scripts: { [name]: 'node x.js' } } }, files)).toEqual([expect.stringContaining(`"${name}"`)])
  })

  it.each(['^2.1.1', 'catalog:', 'workspace:*'])('refuses the dependency version "%s"', (version) => {
    expect(checkPackage({ files, manifest: { dependencies: { clsx: version } } }, files)).toEqual([expect.stringContaining(version)])
  })
})
