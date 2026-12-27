// `s.includes(sub)`: `nish_str_index_of` and one comparison, no allocation.
// A string holds the empty one, and a character past ASCII is matched whole.
const holds = (s: string, sub: string): boolean => s.includes(sub)

export const main = (): void => {
  const s = "héllo"
  const before = Arena.used()
  const found = holds(s, "llo")
  const missing = holds(s, "lol")
  console.log(`${Arena.used() - before}`)
  console.log(`${found} ${missing}`)
  console.log(`${holds(s, "h")} ${holds(s, "é")} ${holds(s, "héllo!")}`)
  console.log(`${holds(s, "")} ${holds("", "")} ${holds("", "a")}`)
  console.log(`${holds("a\u0000b", "\u0000")} ${holds("ab", "\u0000")}`)
}
