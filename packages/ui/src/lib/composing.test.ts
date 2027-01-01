import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { describe, expect, it } from 'vitest'
import { isComposing } from './composing.ts'

const key = (isComposing: boolean, keyCode: number) => ({ key: 'Enter', isComposing, keyCode }) as KeyboardEvent

describe('isComposing', () => {
  it.each([
    ['while the characters are chosen', key(true, 13), true],
    ['in Safari, after the composition has ended', key(false, 229), true],
    ['for an Enter of its own', key(false, 13), false],
  ])('%s', (_when, event, expected) => {
    expect(isComposing(event)).toBe(expected)
    expect(isComposing({ nativeEvent: event } as ReactKeyboardEvent)).toBe(expected)
  })
})
