/**
 * Whether two objects have the same keys with the same values. It doesn't look inside nested objects.
 * @param a - one object
 * @param b - the other
 */
export function shallowEqual<T extends object>(a: T, b: T): boolean {
  if (a === b) return true
  const keys = Object.keys(a) as (keyof T)[]
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && Object.is(a[key], b[key]))
}
