/** The same counter in module storage: a page reads it through the `store` option of `nish/vite`. */
const COUNT = new Int32Array(1)

/**
 * The counter's value; writes nothing.
 * @returns how often `increment` was called
 */
export const count = (): i32 => COUNT[0]

/** Adds one to the counter, which stops at a billion rather than overflowing. */
export const increment = (): void => {
  const now: i32 = COUNT[0]
  if (now >= 0 && now < 1000000000) {
    COUNT[0] = now + 1
  }
}
