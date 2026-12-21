// `awaitAll` of two calls that can wait and never do, under an instruction
// count: `n` rounds, each joining both calls and summing their answers.
// Neither member's first resume ends in a wait, so neither takes a region of
// its own (ASYNC-16, docs/security/async.md): each pays the block bumped for
// it in the caller's arena and no runtime call. With the region taken at the
// start of every member, as before WP49 S7, each call made four out-of-line
// region calls (new, enter, leave, adopt), so this count rises when that
// lazy region is reverted. It prints the sum of the answers, which wraps
// as the `u32` it is.
import { awaitAll, sleep } from "nish:async"

/** `x * 2 + 1`, after a sleep of `ms` milliseconds when `ms` is above 0. */
const twice = async (x: u32, ms: i32): Promise<u32> => {
  if (ms > 0) {
    await sleep(ms)
  }
  return x * 2 + 1
}

/** `x + 3`, after a sleep of `ms` milliseconds when `ms` is above 0. */
const plus = async (x: u32, ms: i32): Promise<u32> => {
  if (ms > 0) {
    await sleep(ms)
  }
  return x + 3
}

export const main = async (): Promise<i32> => {
  const n: i32 = 1000000 // bench:n
  let sum: u32 = 0
  for (let k: i32 = 0; k < n; k++) {
    const ms: i32 = k < 0 ? 1 : 0
    const [a, b] = await awaitAll(twice(toU32(k), ms), plus(toU32(k), ms))
    sum = sum + a + b
  }
  console.log(sum)
  return 0
}
