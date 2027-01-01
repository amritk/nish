// `find` over 8-byte elements under `--no-strict-exports`: the template's
// `Result` comes back as an object, and the maybe is loaded from its fields.
const wide = (xs: i64[], limit: i64): i64 => xs.find((x) => x > limit) ?? -1

const unsigned = (xs: u64[], limit: u64): u64 => xs.find((x) => x > limit) ?? 0

const half = (xs: f64[], limit: f64): f64 => xs.find((x) => x > limit) ?? -0.5

export const main = (): i32 => {
  const longs: i64[] = [1, 5000000000]
  const words: u64[] = [2, 6000000000]
  const parts: f64[] = [0.5, 2.25]
  console.log(`${wide(longs, 1)} ${wide(longs, 9000000000)}`)
  console.log(`${unsigned(words, 2)} ${unsigned(words, 9000000000)}`)
  console.log(`${half(parts, 1)} ${half(parts, 9)}`)
  return 0
}
