// `nish/regex` probed at random: every match starts with the runtime's scan. See search.ts.
import { regexCompile } from "nish/regex"

/** Patterns whose first bytes the scan looks for: one byte, a class, a literal, a choice, any byte. */
const patterns = (): string[] => ["x", "[0-9]+", "needle", "ab|cd|ef", "[^a-z]", "é+", "\\d{2}-\\d{2}", "q.z", "\\bfoo\\b"]

const words = (): string[] => ["a", "x", "12", "-34", "needle", "need", "ab", "ef", "é", "€", "qaz", " foo ", "food", " ", "c", "dcd"]

/** Probe `i`: where pattern `i % 9` first matches a text of 0 to 47 words, times 1000, and where that match ends. */
export const scan = (i: i32): i32 => {
  const all = patterns()
  const from = words()
  const parts: string[] = []
  let state: i64 = toI64(i) + 1
  const kinds = 1 + (i % 16)
  for (let k: i32 = 0; k < i % 48; k += 1) {
    state = (state * 48271) % 2147483647
    parts.push(from[(i + toI32(state % toI64(kinds))) % from.length])
  }
  const compiled = regexCompile(all[i % all.length], "")
  if (!compiled.ok) {
    return -2
  }
  const found = compiled.value.find(parts.join(""), 0)
  return found === null ? -1 : found.start() * 1000 + found.end()
}
