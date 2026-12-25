import { useCopyToClipboard } from 'minerva-ui-lib/hooks/use-copy-to-clipboard'
import { useCounter } from 'minerva-ui-lib/hooks/use-counter'
import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'
import { useDownload } from 'minerva-ui-lib/hooks/use-download'
import { useEventListener } from 'minerva-ui-lib/hooks/use-event-listener'
import { navigate, scrollToTop, useHashRoute } from 'minerva-ui-lib/hooks/use-hash-route'
import { useHistoryState } from 'minerva-ui-lib/hooks/use-history-state'
import { useIntersectionObserver } from 'minerva-ui-lib/hooks/use-intersection-observer'
import { useInterval } from 'minerva-ui-lib/hooks/use-interval'
import { useIsFirstRender } from 'minerva-ui-lib/hooks/use-is-first-render'
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'
import { useLockBodyScroll } from 'minerva-ui-lib/hooks/use-lock-body-scroll'
import { useMeasure } from 'minerva-ui-lib/hooks/use-measure'
import { useNetworkState } from 'minerva-ui-lib/hooks/use-network-state'
import { useNow } from 'minerva-ui-lib/hooks/use-now'
import { useOrientation } from 'minerva-ui-lib/hooks/use-orientation'
import { usePageLeave } from 'minerva-ui-lib/hooks/use-page-leave'
import { usePreferredLanguage } from 'minerva-ui-lib/hooks/use-preferred-language'
import { usePrevious } from 'minerva-ui-lib/hooks/use-previous'
import { useThrottle } from 'minerva-ui-lib/hooks/use-throttle'
import { useTimeout } from 'minerva-ui-lib/hooks/use-timeout'
import { useToggle } from 'minerva-ui-lib/hooks/use-toggle'
import { useVisibilityChange } from 'minerva-ui-lib/hooks/use-visibility-change'
import { useWindowScroll } from 'minerva-ui-lib/hooks/use-window-scroll'
import { useWindowSize } from 'minerva-ui-lib/hooks/use-window-size'
import { expect, expectTypeOf, it } from 'vitest'

it('gets every hook from its own path, with its types', () => {
  const hooks = [
    useCopyToClipboard,
    useCounter,
    useDebounce,
    useDownload,
    useEventListener,
    useHashRoute,
    useHistoryState,
    useIntersectionObserver,
    useInterval,
    useIsFirstRender,
    useKeyPress,
    useLockBodyScroll,
    useMeasure,
    useNetworkState,
    useNow,
    useOrientation,
    usePageLeave,
    usePreferredLanguage,
    usePrevious,
    useThrottle,
    useTimeout,
    useToggle,
    useVisibilityChange,
    useWindowScroll,
    useWindowSize,
  ]
  expect(hooks).toHaveLength(25)
  for (const hook of [...hooks, navigate, scrollToTop]) expect(hook).toBeTypeOf('function')
  expectTypeOf(useToggle).returns.toEqualTypeOf<[boolean, (on?: boolean) => void]>()
  expectTypeOf(useCopyToClipboard).returns.toEqualTypeOf<['idle' | 'copied' | 'failed', (text: string) => Promise<'copied' | 'failed'>]>()
})
