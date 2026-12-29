// `indexOfAny` probed at random: the page calls `search(i)` and main.ts prints it natively.
import { indexOfAny } from "nish/text"

/** What the texts and the sets are drawn from: the bytes a vector compare could get wrong, and UTF-8. */
const pieces = (): string[] => ["a", "b", ",", "\"", "\\", "\n", "\0", "\x7f", "é", "€", "𝄞", "z", "0", " ", "ÿ", "\x01"]

/** `n` pieces, drawn by a Lehmer generator from `seed` out of the `kinds` from `first` on. */
const drawn = (seed: i32, n: i32, first: i32, kinds: i32): string => {
  const from = pieces()
  const parts: string[] = []
  let state: i64 = toI64(seed) + 1
  for (let k: i32 = 0; k < n; k += 1) {
    state = (state * 48271) % 2147483647
    parts.push(from[(first + toI32(state % toI64(kinds))) % from.length])
  }
  return parts.join("")
}

/** Probe `i`: a text of 0 to 79 pieces, a set of 0 to 20, and a `from` from before the start to past the end. */
export const search = (i: i32): i32 => {
  const text = drawn(i, (i * 7) % 80, i % 5, 1 + (i % 11))
  const set = drawn(i + 100000, (i * 5) % 21, (i * 3) % 16, 1 + (i % 4))
  return indexOfAny(text, set, ((i * 13) % (text.length + 6)) - 3)
}
