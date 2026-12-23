// `replaceAll` from `nish/text`: where the hits may fall, and that the memory
// it takes grows with the text and not with the text times its hits. `args`
// has `--no-elision`, so the arena keeps every piece a call cuts and its rise
// over the call counts them all, not the answer alone.
import { replaceAll } from "nish/text"
import { Suite } from "nish/testing"

/**
 * How far the arena rose while the `n` hits of a text of `n` pieces were
 * replaced, or -1 when the answer is wrong or never fits one arena chunk. Two
 * positions in one chunk are as far apart by address as by offset, so two
 * that are not lie in two, and the next try starts in the newer one.
 */
const grown = (n: i32): i64 => {
  const pieces: string[] = []
  for (let i: i32 = 0; i < n; i++) {
    pieces.push("0123456789abcde,")
  }
  const text: string = pieces.join("")
  for (let attempt: i32 = 0; attempt < 4; attempt++) {
    const at: i64 = Arena.mark()
    const used: i64 = Arena.used()
    const out: string = replaceAll(text, ",", ";")
    const rose: i64 = Arena.used() - used
    const moved: i64 = Arena.mark() - at
    if (toI32(out.length) !== 16 * n || out.indexOf(",") >= 0) {
      return -1
    }
    if (rose > 0 && rose === moved) {
      return rose
    }
  }
  return -1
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

  // Twice the hits in twice the text: about twice the memory, where a copy of
  // the rest of the text at each hit would take four times as much.
  const small: i64 = grown(30)
  const large: i64 = grown(60)
  if (!t.ok("twice the hits take under three times the memory", small > 0 && large > 0 && large < 3 * small)) {
    console.log(`      ${small} bytes, then ${large}`)
  }
  return t.done()
}
