// `replaceAll` from `nish/text`: where the hits may fall, and that its cost
// grows with the text and not with the text times its hits. A build releases
// the pieces a call cuts before it returns, so the cost is compared by time:
// one text against the same bytes and hits as many short texts.
import { replaceAll } from "nish/text"
import { Suite } from "nish/testing"
import { monotonicNanos } from "nish:process"

/** A text of `n` pieces of 16 bytes, each ending in a hit. */
const pieces = (n: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < n; i++) {
    parts.push("0123456789abcde,")
  }
  return parts.join("")
}

/** Nanoseconds to replace the `n` hits of `text`, `times` times, or -1 when an answer is wrong. */
const cost = (text: string, n: i32, times: i32): i64 => {
  let bytes: i32 = 0
  let last: string = ""
  const from: i64 = monotonicNanos()
  for (let i: i32 = 0; i < times; i++) {
    last = replaceAll(text, ",", ";")
    bytes += toI32(last.length)
  }
  const took: i64 = monotonicNanos() - from
  return bytes === 16 * n * times && last.indexOf(",") < 0 ? took : -1
}

export const main = (): i32 => {
  const t = new Suite("replaceAll")
  t.eqStr("hits inside the text", replaceAll("a-b-c", "-", "+"), "a+b+c")
  t.eqStr("adjacent hits", replaceAll("a--b", "-", "+"), "a++b")
  t.eqStr("nothing but hits", replaceAll("---", "-", "ab"), "ababab")
  t.eqStr("a hit at each end", replaceAll("-a-", "-", "+"), "+a+")
  t.eqStr("the whole text is one hit", replaceAll("abc", "abc", "x"), "x")
  t.eqStr("no hit", replaceAll("abc", "-", "+"), "abc")
  t.eqStr("a needle longer than the text", replaceAll("ab", "abc", "x"), "ab")
  t.eqStr("an empty text", replaceAll("", "a", "x"), "")
  t.eqStr("an empty needle", replaceAll("abc", "", "x"), "abc")
  t.eqStr("a needle that overlaps itself", replaceAll("aaaaa", "aa", "b"), "bba")
  t.eqStr("a needle that overlaps itself inside", replaceAll("xabababa", "aba", "-"), "x-b-")
  t.eqStr("an empty replacement", replaceAll("a--b-", "-", ""), "ab")
  t.eqStr("an empty replacement of the whole text", replaceAll("--", "-", ""), "")
  t.eqStr("a replacement that holds the needle", replaceAll("a.b", ".", ".."), "a..b")
  t.eqStr("needles longer than a byte", replaceAll("é::ü::", "::", "€"), "é€ü€")

  // 8,192 hits in one text, and in 128 texts of 64. Both are timed in turn and
  // the quickest of each is compared, so a busy machine slows both: the one text
  // may take eight times as long, where copying the rest of it at each hit takes
  // far more.
  const long: string = pieces(8192)
  const short: string = pieces(64)
  let one: i64 = -1
  let many: i64 = -1
  let right: boolean = true
  for (let round: i32 = 0; round < 7; round++) {
    const a: i64 = cost(long, 8192, 1)
    const b: i64 = cost(short, 64, 128)
    right = right && a >= 0 && b >= 0
    one = one < 0 || a < one ? a : one
    many = many < 0 || b < many ? b : many
  }
  t.ok("a text with many hits and texts with few are both answered", right)
  if (!t.ok("many hits in one text cost under eight times the same hits in short ones", right && one < 8 * many)) {
    console.log(`      ${one} ns, then ${many} ns`)
  }
  return t.done()
}
