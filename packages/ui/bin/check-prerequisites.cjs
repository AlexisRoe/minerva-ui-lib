#!/usr/bin/env node
/*
 * Checks that this computer has what Minerva UI needs, and says how to fix what is missing.
 *
 *   node check-prerequisites.cjs                    for building an app with the library, with pnpm or npm
 *   node check-prerequisites.cjs --profile repo     for working on the library itself
 *   node check-prerequisites.cjs --profile release  for publishing it
 *   node check-prerequisites.cjs --json             for tools and agents
 *
 * It only reads. It installs nothing, changes nothing and makes no network request.
 * Exit code: 0 ready, 1 something required is missing or too old, 2 wrong usage.
 *
 * Keep this file CommonJS, without dependencies and without modern syntax (no ?. or ??),
 * so that it can still run on an old Node.js and report it.
 */
'use strict'

const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

/* min: required. good: recommended, only a warning below it. */
const NEEDS = {
  node: { min: '26.0.0', good: '26.13.0', why: '26.13.0 is the first long-term support release' },
  pnpm: { min: '12.0.0', good: '12.11.0', why: '12.11 can link the agent skill in the package' },
  npm: { min: '11.15.0', why: 'needed for staged publishing' },
  /* For apps that use npm. Older versions ignore some of the safety rules without a word. */
  npmApp: { min: '11.17.0', why: 'the first version that knows every safety rule init writes' },
  git: { min: '2.30.0', why: 'needed for version control' },
}
const PROFILES = {
  app: ['node', 'pnpm', 'git', 'sharp'],
  'app-npm': ['node', 'npmApp', 'git', 'sharp'],
  repo: ['node', 'pnpm', 'git', 'dependencies', 'browser', 'sharp'],
  release: ['node', 'pnpm', 'git', 'npm'],
}
const isWindows = process.platform === 'win32'
const isMac = process.platform === 'darwin'

function parse(text) {
  const match = /(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?/.exec(text || '')
  if (!match) return null
  return { text: match[0], parts: [Number(match[1]), Number(match[2]), Number(match[3])], pre: Boolean(match[4]) }
}

/* True if a is at least b. A pre-release counts as older than its release. */
function atLeast(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a.parts[i] !== b.parts[i]) return a.parts[i] > b.parts[i]
  }
  return !a.pre || b.pre
}

/* Runs "<tool> --version" outside the project, so no package manager switches versions or downloads. */
function versionOf(tool) {
  const env = Object.assign({}, process.env, { COREPACK_ENABLE_NETWORK: '0', COREPACK_ENABLE_DOWNLOAD_PROMPT: '0' })
  const options = { cwd: os.tmpdir(), env: env, encoding: 'utf8', timeout: 15000 }
  /* On Windows, npm and pnpm are .cmd files, which need a shell. The command text is fixed. */
  const result = isWindows ? spawnSync(tool + ' --version', Object.assign({ shell: true }, options)) : spawnSync(tool, ['--version'], options)
  if (result.error || result.status !== 0) return null
  return parse(result.stdout)
}

function nodeFix() {
  const major = NEEDS.node.min.split('.')[0]
  const env = process.env
  const where = fs.realpathSync(process.execPath).replace(/\\/g, '/')
  const usedBy = function (name) {
    return where.indexOf('/' + name + '/') !== -1 || where.indexOf('/.' + name + '/') !== -1
  }
  if (usedBy('nvm')) return isWindows ? 'nvm install ' + major + ' && nvm use ' + major : 'nvm install ' + major + ' && nvm alias default ' + major
  if (usedBy('fnm') || usedBy('fnm_multishells')) return 'fnm install ' + major + ' && fnm default ' + major
  if (usedBy('volta')) return 'volta install node@' + major
  if (usedBy('mise')) return 'mise use --global node@' + major
  if (usedBy('asdf')) return 'asdf install nodejs latest:' + major + ', then select it with asdf'
  /* Not running from a version manager, but one is installed. */
  if (env.NVM_DIR) return 'nvm install ' + major + ' && nvm alias default ' + major
  if (env.FNM_DIR) return 'fnm install ' + major + ' && fnm default ' + major
  if (env.VOLTA_HOME) return 'volta install node@' + major
  if (isMac && (where.indexOf('/Cellar/') !== -1 || where.indexOf('/homebrew/') !== -1))
    return 'brew install node@' + major + ', then follow the PATH note it prints'
  if (isWindows) return 'winget install OpenJS.NodeJS.LTS, or download it from https://nodejs.org/en/download'
  return 'Download Node.js ' + major + ' from https://nodejs.org/en/download, or install it with a version manager such as fnm'
}

function pnpmFix(found) {
  const major = NEEDS.pnpm.min.split('.')[0]
  /* Corepack no longer comes with Node.js 26, so do not suggest it. */
  return found ? 'pnpm self-update ' + major + ' (or: npm install --global pnpm@' + major + ')' : 'npm install --global pnpm@' + major
}

function gitFix() {
  if (isMac) return 'xcode-select --install (or: brew install git)'
  if (isWindows) return 'winget install Git.Git'
  return 'Install git with your system package manager, for example: sudo apt install git'
}

function npmFix() {
  return 'npm install --global npm@latest'
}

function checkTool(name, found, fix, needs) {
  const need = NEEDS[needs || name]
  const wanted = '>= ' + need.min
  if (!found) return { name: name, status: 'missing', found: null, wanted: wanted, message: '', fix: fix(false) }
  const result = { name: name, status: 'ok', found: found.text, wanted: wanted, message: '', fix: null }
  if (!atLeast(found, parse(need.min))) {
    result.status = 'outdated'
    result.fix = fix(true)
  } else if (need.good && !atLeast(found, parse(need.good))) {
    result.status = 'warning'
    result.message = need.good + ' or newer is recommended: ' + need.why
    result.fix = fix(true)
  } else if (found.pre) {
    result.status = 'warning'
    result.message = 'this is a pre-release, use a stable version'
    result.fix = fix(true)
  }
  return result
}

/*
 * Finds a package installed in the project root or in one of the workspace folders.
 * Looks at the folders directly, because require.resolve also finds global packages.
 */
function findPackage(name) {
  const found = ['.', 'packages/ui', 'apps/docs']
    .map(function (folder) {
      return path.resolve(folder, 'node_modules', name)
    })
    .filter(function (folder) {
      return fs.existsSync(path.join(folder, 'package.json'))
    })
  return found.length > 0 ? found[0] : null
}

const CHECKS = {
  node: function () {
    return checkTool('node', parse(process.version), nodeFix)
  },
  pnpm: function () {
    return checkTool('pnpm', versionOf('pnpm'), pnpmFix)
  },
  npm: function () {
    return checkTool('npm', versionOf('npm'), npmFix)
  },
  npmApp: function () {
    return checkTool('npm', versionOf('npm'), npmFix, 'npmApp')
  },
  git: function () {
    return checkTool('git', versionOf('git'), gitFix)
  },
  dependencies: function () {
    const ok = fs.existsSync(path.resolve('node_modules/.modules.yaml'))
    return {
      name: 'dependencies',
      status: ok ? 'ok' : 'missing',
      found: ok ? 'installed' : null,
      wanted: 'pnpm install',
      message: ok ? '' : 'the packages of this project are not installed, or this is not its root folder',
      fix: ok ? null : 'pnpm install, in the root folder of the repository',
    }
  },
  browser: function () {
    const result = {
      name: 'browser',
      status: 'missing',
      found: null,
      wanted: 'Chromium for Playwright',
      message: 'the tests run in Chromium through Playwright',
      fix: 'pnpm exec playwright install chromium',
    }
    const file = findPackage('playwright')
    if (!file) {
      result.message = 'cannot check, because Playwright is not installed yet'
      result.fix = 'pnpm install && pnpm exec playwright install chromium'
      return result
    }
    try {
      if (fs.existsSync(require(file).chromium.executablePath())) {
        result.status = 'ok'
        result.found = 'installed'
        result.message = ''
        result.fix = null
      }
    } catch (error) {
      result.message = 'Playwright could not be loaded, which often means Node.js is too old'
    }
    return result
  },
  sharp: function () {
    const ok = Boolean(findPackage('sharp'))
    return {
      name: 'sharp',
      status: ok ? 'ok' : 'optional',
      found: ok ? 'installed' : null,
      wanted: 'optional',
      message: ok ? '' : 'only needed to generate app icons',
      fix: ok ? null : (packageManagerOf(process.cwd()) === 'npm' ? 'npm install' : 'pnpm add') + ' -D --save-exact sharp',
    }
  },
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) || {}
  } catch (error) {
    return {}
  }
}

/* What the files of one folder say: the choice in package.json first, then the lockfile. */
function managerIn(folder) {
  const has = function (file) {
    return fs.existsSync(path.join(folder, file))
  }
  const manifest = readJson(path.join(folder, 'package.json'))
  const engines = manifest.devEngines ? [].concat(manifest.devEngines.packageManager || []) : []
  const named = [String(manifest.packageManager || '').split('@')[0]].concat(
    engines.map(function (engine) {
      return engine.name
    }),
  )
  for (let i = 0; i < named.length; i++) if (named[i] === 'pnpm' || named[i] === 'npm') return named[i]
  if (has('pnpm-lock.yaml') || has('pnpm-workspace.yaml')) return 'pnpm'
  if (has('package-lock.json') || has('npm-shrinkwrap.json')) return 'npm'
  return null
}

/*
 * The package manager of an app, 'pnpm' or 'npm': from its own files, then from the workspace it is
 * part of, then from the one that started this command. Other folders above do not count: a forgotten
 * lockfile in the home folder says nothing about the app.
 */
function packageManagerOf(root) {
  let folder = path.resolve(root)
  const own = managerIn(folder)
  if (own) return own
  while (path.dirname(folder) !== folder) {
    folder = path.dirname(folder)
    if (fs.existsSync(path.join(folder, 'pnpm-workspace.yaml'))) return 'pnpm'
    if (readJson(path.join(folder, 'package.json')).workspaces) return managerIn(folder) || 'npm'
  }
  return /^npm\//.test(process.env.npm_config_user_agent || '') ? 'npm' : 'pnpm'
}

/* The result for a profile, without printing it. The init and doctor commands use it too. */
function evaluate(profile) {
  const results = PROFILES[profile].map(function (name) {
    return CHECKS[name]()
  })
  const ready = results.every(function (r) {
    return r.status !== 'missing' && r.status !== 'outdated'
  })
  return { profile: profile, ready: ready, results: results }
}

function print(report) {
  const label = { ok: 'OK      ', warning: 'UPDATE  ', optional: 'OPTIONAL', missing: 'MISSING ', outdated: 'TOO OLD ' }
  const problems = report.results.filter(function (r) {
    return r.status === 'missing' || r.status === 'outdated'
  })
  console.log('Minerva UI prerequisites (' + report.profile + ')\n')
  report.results.forEach(function (r) {
    const needed = r.wanted.indexOf('>=') === 0 ? ' (needs ' + r.wanted + ')' : ''
    const version = r.found ? r.found + needed : 'not ' + (needed ? 'found' : 'installed') + needed
    console.log(label[r.status] + '  ' + (r.name + '            ').slice(0, 14) + version)
    if (r.message) console.log('                          ' + r.message)
    if (r.fix) console.log('                          Fix: ' + r.fix)
  })
  console.log(
    report.ready ? '\nReady.' : '\nNot ready. Fix the ' + problems.length + ' item(s) marked MISSING or TOO OLD, open a new terminal, and run this again.',
  )
}

function usage(message) {
  console.error(message + '\nUsage: check-prerequisites [--profile app|app-npm|repo|release] [--json]')
  process.exit(2)
}

function main(args) {
  let profile = packageManagerOf(process.cwd()) === 'npm' ? 'app-npm' : 'app'
  let json = false
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--json') json = true
    else if (args[i] === '--profile') profile = args[++i]
    else usage('Unknown option: ' + args[i])
  }
  if (!Object.prototype.hasOwnProperty.call(PROFILES, profile)) usage('Unknown profile: ' + profile)

  const report = evaluate(profile)
  if (json) console.log(JSON.stringify(report, null, 2))
  else print(report)
  process.exitCode = report.ready ? 0 : 1
}

if (require.main === module) main(process.argv.slice(2))
module.exports = { NEEDS: NEEDS, parse: parse, atLeast: atLeast, evaluate: evaluate, packageManagerOf: packageManagerOf, print: print, main: main }
