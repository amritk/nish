/**
 * Fuzz self-test target: a target that fails on purpose, one way per input.
 *
 * The first byte picks the way: `p` panics, `e` expects a value of an `Err`,
 * `i` indexes past the end of the input and `d` divides by zero. Anything else
 * returns. The `fuzz` section of tests/suite/runtime.js runs each of
 * corpus/panics/ and requires libFuzzer's crash status of every one but `none`.
 * It is outside tests/fuzz/targets/ so `--smoke` and fuzz.yml never fuzz it.
 */
const refuse = (n: i32): Result<i32, string> => (n >= 0 ? Err("refused") : Ok(n))

export const fuzzOne = (data: u8[]): void => {
  const n: i32 = toI32(data.length)
  if (n === 0) {
    return
  }
  const way: u8 = data[0]
  if (way === 112) {
    panic("selftest: a panic")
  }
  let got: i32 = 0
  if (way === 101) {
    got = refuse(n).expect("selftest: an expect")
  }
  if (way === 105) {
    got = toI32(data[n])
  }
  if (way === 100) {
    got = n / (toI32(way) - 100)
  }
  if (got !== 0) {
    panic("selftest: a failed check returned")
  }
}
