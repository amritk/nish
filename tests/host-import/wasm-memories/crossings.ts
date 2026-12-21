// WP59 S2: what crosses between a page and a two-memory module, each kind
// once. The page reaches memory 1 alone, so every value here is copied
// through the exchange area; tests/run.js drives it under
// NISH_WASM_MEMORIES=2 and checks each answer against the one-memory link.

/** A string the arena holds: built for this call. */
export const greet = (n: i32): string => `hello ${n}`

/** A string the static data holds. */
export const motto = (): string => "the page reads memory 1"

/** Adds one to each element below the `i32` top, in place; the loader copies the elements back. */
export const bump = (xs: Int32Array): void => {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]
    if (x < 2147483647) {
      xs[i] = x + 1
    }
  }
}

/** A fresh array of `n` copies of `v`, or an empty one when `n` is negative. */
export const repeat = (n: i32, v: f64): Float64Array => {
  if (n < 0) {
    return new Float64Array(0)
  }
  const out = new Float64Array(n)
  for (let i = 0; i < out.length; i++) {
    out[i] = v
  }
  return out
}

/** The sum of `n` passes that each fill a fresh 64 KiB array, released when its pass ends. */
export const churn = (n: i32): f64 => {
  let total: f64 = 0
  for (let i = 0; i < n; i++) {
    const a = new Float64Array(8192)
    a.fill(1.5)
    if (a.length > 0) {
      total += a[a.length - 1]
    }
  }
  return total
}
