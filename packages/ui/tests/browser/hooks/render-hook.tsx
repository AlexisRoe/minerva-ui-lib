import { act, type ReactElement, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { onTestFinished } from 'vitest'

declare global {
  // Tells React that the tests wrap updates in act().
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

/** Renders into the page. `show` replaces what is there, and `null` takes it away. */
export function mount(first: ReactNode): { show: (node: ReactNode) => void } {
  const container = document.createElement('div')
  document.body.append(container)
  // act() throws the error of a render, so the test sees it. React needn't report it as well.
  const root = createRoot(container, { onUncaughtError: () => undefined })
  const show = (node: ReactNode): void => act(() => root.render(node))
  onTestFinished(() => {
    act(() => root.unmount())
    container.remove()
  })
  show(first)
  return { show }
}

/** Runs something in which React works as in an app: at once, and in its own time. */
export async function withoutAct(run: () => Promise<void>): Promise<void> {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  try {
    await run()
  } finally {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
  }
}

function Run<Props>({ hook, props }: { hook: (props: Props) => void; props: Props }): null {
  hook(props)
  return null
}

/**
 * Runs a hook in a component of its own, as `renderHook` of Testing Library does.
 * @param hook - calls the hook
 * @param initialProps - what `hook` gets at first. `rerender` hands it something else
 */
export function renderHook<Result, Props = undefined>(
  hook: (props: Props) => Result,
  initialProps?: NoInfer<Props>,
): { result: { readonly current: Result }; results: readonly Result[]; rerender: (props?: NoInfer<Props>) => void; unmount: () => void } {
  const results: Result[] = []
  const element = (props: Props): ReactElement => <Run hook={(given: Props) => void results.push(hook(given))} props={props} />
  let last = initialProps as Props
  const { show } = mount(element(last))
  return {
    result: {
      get current() {
        return results.at(-1) as Result
      },
    },
    results,
    rerender: (props = last) => {
      last = props
      show(element(props))
    },
    unmount: () => show(null),
  }
}
