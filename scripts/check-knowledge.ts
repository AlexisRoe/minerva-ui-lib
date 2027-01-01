#!/usr/bin/env node
/*
 * Every document in docs/ and packages/ui/docs/ has a valid header, in the Open Knowledge Format
 * (docs/guides/documentation.md, ADR 0062). The rules are in lib/knowledge.ts.
 *
 *   node scripts/check-knowledge.ts
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkKnowledge, type KnowledgeFile } from './lib/knowledge.ts'

const FOLDERS = ['docs', 'packages/ui/docs']

/** The Markdown files in a folder. Names that start with a dot, and links to other places, don't belong to it. */
function readFiles(folder: string, before = ''): KnowledgeFile[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.')) return []
    const path = before + entry.name
    if (entry.isDirectory()) return readFiles(join(folder, entry.name), `${path}/`)
    return entry.isFile() && entry.name.endsWith('.md') ? [{ path, text: readFileSync(join(folder, entry.name), 'utf8') }] : []
  })
}

const root = fileURLToPath(new URL('../', import.meta.url))
const folders = FOLDERS.map((name) => ({ name, files: readFiles(join(root, name)) }))
const problems = folders.flatMap(({ name, files }) => checkKnowledge(name, files))
if (problems.length > 0) {
  console.error(`${problems.join('\n')}\n\n${problems.length} problems. How a document starts: docs/guides/documentation.md.`)
  process.exitCode = 1
} else console.log(folders.map(({ name, files }) => `${name}: ${files.length} files read, every document has a valid header.`).join('\n'))
