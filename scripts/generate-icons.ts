#!/usr/bin/env node
/*
 * Draws the default app icons that `minerva-ui-lib init` copies, from the owner's logo (spec 6.6),
 * with the command apps use themselves.
 *
 *   node scripts/generate-icons.ts           write packages/ui/templates/public
 *   node scripts/generate-icons.ts --check   fail if they are stale (CI)
 */
import { fileURLToPath } from 'node:url'
import { main } from '../packages/ui/src/cli/index.ts'
import { colors } from '../packages/ui/src/lib/tokens.ts'

/** Ink, as in the owner's app tile. */
const TILE = colors.find((color) => color.name === 'ink')?.value ?? ''

const logo = (name: string): string => `assets/logo/minerva-${name}-ink.svg`

process.exitCode = await main(
  [
    'icons',
    '--master',
    logo('mark'),
    '--small',
    logo('mark-small'),
    '--tile',
    TILE,
    '--out',
    'templates/public',
    '--profile',
    'outlook-addin',
    ...process.argv.slice(2),
  ],
  fileURLToPath(new URL('../packages/ui/', import.meta.url)),
)
