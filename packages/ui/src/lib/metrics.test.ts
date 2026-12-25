import { describe, expect, it } from 'vitest'
import { inOrder, labelBox, nameBoxes, placer, stepsOf, widthOf } from './metrics.ts'

const landmarks = [
  { name: 'A village', shortName: 'Village', value: 1_000 },
  { name: 'A town', shortName: 'Town', value: 20_000 },
  { name: 'A big city', shortName: 'City', value: 1_000_000 },
]
const order = (value: number, given = landmarks): string[] => inOrder({ value, label: 'You', landmarks: given }).map(({ name }) => name)

describe('the order', () => {
  it.each([
    ['smallest', 5, ['You', 'A village', 'A town', 'A big city']],
    ['between two', 84_000, ['A village', 'A town', 'You', 'A big city']],
    ['equal to a landmark, which comes first', 20_000, ['A village', 'A town', 'You', 'A big city']],
    ['largest', 1e12, ['A village', 'A town', 'A big city', 'You']],
    ['no number, at the end', Number.NaN, ['A village', 'A town', 'A big city', 'You']],
  ])('puts the value in its place: %s', (_name, value, expected) => {
    expect(order(value)).toEqual(expected)
  })

  it('sorts landmarks without changing the list of the app, and keeps duplicates', () => {
    const given = [...landmarks].reverse()
    given.push(landmarks[1] as (typeof landmarks)[number])
    const before = [...given]
    expect(order(84_000, given)).toEqual(['A village', 'A town', 'A town', 'You', 'A big city'])
    expect(given).toEqual(before)
  })

  it('keeps a landmark without a number at the end', () => {
    expect(order(5, [{ name: 'Broken', shortName: 'Broken', value: Number.POSITIVE_INFINITY }, ...landmarks]).at(-1)).toBe('Broken')
  })

  it('works without landmarks', () => {
    expect(order(5, [])).toEqual(['You'])
  })
})

const place = (values: number[], scale: 'linear' | 'log', value: number): number | null =>
  placer(
    values.map((found, index) => ({ name: `Landmark ${index}`, value: found })),
    scale,
  )(value)

describe('a place on a linear scale', () => {
  it.each([
    [[0, 40, 80], 0, 0],
    [[0, 40, 80], 40, 50],
    [[0, 40, 80], 80, 100],
    [[-20, 0, 20], -20, 0],
    [[-20, 0, 20], 0, 50],
    [[-20, 0, 20], 10, 75],
    [[-20, -10], -10, 50],
    [[0], 0, 0],
  ])('%j: %d is at %d%%', (values, value, expected) => {
    expect(place(values, 'linear', value)).toBeCloseTo(expected)
  })
})

describe('a place on a log scale', () => {
  it.each([
    [[1_000, 8e9], 1_000, 30],
    [[1_000, 8e9], 84_000, 49.24],
    [[1_000, 8e9], 8e9, 99.03],
    [[1, 100], 1, 0],
    [[1, 100], 100, 100],
    [[0.01, 100], 0.01, 0],
    [[0.01, 100], 1, 50],
    [[1], 1, 0],
  ])('%j: %d is at %d%%', (values, value, expected) => {
    expect(place(values, 'log', value)).toBeCloseTo(expected)
  })

  it.each([0, -5])('refuses %d, and says what to do', (value) => {
    expect(() => place([1_000, value], 'log', 1_000)).toThrow(
      `"Landmark 1" is ${value}, but a log scale has only values above zero. Use scale="linear", or leave it out.`,
    )
  })
})

describe('the steps of a log scale', () => {
  const steps = (...values: number[]): number[] => stepsOf(values.map((value, index) => ({ name: `Landmark ${index}`, value })))

  it.each([
    [
      [1_000, 8e9],
      [10, 20, 30, 40, 50, 60, 70, 80, 90],
    ],
    [[1, 100], [50]],
    [
      [0.01, 100],
      [25, 50, 75],
    ],
    [[1], []],
    [[], []],
  ])('%j: between two powers of ten there is one step', (values, expected) => {
    expect(steps(...values)).toEqual(expected)
  })

  it('stand where the powers of ten are', () => {
    expect(steps(1_000, 8e9)).toContain(place([1_000, 8e9], 'log', 100_000))
  })

  it('are left out where they would run together', () => {
    expect(steps(1, 1e24)).toHaveLength(23)
    expect(steps(1, 1e25)).toEqual([])
    expect(steps(1e-300, 1e300)).toEqual([])
  })
})

it.each(['linear', 'log'] as const)('has no place for what is not a number, on a %s scale', (scale) => {
  expect(place([10, Number.NaN], scale, Number.NaN)).toBeNull()
  expect(place([10, Number.NEGATIVE_INFINITY], scale, 10)).toBe(100)
  expect(place([], scale, Number.NaN)).toBeNull()
})

describe('names on the scale', () => {
  it('stand in the middle of their mark, and beside it at the edges', () => {
    expect(
      nameBoxes([
        { place: 0, width: 10 },
        { place: 50, width: 10 },
        { place: 98, width: 10 },
      ]),
    ).toEqual([
      { line: 1, start: 0, width: 10, align: 'start', led: true },
      { line: 1, start: 45, width: 10, align: 'center', led: true },
      { line: 1, start: 88, width: 10, align: 'end', led: true },
    ])
  })

  it('move to the second line, and are left out where that is full too', () => {
    const boxes = nameBoxes([10, 50, 51, 52, 90].map((at) => ({ place: at, width: 12 })))
    expect(boxes.map((box) => box?.line)).toEqual([1, 1, 2, undefined, 1])
    // Its line would cross the name above.
    expect(boxes[2]?.led).toBe(false)
  })

  it('keep the first and the last name before those between', () => {
    expect(nameBoxes([80, 90, 95, 100].map((at) => ({ place: at, width: 30 }))).map((box) => box?.line)).toEqual([1, undefined, undefined, 2])
  })

  it('never cover each other, wherever they stand', () => {
    // A fixed row of numbers that look random.
    let seed = 7
    const next = (): number => {
      seed = (seed * 16_807) % 2_147_483_647
      return seed / 2_147_483_647
    }
    for (let round = 0; round < 500; round++) {
      const names = Array.from({ length: 8 }, () => ({ place: next() * 100, width: 2 + next() * 90 })).sort((a, b) => a.place - b.place)
      const boxes = nameBoxes(names).filter((box) => box !== undefined)
      for (const box of boxes) {
        expect(box.start).toBeGreaterThanOrEqual(0)
        expect(box.start + box.width).toBeLessThanOrEqual(100.001)
      }
      for (const line of [1, 2]) {
        const row = boxes.filter((box) => box.line === line).sort((a, b) => a.start - b.start)
        row.forEach((box, index) => {
          const before = row[index - 1]
          if (before) expect(box.start).toBeGreaterThanOrEqual(before.start + before.width - 0.001)
        })
      }
    }
  })
})

describe('the label of the value', () => {
  it.each([
    [50, 20, { start: 0, width: 100, align: 'center' }],
    [20, 20, { start: 0, width: 40, align: 'center' }],
    [5, 20, { start: 5, width: 95, align: 'start' }],
    [97, 20, { start: 0, width: 97, align: 'end' }],
    [40, 90, { start: 0, width: 100, align: 'stretch' }],
  ])('at %d%%, %d%% wide, touches its line and stays inside', (at, width, expected) => {
    expect(labelBox(at, width)).toEqual(expected)
  })
})

it('expects more room for wide letters', () => {
  expect(widthOf('WWW')).toBeGreaterThan(widthOf('iii'))
  expect(widthOf('世界')).toBeGreaterThanOrEqual(2)
  expect(widthOf('')).toBe(0)
})
