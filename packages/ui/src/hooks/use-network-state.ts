/* Adapted from useNetworkState in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useSyncExternalStore } from 'react'
import { shallowEqual } from '../lib/shallow-equal.ts'

/** What the browser says about the connection. Only Chrome and Edge fill in more than `online`. */
export interface NetworkState {
  /** `false` means there is no network. `true` doesn't promise that a server can be reached. */
  online: boolean
  /** Megabits per second, roughly. `null` if the browser doesn't say. */
  downlink: number | null
  /** The most the connection could do, in megabits per second. `null` if the browser doesn't say. */
  downlinkMax: number | null
  /** How fast it feels, such as `4g` or `slow-2g`. `null` if the browser doesn't say. */
  effectiveType: string | null
  /** Milliseconds until an answer comes back, roughly. `null` if the browser doesn't say. */
  rtt: number | null
  /** Whether the person asked to save data. `null` if the browser doesn't say. */
  saveData: boolean | null
  /** The kind of connection, such as `wifi`. `null` if the browser doesn't say. */
  type: string | null
}

/** Not in TypeScript's types, because it is no standard yet. */
type Connection = EventTarget & Partial<Omit<NetworkState, 'online'>>

const connection = (): Connection | undefined => (navigator as Navigator & { connection?: Connection }).connection

function subscribe(changed: () => void): () => void {
  const current = connection()
  window.addEventListener('online', changed)
  window.addEventListener('offline', changed)
  current?.addEventListener('change', changed)
  return () => {
    window.removeEventListener('online', changed)
    window.removeEventListener('offline', changed)
    current?.removeEventListener('change', changed)
  }
}

/* There is one network for the whole page, so the last answer is kept once, outside React. */
let last: NetworkState | undefined

/** The same object until something changes, as React asks for. */
function read(): NetworkState {
  const { downlink = null, downlinkMax = null, effectiveType = null, rtt = null, saveData = null, type = null } = connection() ?? {}
  const now: NetworkState = { online: navigator.onLine, downlink, downlinkMax, effectiveType, rtt, saveData, type }
  if (!last || !shallowEqual(last, now)) last = now
  return last
}

/**
 * Follows whether the device is online, to say why something doesn't load.
 * @returns what the browser knows about the connection.
 */
export function useNetworkState(): NetworkState {
  return useSyncExternalStore(subscribe, read)
}
