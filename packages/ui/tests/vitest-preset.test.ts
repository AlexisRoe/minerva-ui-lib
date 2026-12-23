// The `/vitest` preset (spec section 9), run for real on a small project whose tests are named
// after what must happen to them.
import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, onTestFinished } from 'vitest'
import { defineMinervaTestConfig } from '../src/vitest/index.ts'

interface Report {
  testResults: { name: string; assertionResults: { title: string; status: string; failureMessages: string[] }[] }[]
}

const fixture = fileURLToPath(new URL('./fixtures/vitest-preset/', import.meta.url))
const vitest = fileURLToPath(new URL('../node_modules/vitest/vitest.mjs', import.meta.url))

async function runFixture(): Promise<Report> {
  // Without the variables of the run this test is part of.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('VITEST')))
  const out = mkdtempSync(join(tmpdir(), 'minerva-preset-'))
  onTestFinished(() => rmSync(out, { recursive: true }))
  const report = join(out, 'report.json')
  // It exits with 1, because some of its tests must fail.
  const output = await new Promise<string>((resolve) => {
    execFile(process.execPath, [vitest, 'run', '--reporter=json', `--outputFile=${report}`], { cwd: fixture, env }, (_error, stdout, stderr) =>
      resolve(stdout + stderr),
    )
  })
  if (!existsSync(report)) throw new Error(`Vitest wrote no report.\n${output}`)
  return JSON.parse(readFileSync(report, 'utf8')) as Report
}

describe('defineMinervaTestConfig', () => {
  it('fails exactly the tests that must fail, in Node and in Chromium', async () => {
    const { testResults } = await runFixture()
    expect(testResults.map((file) => file.name.split('/').at(-1)).sort()).toEqual(['browser.test.tsx', 'unit.test.ts'])
    const tests = testResults.flatMap((file) => file.assertionResults)
    expect(tests).toHaveLength(15)
    for (const { title, status } of tests) expect(`${title} -> ${status}`).toBe(`${title} -> ${title.startsWith('fails') ? 'failed' : 'passed'}`)
    const messages = tests.flatMap((test) => test.failureMessages).join('\n')
    expect(messages).toContain('Missing translation "app:nope"')
    expect(messages).toContain('Unhandled request: GET https://api.example.com/reports')
  }, 60_000)

  it('merges overrides last', () => {
    expect(defineMinervaTestConfig({ overrides: { test: { testTimeout: 1 } } }).test).toMatchObject({ testTimeout: 1, projects: [{}, {}] })
  })
})
