// Counting words with a `Map`: `getOrInsert` from `nish/map` finds or adds
// a key in one probe of the table, where `get` then `set` asks twice.
import { getOrInsert } from "nish/map"

const text: string = "the quick brown fox jumps over the lazy dog and the quick cat"

// Splits on single spaces with `indexOf` and `substring`.
const words = (s: string): string[] => {
  const out: string[] = []
  let start: i32 = 0
  while (start <= toI32(s.length)) {
    let end = s.indexOf(" ", start)
    if (end < 0) {
      end = toI32(s.length)
    }
    out.push(s.substring(start, end))
    start = end + 1
  }
  return out
}

export const main = (): void => {
  const counts = new Map<string, u32>()
  const order: string[] = []
  const all = words(text)
  for (const word of all) {
    if (!counts.has(word)) {
      order.push(word)
    }
    // A count stays below the number of words, so it never wraps.
    counts.set(word, getOrInsert(counts, word, 0) + 1)
  }
  console.log(`${order.length} distinct words in ${all.length}`)
  for (const word of order) {
    const n = counts.get(word) ?? 0
    if (n > 1) {
      console.log(`${word}: ${n}`)
    }
  }
}
