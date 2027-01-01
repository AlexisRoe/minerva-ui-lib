#!/usr/bin/env node
/*
 * Spec section 12, "Storybook": the built site runs with zero CSP violations. Serves
 * apps/docs/storybook-static with the generated _headers, as Cloudflare would, and opens the
 * manager, a docs page and stories in Chromium, Firefox and WebKit. It also fails if a story that the
 * README shows as a picture is gone. Run `pnpm build:docs` first.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Browser } from 'playwright'
import { engines, probeInlineScript, watchViolations } from './lib/csp-probe.ts'
import { checkDropZone, checkDropZoneButton } from './lib/drop-files.ts'
import { missingStories, type StorybookIndex, shots } from './lib/shots.ts'
import { headersFor, parseHeadersFile, serveStatic } from './lib/static-server.ts'

const out = fileURLToPath(new URL('../apps/docs/storybook-static/', import.meta.url))
const rules = parseHeadersFile(readFileSync(`${out}_headers`, 'utf8'))
const server = await serveStatic(out, (path) => headersFor(rules, path))
const failures: string[] = []
// Cloudflare sends these headers with a 404 too, and Chrome would keep a missing file as missing (spec 10.2).
if (headersFor(rules, '/assets/missing.js')['Cache-Control'] !== undefined) failures.push('_headers sets a Cache-Control for /assets/*')
// The pictures of the README come from these stories. Without this, a renamed one shows only when somebody renews the pictures.
const missing = missingStories(shots, JSON.parse(readFileSync(`${out}index.json`, 'utf8')) as StorybookIndex)
failures.push(...missing)
if (missing.length === 0) console.log(`ok   Storybook has all ${shots.length} stories that the README shows`)
/** A story or docs page in the preview iframe, by Storybook id: the title, then the export name. */
const storyPath = (title: string, story: string): string => `/iframe.html?viewMode=story&id=${title}--${story}`
const docsPath = (title: string): string => `/iframe.html?viewMode=docs&id=${title}--docs`

async function visit(browser: Browser, path: string, ready: (page: import('playwright').Page) => Promise<unknown>): Promise<void> {
  const page = await browser.newPage()
  const log = await watchViolations(page)
  const response = await page.goto(server.url + path)
  const policy = response?.headers()['content-security-policy'] ?? ''
  if (!policy.includes("script-src 'self' 'sha256-")) failures.push(`${path}: no hashed policy in the response (${policy || 'none'})`)
  try {
    await ready(page)
  } catch (error) {
    failures.push(`${path}: the page did not render (${(error as Error).message.split('\n')[0]})`)
  }
  await page.waitForTimeout(300)
  const violations = await log.all()
  const where = `${browser.browserType().name()} ${path}`
  console.log(`${violations.length === 0 ? 'ok  ' : 'FAIL'} ${where}: ${violations.length} violations`)
  for (const v of violations) failures.push(`${where}: ${v}`)
  await page.close()
}

try {
  for (const engine of engines) {
    const browser = await engine.launch()
    try {
      await visit(browser, '/index.html', (page) =>
        page.frameLocator('#storybook-preview-iframe').locator('#storybook-root > *, #storybook-docs > *').first().waitFor(),
      )
      await visit(browser, docsPath('components-button'), (page) => page.getByRole('heading', { name: 'Button', level: 1 }).waitFor())
      await visit(browser, storyPath('components-dialog', 'open-on-paper'), (page) => page.getByRole('dialog', { name: 'Release this email?' }).waitFor())
      await visit(browser, storyPath('components-dialog', 'open-on-midnight'), (page) => page.getByRole('dialog', { name: 'Release this email?' }).waitFor())
      await visit(browser, storyPath('components-dialog', 'alert-on-paper'), (page) => page.getByRole('alertdialog').waitFor())
      await visit(browser, storyPath('components-drawer', 'right'), (page) => page.getByRole('dialog', { name: 'Findings' }).waitFor())
      await visit(browser, storyPath('components-popover', 'open-on-paper'), (page) => page.locator('[data-slot="popover-content"]').waitFor())
      await visit(browser, storyPath('components-tooltip', 'open-on-paper'), (page) => page.locator('[data-slot="tooltip-content"]').waitFor())
      await visit(browser, storyPath('components-dropdownmenu', 'open-on-paper'), (page) => page.locator('[data-slot="dropdown-menu-content"]').waitFor())
      await visit(browser, storyPath('components-contextmenu', 'open-on-paper'), (page) => page.locator('[data-slot="context-menu-content"]').waitFor())
      await visit(browser, storyPath('components-toast', 'on-paper'), (page) => page.locator('[data-slot="toast"]').first().waitFor())
      await visit(browser, storyPath('components-link', 'on-paper'), (page) => page.locator('a[href="/reports"]').waitFor())
      await visit(browser, storyPath('components-breadcrumb', 'on-paper'), (page) => page.getByRole('navigation', { name: 'Breadcrumb' }).waitFor())
      await visit(browser, storyPath('components-tabs', 'on-paper'), (page) => page.getByRole('tablist').waitFor())
      await visit(browser, storyPath('components-pagination', 'on-paper'), (page) => page.getByRole('navigation', { name: 'Pagination' }).waitFor())
      await visit(browser, storyPath('components-navigationmenu', 'open-on-paper'), (page) => page.getByRole('link', { name: 'Phishing' }).waitFor())
      await visit(browser, storyPath('components-skiplink', 'on-paper'), (page) => page.getByRole('link', { name: 'Skip to main content' }).waitFor())
      await visit(browser, storyPath('components-card', 'on-paper'), (page) => page.getByRole('heading', { name: 'Weekly summary' }).waitFor())
      await visit(browser, storyPath('components-badge', 'on-paper'), (page) => page.getByText('In quarantine').first().waitFor())
      await visit(browser, storyPath('components-avatar', 'on-paper'), (page) => page.getByText('6 people').waitFor())
      await visit(browser, storyPath('components-table', 'on-paper'), (page) => page.getByRole('table').waitFor())
      await visit(browser, storyPath('components-descriptionlist', 'on-paper'), (page) => page.getByText('Monday, 9:41').waitFor())
      await visit(browser, storyPath('components-emptystate', 'on-paper'), (page) =>
        page.getByRole('heading', { name: 'No emails match this filter' }).waitFor(),
      )
      await visit(browser, storyPath('components-alert', 'on-paper'), (page) => page.getByRole('alert').waitFor())
      await visit(browser, storyPath('components-progress', 'on-paper'), (page) => page.getByRole('progressbar').first().waitFor())
      await visit(browser, storyPath('components-meter', 'rating'), (page) => page.getByRole('meter').waitFor())
      // Charts place everything by attributes, because the policy blocks inline styles.
      for (const story of ['six-datasets', 'bars-side-by-side', 'kinds', 'in-table', 'in-card']) {
        await visit(browser, storyPath('components-chart', story), (page) => page.locator('[data-slot=chart-figure], [data-slot=sparkline]').first().waitFor())
      }
      // Whole screens made of charts, and the report that people print.
      for (const [screen, story, heading] of [
        ['patterns-chart-forms', 'six', 'Six questions, six forms'],
        ['views-understand-insights', 'year', 'Insights'],
        ['views-understand-management-report', 'report', 'More people help, and they get an answer sooner'],
      ] as const) {
        await visit(browser, storyPath(screen, story), (page) => page.getByRole('heading', { name: heading, level: 1 }).waitFor())
      }
      for (const story of ['comparison', 'scale', 'crowded']) {
        await visit(browser, storyPath('minerva-metricsbar', story), (page) => page.locator('[data-slot=metrics-bar-fill]').waitFor())
      }
      await visit(browser, storyPath('components-spinner', 'on-paper'), (page) => page.getByRole('status').first().waitFor())
      await visit(browser, storyPath('components-skeleton', 'on-paper'), (page) => page.getByRole('status').waitFor())
      await visit(browser, storyPath('components-separator', 'on-paper'), (page) => page.getByRole('separator').first().waitFor())
      await visit(browser, storyPath('components-collapsible', 'on-paper'), (page) => page.getByRole('link', { name: 'About allowed servers' }).waitFor())
      await visit(browser, storyPath('components-accordion', 'on-paper'), (page) =>
        page.getByText('Your security team looks at it and writes back to you.').waitFor(),
      )
      await visit(browser, storyPath('components-scrollarea', 'on-paper'), (page) => page.getByRole('group', { name: 'Senders' }).waitFor())
      await visit(browser, storyPath('components-stack', 'on-paper'), (page) => page.getByRole('list', { name: 'Reports' }).waitFor())
      await visit(browser, storyPath('components-container', 'on-paper'), (page) => page.getByRole('main').waitFor())
      await visit(browser, storyPath('components-section', 'on-paper'), (page) => page.getByRole('region').first().waitFor())
      await visit(browser, storyPath('components-heading', 'on-paper'), (page) => page.getByRole('heading').first().waitFor())
      await visit(browser, storyPath('components-text', 'on-paper'), (page) => page.getByText('Your team reported 12 emails.').waitFor())
      await visit(browser, storyPath('components-code', 'on-paper'), (page) => page.getByText('Reply-To').waitFor())
      await visit(browser, storyPath('components-iconbutton', 'on-paper'), (page) => page.getByRole('button', { name: 'Copy report' }).waitFor())
      await visit(browser, storyPath('components-buttongroup', 'on-paper'), (page) => page.getByRole('group', { name: 'Email' }).waitFor())
      await visit(browser, storyPath('components-toggle', 'on-paper'), (page) => page.getByRole('button', { name: 'Unread only' }).waitFor())
      await visit(browser, storyPath('components-togglegroup', 'on-paper'), (page) => page.getByRole('group', { name: 'Period' }).waitFor())
      await visit(browser, storyPath('components-field', 'invalid'), (page) => page.getByText('Check this:').waitFor())
      // Dropping files depends on the browser, so DropZone is tried out in each of them (issue #164).
      await visit(browser, storyPath('components-dropzone', 'phone'), checkDropZone)
      await visit(browser, storyPath('components-dropzone', 'busy'), checkDropZoneButton)
      await visit(browser, storyPath('components-select', 'open-on-paper'), (page) => page.getByRole('listbox').waitFor())
      await visit(browser, storyPath('components-combobox', 'open-on-paper'), (page) => page.getByRole('listbox').waitFor())
      await visit(browser, storyPath('foundations-colours', 'palette'), (page) => page.getByRole('table').waitFor())
      await visit(browser, storyPath('views-app-error-pages', 'error-on-paper'), (page) => page.getByRole('button', { name: 'Reload page' }).waitFor())
      await visit(browser, storyPath('views-app-error-pages', 'not-found-on-paper'), (page) =>
        page.getByRole('link', { name: 'Go to the start page' }).waitFor(),
      )
      // Phase 6: the logo, the calendar and every view, the hostile email included.
      await visit(browser, storyPath('foundations-logo', 'on-paper'), (page) => page.getByRole('img', { name: 'Minerva' }).first().waitFor())
      await visit(browser, storyPath('minerva-activitycalendar', 'selected'), (page) => page.locator('[data-slot="activity-calendar"]').first().waitFor())
      await visit(browser, storyPath('views-report-report-an-email', 'wide'), (page) =>
        page.getByRole('heading', { name: 'Report an email', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-inspect-inspect-an-email', 'wide'), (page) =>
        page.getByRole('heading', { name: 'Inspect an email', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-respond-quarantine-list', 'wide'), (page) => page.getByRole('heading', { name: 'Quarantine', level: 1 }).waitFor())
      await visit(browser, storyPath('views-respond-release-an-email', 'wide'), (page) =>
        page.getByRole('heading', { name: 'Release this email?', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-report-reporter-feedback', 'wide'), (page) =>
        page.getByRole('heading', { name: 'Your report from 23 December', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-understand-team-overview', 'wide'), (page) =>
        page.getByRole('heading', { name: 'What your teams reported', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-settings-connector-settings', 'wide'), (page) =>
        page.getByRole('heading', { name: 'Connectors', level: 1 }).waitFor(),
      )
      await visit(browser, storyPath('views-report-outlook-task-pane', 'wide'), (page) => page.getByRole('heading', { name: 'Report an email' }).waitFor())
      await visit(browser, storyPath('views-inspect-inspect-an-email', 'hostile'), (page) => page.getByText('U+202E').first().waitFor())
      // The screens, and the page around them, which shows each one in a frame. A frame loads once it is in view, and WebKit never answers for one that has not.
      await visit(browser, docsPath('views-inspect-queue'), async (page) => {
        await page.locator('iframe').first().waitFor()
        for (const frame of await page.locator('iframe').all()) {
          await frame.scrollIntoViewIfNeeded()
          await frame
            .contentFrame()
            .getByRole('heading', { name: /decisions wait for you/ })
            .waitFor()
        }
      })
      await visit(browser, storyPath('views-inspect-queue', 'partly-failed'), (page) => page.getByRole('alert').waitFor())
      await visit(browser, storyPath('views-educate-lesson-step', 'compare'), (page) => page.getByRole('button', { name: 'domain' }).click())
      // Security pages: hostile samples rendered as text, and the copy button's status region.
      await visit(browser, docsPath('security-untrustedtext'), (page) => page.getByText('U+202E').first().waitFor())
      await visit(browser, storyPath('security-untrustedurl', 'on-midnight'), (page) => page.getByText('evil.example', { exact: true }).waitFor())
      await visit(browser, storyPath('security-untrustedemailaddress', 'on-midnight'), (page) => page.getByText('xn--exmple-4nf.com').waitFor())
      await visit(browser, storyPath('minerva-sitenav', 'on-paper'), (page) => page.getByRole('banner').waitFor())
      await visit(browser, storyPath('security-safelink', 'on-paper'), (page) => page.getByRole('link', { name: 'Your reports' }).waitFor())

      // The pages of hooks with every demo, and the demos that touch the clipboard and the page's style.
      for (const name of ['State', 'App', 'Browser', 'Page and elements', 'Time'])
        await visit(browser, docsPath(`hooks-${name.toLowerCase().replaceAll(' ', '-')}`), (page) => page.getByRole('heading', { name, level: 1 }).waitFor())
      await visit(browser, storyPath('hooks-browser', 'use-copy-to-clipboard'), (page) => page.getByRole('button', { name: 'Copy case number' }).click())
      await visit(browser, storyPath('components-copybutton', 'german'), (page) => page.getByRole('button', { name: 'Nummer kopieren' }).click())
      await visit(browser, storyPath('hooks-page-and-elements', 'use-lock-body-scroll'), (page) => page.getByRole('button', { name: 'Hold the page' }).click())

      // The watcher must see a blocked inline script, or zero violations above proves nothing.
      const probePage = await browser.newPage()
      await watchViolations(probePage)
      await probePage.goto(server.url + storyPath('components-button', 'keyboard'))
      await probePage.getByRole('button').first().waitFor()
      const probe = await probeInlineScript(probePage)
      if (probe.length === 0) failures.push(`${engine.name()} probe: an inline script was blocked but not recorded`)
      else console.log(`ok   ${engine.name()} probe: the blocked inline script was recorded (${probe[0]})`)
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}

if (failures.length > 0) {
  console.error(`Storybook check failed:\n${failures.join('\n')}`)
  process.exit(1)
}
console.log('Storybook runs under its policy with zero CSP violations.')
