/*
 * Runs before each test file of `defineMinervaTestConfig` (spec section 9). A test fails when it
 *
 * - calls `console.error`. `createI18n` reports a missing translation there, so that fails too.
 * - sends a request nobody mocked, with `fetch` or `XMLHttpRequest`. Nothing leaves the machine.
 *
 * A test that expects an error or a request replaces the function first, as usual:
 * `vi.spyOn(console, 'error').mockImplementation(() => undefined)`.
 */
import { afterAll, afterEach } from 'vitest'

let problems: string[] = []

const originalError = console.error
console.error = (...args: unknown[]): void => {
  originalError(...args)
  problems.push(`console.error was called: ${args.map(String).join(' ')}`)
}

function refuse(method: string, target: unknown): Error {
  const message = `Unhandled request: ${method.toUpperCase()} ${String(target)}. Mock it in the test, for example with vi.spyOn(globalThis, 'fetch').`
  problems.push(message)
  return new Error(message)
}

globalThis.fetch = (input, init) => {
  const request = input instanceof Request ? input : undefined
  return Promise.reject(refuse(init?.method ?? request?.method ?? 'GET', request?.url ?? input))
}

if (typeof XMLHttpRequest !== 'undefined') {
  XMLHttpRequest.prototype.open = (method: string, url: string | URL): void => {
    throw refuse(method, url)
  }
}

function report(): void {
  if (problems.length === 0) return
  const found = problems
  problems = []
  throw new Error(found.join('\n'))
}

// Vitest runs these last, after the test file's own hooks. afterAll catches what came in between.
afterEach(report)
afterAll(report)
