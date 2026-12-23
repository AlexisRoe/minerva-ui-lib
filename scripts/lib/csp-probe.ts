/*
 * Records every CSP and Trusted Types violation in a page: the securitypolicyviolation event, and
 * console messages for the cases the event misses. The init script runs before the page's own
 * scripts and is not subject to the page's policy.
 */
import { type BrowserType, chromium, firefox, type Page, webkit } from 'playwright'

/**
 * The engines the CSP checks run in (OPEN-QUESTIONS P2-14): Chrome and Edge, Firefox, Safari.
 * CSP_ENGINES can leave one out locally, where Playwright's Firefox may not start on a new macOS.
 * CI always runs all three: the variable is refused there.
 */
const all = [chromium, firefox, webkit]
const chosen = process.env.CSP_ENGINES?.split(',')
if (chosen !== undefined && process.env.CI) throw new Error('CSP_ENGINES is for local runs only. CI checks every engine.')
export const engines: readonly BrowserType[] = all.filter((engine) => chosen === undefined || chosen.includes(engine.name()))
if (engines.length < all.length) console.log(`CSP check limited to ${engines.map((e) => e.name()).join(', ')} by CSP_ENGINES.`)

declare global {
  interface Window {
    __cspViolations: string[]
  }
}

export interface ViolationLog {
  /** Everything recorded so far, from all frames. */
  all: () => Promise<string[]>
}

export async function watchViolations(page: Page): Promise<ViolationLog> {
  const console: string[] = []
  page.on('console', (message) => {
    const text = message.text()
    if (/Content Security Policy|Trusted Type|TrustedHTML|TrustedScript/i.test(text)) console.push(`console: ${text}`)
  })
  page.on('pageerror', (error) => {
    if (/Content Security Policy|Trusted Type/i.test(error.message)) console.push(`pageerror: ${error.message}`)
  })
  await page.addInitScript(() => {
    window.__cspViolations = []
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push(`${event.violatedDirective}: ${event.blockedURI || 'inline'} (${event.sourceFile}:${event.lineNumber}) ${event.sample}`)
    })
  })
  return {
    async all() {
      const fromFrames = await Promise.all(page.frames().map((frame) => frame.evaluate(() => window.__cspViolations ?? []).catch(() => [] as string[])))
      return [...new Set([...fromFrames.flat(), ...console])]
    },
  }
}

/**
 * Proves the watcher works: an inline script must be blocked and recorded. Without this, a broken
 * watcher or a missing header would let the test pass with zero violations.
 */
export async function probeInlineScript(page: Page): Promise<string[]> {
  await page.evaluate(() => {
    const script = document.createElement('script')
    try {
      script.textContent = 'window.__probeRan = true'
    } catch {
      // Trusted Types refuse the assignment itself; that is a recorded violation too.
    }
    document.body.append(script)
  })
  await page.waitForTimeout(100)
  const ran = await page.evaluate(() => (window as unknown as { __probeRan?: boolean }).__probeRan === true)
  if (ran) throw new Error('The probe inline script ran: the page has no working Content-Security-Policy.')
  return page.evaluate(() => window.__cspViolations)
}
