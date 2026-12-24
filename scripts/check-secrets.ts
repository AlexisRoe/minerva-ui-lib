#!/usr/bin/env node
/*
 * Looks for keys and tokens in what becomes public: the built Storybook and the built package
 * (threat model, TM8). Run `pnpm build` and `pnpm build:docs` first.
 *
 *   pnpm check:secrets
 *
 * It knows the formats of common tokens. A password without a format stays unseen, so this is a
 * safety net and no permission to be careless. It never prints what it found, because CI logs are public.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const FORMATS: readonly (readonly [string, RegExp])[] = [
  ['a private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ['an npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['a GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['an AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['a Google API key', /\bAIza[A-Za-z0-9_-]{35}(?![A-Za-z0-9_-])/],
  ['a Slack token', /\bxox[abeprs]-[A-Za-z0-9-]{20,}/],
  ['an Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['a signed token (JWT)', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}/],
]
const BINARY = /\.(?:avif|gif|ico|jpe?g|png|ttf|webp|woff2?)$/i

/** Names the kinds of secret in a text. Never returns the secret itself. */
export function findSecrets(text: string): string[] {
  return FORMATS.filter(([, format]) => format.test(text)).map(([kind]) => kind)
}

/** Checks every text file below a folder. Throws if there is nothing to check. */
export function scanFolder(folder: string): { files: number; problems: string[] } {
  if (!existsSync(folder)) throw new Error(`${folder} does not exist. Run: pnpm build && pnpm build:docs`)
  const paths = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !BINARY.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
  if (paths.length === 0) throw new Error(`${folder} is empty, so nothing was checked.`)
  const problems = paths.flatMap((path) => findSecrets(readFileSync(path, 'utf8')).map((kind) => `${relative(folder, path)} contains ${kind}.`))
  return { files: paths.length, problems }
}

if (import.meta.main) {
  let failed = false
  for (const folder of ['apps/docs/storybook-static', 'packages/ui/dist']) {
    const { files, problems } = scanFolder(fileURLToPath(new URL(`../${folder}`, import.meta.url)))
    for (const problem of problems) console.error(`${folder}/${problem}`)
    if (problems.length > 0) failed = true
    else console.log(`${folder}: no secrets in ${files} files.`)
  }
  if (failed) {
    console.error('\nRemove the secret from the source, and replace it where it was issued: it counts as known.')
    process.exitCode = 1
  }
}
