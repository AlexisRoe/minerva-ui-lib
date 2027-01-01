/*
 * Two lists of pictures, and which story each one shows.
 *
 * `shots` are the pictures of README.md. `pnpm screenshots` takes them, and `pnpm check:docs-csp` fails
 * if Storybook no longer has one of the stories.
 *
 * `screens` are compared with `tests/pictures/` by `pnpm check:pictures` (ADR 0061). Their pictures
 * come from CI only, because fonts look different on each system.
 *
 * `packages/ui/README.md`, which npm shows, has no picture on purpose. A published page never changes,
 * so its address would need a fixed commit that somebody renews by hand, and it would go stale unseen.
 * That page links to the live Storybook instead.
 */

/** One picture of a story. */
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
  { file: 'queue', story: 'views-inspect-queue--selected', width: 1280, height: 800 },
  { file: 'insights', story: 'views-understand-insights--year', width: 1280, height: 800 },
  { file: 'lesson-step', story: 'views-educate-lesson-step--compare', width: 1280, height: 832 },
  { file: 'guide-dark', story: 'views-educate-guide--dark', width: 1280, height: 788 },
  { file: 'integration', story: 'views-settings-integration--wide', width: 1280, height: 800 },
  { file: 'result-phone', story: 'views-understand-result--narrow', width: 320, height: 630 },
]

/**
 * At most ten, chosen so that type, lines, state colours, forms, tables, charts, the dark mode and a
 * phone are each in one of them. More would be renewed without a look (ADR 0038).
 */
export const screens: readonly Shot[] = [
  { file: 'queue', story: 'views-inspect-queue--selected', width: 1280, height: 800 },
  { file: 'queue-dark', story: 'views-inspect-queue--dark', width: 1280, height: 800 },
  { file: 'queue-phone', story: 'views-inspect-queue--narrow', width: 320, height: 1200 },
  { file: 'insights', story: 'views-understand-insights--year', width: 1280, height: 1200 },
  { file: 'integration', story: 'views-settings-integration--wide', width: 1280, height: 1200 },
  { file: 'lesson-step', story: 'views-educate-lesson-step--compare', width: 1280, height: 1000 },
  { file: 'settings', story: 'views-settings-company-settings--unsaved', width: 1280, height: 1200 },
  { file: 'guide-dark', story: 'views-educate-guide--dark', width: 1280, height: 1200 },
  { file: 'result-phone', story: 'views-understand-result--narrow', width: 320, height: 1200 },
  { file: 'states', story: 'patterns-states--light', width: 1280, height: 928 },
]

/** One sentence for each picture whose story is not in Storybook, for example after a rename. */
export function missingStories(list: readonly Pick<Shot, 'file' | 'story'>[], { entries }: StorybookIndex, folder = 'docs/screenshots'): string[] {
  return list
    .filter(({ story }) => entries[story]?.type !== 'story')
    .map(({ file, story }) => `${folder}/${file}.png: Storybook has no story "${story}". Change it in scripts/lib/shots.ts.`)
}
