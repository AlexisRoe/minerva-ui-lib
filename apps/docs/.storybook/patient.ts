import { configure } from 'storybook/test'

/*
 * Loaded for Firefox and WebKit only (vitest.config.ts). Without a graphics card they draw a short
 * transition so slowly that `waitFor` gives up after its usual second. A longer wait hides no
 * failure: a state that never comes still fails, only later. Chromium keeps the short limit.
 */
configure({ asyncUtilTimeout: 10_000 })
