/*
 * pnpm or npm: the commands to suggest, and where each one keeps its lockfile and safety rules.
 * pnpm is the default. bin/check-prerequisites.cjs finds out which one an app uses.
 */
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { completeNpmrc, weakNpmrc } from './npm-rules.ts'
import { completeRules, weakRules } from './pnpm-rules.ts'
import { type PackageManagerName, prerequisites } from './prerequisites.ts'
import { findUp, readManifest } from './project.ts'

/** What the commands need to know about a package manager. */
export interface PackageManager {
  name: PackageManagerName
  /** The profile of the prerequisite check. */
  profile: 'app' | 'app-npm'
  install: string
  /** Adds a package in an exact version. The name follows. */
  add: string
  addDev: string
  remove: string
  why: string
  dedupe: string
  /** Runs a command of an installed package. The name follows. */
  exec: string
  /** Runs a script of the app. The name follows. */
  run: string
  /** Lockfiles, the usual one first. */
  lockfiles: readonly string[]
  /** What removes a lockfile from before the safety rules. */
  renew: string
  /** The file with the safety rules, and its template. */
  rulesFile: string
  rulesTemplate: string
  completeRules: (text: string, template: string) => { text: string; added: string[] } | undefined
  weakRules: (text: string, template: string) => string[]
}

const PACKAGE_MANAGERS: Readonly<Record<PackageManagerName, PackageManager>> = {
  pnpm: {
    name: 'pnpm',
    profile: 'app',
    install: 'pnpm install',
    add: 'pnpm add --save-exact',
    addDev: 'pnpm add -D --save-exact',
    remove: 'pnpm remove',
    why: 'pnpm why',
    dedupe: 'pnpm dedupe',
    exec: 'pnpm exec',
    run: 'pnpm',
    lockfiles: ['pnpm-lock.yaml'],
    renew: 'pnpm clean --lockfile',
    rulesFile: 'pnpm-workspace.yaml',
    rulesTemplate: '_pnpm-workspace.yaml',
    completeRules,
    weakRules,
  },
  npm: {
    name: 'npm',
    profile: 'app-npm',
    install: 'npm install',
    add: 'npm install --save-exact',
    addDev: 'npm install -D --save-exact',
    remove: 'npm uninstall',
    why: 'npm explain',
    dedupe: 'npm dedupe',
    exec: 'npx',
    run: 'npm run',
    lockfiles: ['package-lock.json', 'npm-shrinkwrap.json'],
    renew: 'Delete node_modules and package-lock.json',
    rulesFile: '.npmrc',
    rulesTemplate: '_npmrc',
    completeRules: completeNpmrc,
    weakRules: weakNpmrc,
  },
}

/**
 * The package manager of an app.
 * @param root - the project folder
 */
export const packageManagerOf = (root: string): PackageManager => PACKAGE_MANAGERS[prerequisites.packageManagerOf(root)]

/**
 * The folder of the workspace an app is part of, if it is not the app itself. Its root holds the
 * lockfile and the safety rules.
 * @param root - the project folder
 * @param manager - the package manager of the app
 */
export function workspaceOf(root: string, manager: PackageManager): string | undefined {
  const above = dirname(resolve(root))
  if (manager.name === 'pnpm') return findUp(above, 'pnpm-workspace.yaml')
  for (let folder = findUp(above, 'package.json'); folder; folder = dirname(folder) === folder ? undefined : findUp(dirname(folder), 'package.json')) {
    if (readManifest(folder)?.workspaces !== undefined) return folder
  }
  return undefined
}

/**
 * Whether the app, or the workspace it is part of, has a lockfile.
 * @param root - the project folder
 * @param manager - the package manager of the app
 */
export function hasLockfile(root: string, manager: PackageManager): boolean {
  if (manager.name === 'pnpm') return findUp(root, 'pnpm-lock.yaml') !== undefined
  return [root, workspaceOf(root, manager) ?? root].some((folder) => manager.lockfiles.some((file) => existsSync(join(folder, file))))
}
