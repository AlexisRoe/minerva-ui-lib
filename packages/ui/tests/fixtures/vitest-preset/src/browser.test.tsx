import { expect, it } from 'vitest'
import { cases } from './cases.ts'

cases()

it('passes: runs in a browser', () => {
  expect(document.body).toBeInstanceOf(HTMLElement)
})

it('fails: unhandled XMLHttpRequest', () => {
  try {
    new XMLHttpRequest().open('GET', 'https://api.example.com/reports')
  } catch {
    // The setup reports it all the same.
  }
})
