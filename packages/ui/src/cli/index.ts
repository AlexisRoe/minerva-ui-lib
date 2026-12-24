/* The commands behind `pnpm exec minerva-ui-lib` and `npx minerva-ui-lib`. bin/minerva-ui-lib.cjs answers `check` itself. */
import { fileURLToPath } from 'node:url'
import { doctor } from './doctor.ts'
import { icons } from './icons.ts'
import { init } from './init.ts'
import { readManifest, UsageError } from './project.ts'

const USAGE = `Usage: pnpm exec minerva-ui-lib <command>   (with npm: npx minerva-ui-lib <command>)

  check    Does this computer have what the library needs?
           [--json]
  init     Set up an app in this folder
           [--profile app|outlook-addin] [--dry-run] [--force]
  doctor   Look for problems in this app. Changes nothing
           [--json]
  icons    Draw every app icon from one file
           --master <svg|png> [--small <file>] [--out <folder>] [--background <#hex>]
           [--tile <#hex>] [--name <app name>] [--profile app|outlook-addin] [--check] [--force]`

/**
 * Runs one command.
 * @param args - the command and its arguments
 * @param root - the project folder
 * @returns the exit code: 0 fine, 1 a problem, 2 called the wrong way
 */
export async function main(args: readonly string[], root: string): Promise<number> {
  const [command, ...rest] = args
  try {
    if (command === undefined || command === 'help' || rest.includes('--help') || command.startsWith('-')) {
      if (command === '--version') console.log(readManifest(fileURLToPath(new URL('../../', import.meta.url)))?.version)
      else console.log(USAGE)
      return command === undefined || ['help', '--help', '-h', '--version'].includes(command) || rest.includes('--help') ? 0 : 2
    }
    if (command === 'init') return init(rest, root)
    if (command === 'doctor') return await doctor(rest, root)
    if (command === 'icons') return await icons(rest, root)
    throw new UsageError(`There is no command "${command}".`)
  } catch (error) {
    const { message, code } = error as Error & { code?: string }
    const usage = error instanceof UsageError || code?.startsWith('ERR_PARSE_ARGS')
    console.error(usage ? `${message}\n\n${USAGE}` : message)
    return usage ? 2 : 1
  }
}
