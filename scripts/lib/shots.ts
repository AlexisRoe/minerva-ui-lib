/*
 * The pictures of README.md: which story each one shows. `pnpm screenshots` takes them, and
 * `pnpm check:docs-csp` fails if Storybook no longer has one of the stories.
 *
 * `packages/ui/README.md`, which npm shows, has no picture on purpose. A published page never changes,
 * so its address would need a fixed commit that somebody renews by hand, and it would go stale unseen.
 * That page links to the live Storybook instead.
 */

/** One picture in `docs/screenshots/`. */
export interface Shot {
  /** Its file name, without `.png`. */
  readonly file: string
  /** The story's id in Storybook. */
  readonly story: string
  readonly width: number
  /** Ends between two lines of text, so that no word is cut. */
  readonly height: number
}

/** What this check needs from the list of pages that Storybook writes to `index.json`. */
export interface StorybookIndex {
  readonly entries: Readonly<Record<string, { readonly type: string }>>
}

export const shots: readonly Shot[] = [
  { file: 'queue', story: 'patterns-screens-queue--selected', width: 1280, height: 800 },
  { file: 'insights', story: 'patterns-screens-insights--year', width: 1280, height: 800 },
  { file: 'lesson-step', story: 'patterns-screens-lesson-step--compare', width: 1280, height: 832 },
  { file: 'guide-dark', story: 'patterns-screens-guide--dark', width: 1280, height: 788 },
  { file: 'integration', story: 'patterns-screens-integration--wide', width: 1280, height: 800 },
  { file: 'result-phone', story: 'patterns-screens-result--narrow', width: 320, height: 630 },
]

/** One sentence for each picture whose story is not in Storybook, for example after a rename. */
export function missingStories(list: readonly Pick<Shot, 'file' | 'story'>[], { entries }: StorybookIndex): string[] {
  return list
    .filter(({ story }) => entries[story]?.type !== 'story')
    .map(({ file, story }) => `docs/screenshots/${file}.png: Storybook has no story "${story}". Change it in scripts/lib/shots.ts.`)
}
