/*
 * What `resetClientState` clears. One module, shared by the query and the store factory, so that a
 * single call at sign-out reaches both. It holds functions only, never application state (ADR 0009).
 */
const resets = new Set<() => void>()

/**
 * Adds something to clear at sign-out.
 * @param reset - clears it
 */
export function onClientReset(reset: () => void): void {
  resets.add(reset)
}

/** Runs every reset, also when one of them throws, and reports the errors together afterwards. */
export function runClientResets(): void {
  const errors: unknown[] = []
  for (const reset of resets) {
    try {
      reset()
    } catch (error) {
      errors.push(error)
    }
  }
  if (errors.length > 0) throw new AggregateError(errors, 'resetClientState: some client state could not be cleared.')
}
