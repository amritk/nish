/** The spike's client half: a counter in module storage, compiled to wasm by `nish/vite`. */
const COUNT = new Int32Array(1)

/**
 * The counter's value; writes nothing.
 * @returns how often `increment` was called
 */
export const count = (): i32 => COUNT[0]

/** Adds one to the counter, which stops at a million rather than overflowing. */
export const increment = (): void => {
  const now: i32 = COUNT[0]
  if (now >= 0 && now < 1000000) {
    COUNT[0] = now + 1
  }
}
