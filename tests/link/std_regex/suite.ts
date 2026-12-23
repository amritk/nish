// `std/regex` checked with `std/testing`. The table rows were generated from
// JavaScript's own `RegExp` with the `u` flag, offsets converted to UTF-8
// bytes, so each row is what a JavaScript engine answers for the same pattern
// and input: `"start-end|group1|…"`, `-` for a group that took no part, `none`
// for no match, and the error text for a pattern this engine refuses. Each row
// also checks that `test` and `findAll` agree with `exec`, because the three
// take different paths through the DFA, the reverse DFA and the VM. The
// pathological patterns at the end are the ones a backtracking engine takes
// exponential time on; here they finish in time linear in the input.
import { Suite } from "../../../std/testing";
import { Regex, RegexMatch, regexCompile, regexEscape } from "../../../std/regex";

const describe = (m: RegexMatch): string => {
  const parts: string[] = [`${m.start()}-${m.end()}`]
  let k: i32 = 1
  while (k < m.groupCount()) {
    parts.push(m.matched(k) ? m.group(k) : "-")
    k += 1
  }
  return parts.join("|")
}

const row = (t: Suite, pattern: string, flags: string, text: string, expected: string): void => {
  const name = `/${pattern}/${flags}`
  const c = regexCompile(pattern, flags)
  if (c.isErr()) {
    t.eqStr(name, c.error, expected)
    return
  }
  const re: Regex = c.value
  const m: RegexMatch = new RegexMatch()
  const found: boolean = re.exec(text, toI32(0), m)
  const actual: string = found ? describe(m) : "none"
  if (!t.eqStr(name, actual, expected)) {
    return
  }
  if (re.test(text) !== found) {
    t.fail(name, "test disagrees with exec")
    return
  }
  const all: string[] = re.findAll(text)
  if (found && (all.length === 0 || all[0] !== m.text())) {
    t.fail(name, "findAll disagrees with exec")
  }
}

/** A pattern the engine refuses, named for its shape rather than its text. */
const refuses = (t: Suite, name: string, pattern: string, expected: string): void => {
  const c = regexCompile(pattern, "")
  if (c.isErr()) {
    t.eqStr(name, c.error, expected)
  } else {
    t.fail(name, "compiled")
  }
}

/** `unit`, `n` times over. */
const rep = (unit: string, n: i32): string => {
  const parts: string[] = []
  let i: i32 = 0
  while (i < n) {
    parts.push(unit)
    i += 1
  }
  return parts.join("")
}

/** `n` a's and b's from a fixed coin, the one the rows' JavaScript generator flips. */
const coin = (n: i32): string => {
  const parts: string[] = []
  let seed: i32 = 1
  let i: i32 = 0
  while (i < n) {
    seed = (seed * 25173 + 13849) % 65536
    parts.push(((seed >> 15) & 1) === 1 ? "b" : "a")
    i += 1
  }
  return parts.join("")
}

const compile = (pattern: string, flags: string): Regex => {
  const c = regexCompile(pattern, flags)
  if (c.isErr()) {
    panic(c.error)
  }
  return c.value
}

export const runSuite = (): i32 => {
  const t = new Suite("regex")

  row(t, "abc", "", "xxabcxx", "2-5")
  row(t, "abc", "", "ab", "none")
  row(t, "foo\\d", "", "foo foo1", "4-8")
  row(t, "needle", "", "haystack", "none")
  row(t, "[xy]z", "", "aaaayz", "4-6")
  row(t, "(?:q|r)s+", "", "..rss", "2-5")
  row(t, "cat|dog", "", "hotdog", "3-6")
  row(t, "a|ab", "", "ab", "0-1")
  row(t, "(a|ab)(c|bcd)", "", "abcd", "0-4|a|bcd")
  row(t, "|a", "", "a", "0-0")
  row(t, "a+", "", "baaa", "1-4")
  row(t, "a+?", "", "aaa", "0-1")
  row(t, "a*?b", "", "aaab", "0-4")
  row(t, "<.+>", "", "<a><b>", "0-6")
  row(t, "<.+?>", "", "<a><b>", "0-3")
  row(t, "a??b", "", "ab", "0-2")
  row(t, "(a+)(a*)", "", "aaaa", "0-4|aaaa|")
  row(t, "(a+?)(a*)", "", "aaaa", "0-4|a|aaa")
  row(t, "a{2,3}", "", "aaaa", "0-3")
  row(t, "a{2}", "", "aaaa", "0-2")
  row(t, "a{2,}", "", "aaaaa", "0-5")
  row(t, "ba{0}c", "", "bc", "0-2")
  row(t, "x{1,2}?", "", "xxx", "0-1")
  row(t, "(ab){2}", "", "abababx", "0-4|ab")
  row(t, "(?:a|b){3,}?c", "", "ababc", "0-5")
  row(t, "(a)(b)?", "", "a", "0-1|a|-")
  row(t, "(?<y>\\d+)-(?<m>\\d+)", "", "on 2026-10", "3-10|2026|10")
  row(t, "(?:ab)+", "", "ababx", "0-4")
  row(t, "(a|b)*", "", "abab", "0-4|b")
  row(t, "(a)|b", "", "b", "0-1|-")
  row(t, "((a)|b)+", "", "ab", "0-2|b|-")
  row(t, "(a*)*", "", "b", "0-0|-")
  row(t, "(a*)+", "", "b", "0-0|")
  row(t, "(z)((a+)?(b+)?(c))*", "", "zaacbbbcac", "0-10|z|ac|a|-|c")
  row(t, "(.*?)x(\\d*)", "", "abx12y", "0-5|ab|12")
  row(t, "^abc", "", "xabc", "none")
  row(t, "^abc$", "", "abc", "0-3")
  row(t, "^b", "m", "a\nb", "2-3")
  row(t, "^b", "", "a\nb", "none")
  row(t, "a$", "m", "a\nb", "0-1")
  row(t, "a$", "", "a\nb", "none")
  row(t, "$", "", "ab", "2-2")
  row(t, "^$", "m", "a\n\nb", "2-2")
  row(t, "x$", "m", "x\r\n", "0-1")
  row(t, "^y", "m", "x y", "4-5")
  row(t, "a.c", "", "a\nc", "none")
  row(t, "a.c", "s", "a\nc", "0-3")
  row(t, "a.c", "", "a\rc", "none")
  row(t, ".+", "", "ab\ncd", "0-2")
  row(t, "[a-c]+", "", "xxabcabd", "2-7")
  row(t, "[^a-c]+", "", "abcxyz", "3-6")
  row(t, "[\\d.]+", "", "v1.25x", "1-5")
  row(t, "[-a]+", "", "x-a-", "1-4")
  row(t, "[a-]+", "", "x-a-", "1-4")
  row(t, "[\\w-]+", "", "  my-name ", "2-9")
  row(t, "[]", "", "a", "none")
  row(t, "[^]", "", "\n", "0-1")
  row(t, "[\\]\\\\]+", "", "a]\\b", "1-3")
  row(t, "[\\b]", "", "a\bb", "1-2")
  row(t, "\\D+", "", "12ab34", "2-4")
  row(t, "\\W+", "", "ab, cd", "2-4")
  row(t, "\\S+", "", "  xy ", "2-4")
  row(t, "[^\\d\\s]+", "", "1 2ab 3", "3-5")
  row(t, "[\\s\\S]+", "", "a\nb", "0-3")
  row(t, "\\bfoo\\b", "", "afoo foo", "5-8")
  row(t, "\\Bo", "", "foo", "1-2")
  row(t, "\\b", "", "  ", "none")
  row(t, "\\B", "", "ab", "1-1")
  row(t, "HELLO", "i", "say hello", "4-9")
  row(t, "[a-z]+", "i", "123ABC", "3-6")
  row(t, "[^a-z]", "i", "Az1", "2-3")
  row(t, "[A-Z]x", "i", "ax", "0-2")
  row(t, "k", "i", "K", "0-1")
  row(t, "\\x41\\u0042\\u{43}", "", "_ABC", "1-4")
  row(t, "\\t", "", "a\tb", "1-2")
  row(t, "\\cJ", "", "a\nb", "1-2")
  row(t, "a\\.b", "", "axb a.b", "4-7")
  row(t, "\\/\\*\\+\\?\\(\\)\\{\\}\\|\\^\\$", "", "/*+?(){}|^$", "0-11")
  row(t, "\\ud83d\\ude00", "", "x😀", "1-5")
  row(t, "\\0", "", "a\u0000", "1-2")
  row(t, "\\f\\v", "", "\f\u000b", "0-2")
  row(t, "\\s+", "", "a \t 　﻿b", "1-11")
  row(t, "é+", "", "caféé!", "3-7")
  row(t, ".", "", "€", "0-3")
  row(t, "[à-ÿ]+", "", "naïve", "2-4")
  row(t, "\\u{1F600}", "", "x😀", "1-5")
  row(t, "^.$", "", "😀", "0-4")
  row(t, "[^a]", "", "😀", "0-4")
  row(t, "\\s", "", "a　b", "1-4")
  row(t, "[😀-😂]", "", "x😁", "1-5")
  row(t, "a.b", "", "a€b", "0-5")
  row(t, "[^€]+", "", "€€xy€", "6-8")
  row(t, "\\w+", "", "日本go", "6-8")
  row(t, "\\bgo\\b", "", "日本go", "6-8")
  row(t, "", "", "abc", "0-0")
  row(t, "x*", "", "abc", "0-0")
  row(t, "(|a)+", "", "a", "0-1|a")
  row(t, "(|a){1,2}", "", "a", "0-1|a")
  row(t, "(|a){0,2}", "", "a", "0-1|a")
  row(t, "(a|)*", "", "aab", "0-2|a")
  row(t, "(|a)*?b", "", "aab", "0-3|a")
  row(t, "(?:(a)|b?)+", "", "ab", "0-2|-")
  row(t, "(a?b?)*", "", "abba", "0-4|a")
  row(t, "(\\b|a)+", "", "a", "0-1|a")
  row(t, "((a*)*)+", "", "aa", "0-2|aa|aa")
  row(t, "(a|b|)+c", "", "abc", "0-3|b")
  row(t, "(a?)*?b", "", "ab", "0-2|a")

  row(t, "(a", "", "", "regex: missing ) at byte 0")
  row(t, "a)", "", "", "regex: unmatched ) at byte 1")
  row(t, "*a", "", "", "regex: nothing to repeat at byte 0")
  row(t, "a**", "", "", "regex: nothing to repeat at byte 2")
  row(t, "a{1}{2}", "", "", "regex: nothing to repeat at byte 4")
  row(t, "(?=a)", "", "", "regex: lookahead is not supported at byte 0")
  row(t, "(?!a)", "", "", "regex: lookahead is not supported at byte 0")
  row(t, "(?<=a)b", "", "", "regex: lookbehind is not supported at byte 0")
  row(t, "(?<!a)b", "", "", "regex: lookbehind is not supported at byte 0")
  row(t, "(a)\\1", "", "", "regex: backreferences are not supported at byte 3")
  row(t, "(?<n>a)\\k<n>", "", "", "regex: backreferences are not supported at byte 7")
  row(t, "[b-a]", "", "", "regex: class range out of order at byte 1")
  row(t, "a{3,2}", "", "", "regex: numbers out of order in {} quantifier at byte 1")
  row(t, "a{1001}", "", "", "regex: a repeat count is over 1000 at byte 1")
  row(t, "\\q", "", "", "regex: invalid escape at byte 0")
  row(t, "(?<n>a)(?<n>b)", "", "", "regex: duplicate group name at byte 10")
  row(t, "[\\d-z]", "", "", "regex: invalid class range at byte 1")
  row(t, "a{", "", "", "regex: lone quantifier bracket at byte 1")
  row(t, "}", "", "", "regex: lone quantifier bracket at byte 0")
  row(t, "]", "", "", "regex: lone ] at byte 0")
  row(t, "^*", "", "", "regex: nothing to repeat at byte 0")
  row(t, "\\b+", "", "", "regex: nothing to repeat at byte 0")
  row(t, "[a", "", "", "regex: missing ] at byte 0")
  row(t, "\\", "", "", "regex: \\ at end of pattern at byte 0")
  row(t, "(?x)", "", "", "regex: unsupported group syntax at byte 0")
  row(t, "(?<1a>x)", "", "", "regex: invalid group name at byte 3")
  row(t, "\\x4", "", "", "regex: invalid \\x escape at byte 0")
  row(t, "\\u{110000}", "", "", "regex: invalid \\u escape at byte 0")
  row(t, "\\01", "", "", "regex: octal escapes are not supported at byte 0")
  row(t, "a", "g", "", "regex: invalid flags \"g\"")
  row(t, "a", "ii", "", "regex: invalid flags \"ii\"")
  row(t, "a", "uu", "", "regex: invalid flags \"uu\"")

  // --- the API around a match ----------------------------------------------
  const words = compile("\\w+", "")
  t.eqLines("findAll", words.findAll("one, two  three"), ["one", "two", "three"])
  t.eqI32("count", words.count("one, two  three"), toI32(3))
  t.eqLines("findAll: empty matches step past a character", compile("a*", "").findAll("baa"), ["", "aa", ""])
  t.eqI32("count: empty matches", compile("", "").count("abc"), toI32(4))
  t.eqLines("findAll: empty matches step a whole UTF-8 character", compile("", "").findAll("é"), ["", ""])

  const date = compile("(?<y>\\d{4})-(?<m>\\d\\d)-(?<d>\\d\\d)", "")
  t.eqI32("groupCount", date.groupCount(), toI32(4))
  t.eqI32("groupIndex", date.groupIndex("m"), toI32(2))
  t.eqI32("groupIndex: no such name", date.groupIndex("x"), toI32(-1))
  const dm = date.find("due 2024-03-09.", toI32(0))
  if (dm === null) {
    t.fail("find", "no match")
  } else {
    t.eqStr("named", dm.named("d"), "09")
    t.eqStr("named: no such name", dm.named("x"), "")
    t.eqI32("groupStart", dm.groupStart(toI32(1)), toI32(4))
    t.eqI32("groupEnd", dm.groupEnd(toI32(3)), toI32(14))
  }
  t.ok("find: no match is null", date.find("no dates", toI32(0)) === null)
  const from = new RegexMatch()
  t.ok("exec from an offset", words.exec("ab cd", toI32(2), from))
  t.eqStr("exec from an offset: text", from.text(), "cd")
  t.ok("exec past the last match", !words.exec("ab cd", toI32(5), from))
  t.eqStr("exec past the last match leaves the match alone", from.text(), "cd")
  // From inside a character, where only an assertion reads the bytes behind.
  t.ok("exec from inside a word character", compile("[^x](?:\\b|..)(z)?", "iu").exec("\u017fab", toI32(1), from))
  t.eqI32("exec from inside a word character: end", from.end(), toI32(4))
  t.ok("exec from inside a line separator", compile("[^x]{1,2}(?:^(a))?", "m").exec("\u2028a", toI32(1), from))
  t.eqI32("exec from inside a line separator: group", from.groupStart(toI32(1)), toI32(3))

  // --- replace ---------------------------------------------------------------
  t.eqStr("replace: the first match", words.replace("a b c", "<$&>"), "<a> b c")
  t.eqStr("replaceAll", words.replaceAll("a b c", "<$&>"), "<a> <b> <c>")
  t.eqStr("replaceAll: numbered groups", compile("(\\w+)@(\\w+)", "").replaceAll("x@y a@b", "$2@$1"), "y@x b@a")
  t.eqStr("replaceAll: named groups", date.replaceAll("2024-03-09", "$<d>/$<m>/$<y>"), "09/03/2024")
  t.eqStr("replace: $$ and the text around", compile("b", "").replace("abc", "[$`|$$|$']"), "a[a|$|c]c")
  t.eqStr("replace: an unknown name is empty", date.replace("2024-03-09", "$<x>!"), "!")
  t.eqStr("replace: a group that took no part is empty", compile("(a)|b", "").replaceAll("ab", "[$1]"), "[a][]")
  t.eqStr("replace: a $ that names nothing stays", compile("x", "").replace("x", "$9$z$"), "$9$z$")
  t.eqStr("replaceAll: empty matches", compile("", "").replaceAll("ab", "-"), "-a-b-")
  t.eqStr("replaceAll: no match leaves the text", words.replaceAll("  ", "x"), "  ")

  // --- split -----------------------------------------------------------------
  t.eqLines("split", compile(",\\s*", "").split("a, b,c"), ["a", "b", "c"])
  t.eqLines("split: groups follow their piece", compile("(-)|(\\+)", "").split("a-b+c"), ["a", "-", "", "b", "", "+", "c"])
  t.eqLines("split: an empty pattern splits characters", compile("", "").split("héj"), ["h", "é", "j"])
  t.eqLines("split: the empty string, no match", compile("x", "").split(""), [""])
  const none: string[] = []
  t.eqLines("split: the empty string, a match", compile("x*", "").split(""), none)
  t.eqLines("split: separators at both ends", compile(",", "").split(",a,"), ["", "a", ""])

  // --- regexEscape -----------------------------------------------------------
  const special = "a.b*c(d)[e]{f}|g^h$i\\j?k+l/m"
  t.eqStr("regexEscape", regexEscape("1+1=2?"), "1\\+1=2\\?")
  t.eqStr("regexEscape: nothing to escape", regexEscape("plain"), "plain")
  const escaped = compile(regexEscape(special), "")
  t.eqStr("regexEscape: matches its text exactly", escaped.findAll(`x${special}y`).join(""), special)
  t.eqStr("regexEscape: one syntax character", regexEscape("."), "\\.")
  t.eqStr("regexEscape: a syntax character first", regexEscape("*x"), "\\*x")
  t.eqStr("regexEscape: a syntax character last", regexEscape("x$"), "x\\$")
  row(t, regexEscape("$5"), "", "costs $5", "6-8")

  // --- iterations that can match empty, nested -------------------------------
  // A thread that comes round an outer loop into a fresh inner iteration is
  // kept apart from one already inside it, so these end and capture where
  // JavaScript's do.
  row(t, "(a*?)+?$", "", "aa", "0-2|a")
  row(t, "(?:a*?)*", "", "aa", "0-2")
  row(t, "(?:\\w*?\\s?)+", "", "ab cd", "0-5")
  row(t, "((?:(a*?))*)*", "", "aa", "0-2|aa|a")

  // --- a quantified assertion in a group -------------------------------------
  row(t, "(?:^)?a", "", "a", "0-1")
  row(t, "(?:\\b)*a", "", "a", "0-1")
  row(t, "x(?:^|y)+", "", "xy", "0-2")
  row(t, "^*", "", "a", "regex: nothing to repeat at byte 0")

  // --- flags -----------------------------------------------------------------
  row(t, "a", "g", "a", "regex: invalid flags \"g\"")
  row(t, "a", "ii", "a", "regex: invalid flags \"ii\"")
  row(t, "A", "ims", "a", "0-1")

  // --- property escapes ------------------------------------------------------
  // General_Category, Script and Script_Extensions values and the binary
  // properties, by long and short name, alone and in classes; `u` is accepted
  // and changes nothing.
  row(t, "a", "u", "a", "0-1")
  row(t, "\\p{L}+", "", "12 déjà vu", "3-9")
  row(t, "\\P{L}+", "", "déjà 12 vu", "6-10")
  row(t, "\\p{Lu}+", "", "abcΣΑΣd", "3-9")
  row(t, "\\p{gc=Lu}+", "", "abcΣΑΣd", "3-9")
  row(t, "\\p{General_Category=Decimal_Number}+", "", "x١٢٣y", "1-7")
  row(t, "\\p{Letter}\\p{Nd}", "", "a b7", "2-4")
  row(t, "\\p{Script=Greek}+", "", "abΣαβ", "2-8")
  row(t, "\\p{sc=Grek}+", "", "abΣαβ", "2-8")
  row(t, "\\p{sc=Deva}", "", "a॥क", "4-7")
  row(t, "\\p{scx=Deva}", "", "a॥क", "1-4")
  row(t, "\\p{Script_Extensions=Devanagari}+", "", "a॥क", "1-7")
  row(t, "\\p{Alphabetic}+", "", "1Ⅻé2", "1-6")
  row(t, "\\p{Alpha}+", "", "1Ⅻé2", "1-6")
  row(t, "\\p{Assigned}+", "", "a͸b", "0-1")
  row(t, "\\P{Assigned}", "", "a͸b", "1-3")
  row(t, "\\p{ASCII}+", "", "éabc", "2-5")
  row(t, "\\p{Any}+", "", "aé日😀", "0-10")
  row(t, "\\p{Emoji_Presentation}", "", "a☺😀", "4-8")
  row(t, "\\p{LC}+", "", "ǅaβ", "0-5")
  row(t, "[\\p{N}x]+", "", "ab١x2c", "2-6")
  row(t, "[^\\p{L}\\s]+", "", "ab 12 é", "3-5")
  row(t, "[\\P{L}]+", "", "ab12é", "2-4")
  row(t, "\\p{L}+", "u", "12 déjà vu", "3-9")
  row(t, "[\\p{L}\\p{N}\\p{P}]+", "", " a1,é٣ ", "1-8")
  row(t, "\\P{Any}", "", "a", "none")
  row(t, "\\p", "", "", "regex: invalid property name at byte 0")
  row(t, "\\pL", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{}", "", "", "regex: invalid property name at byte 0")
  row(t, "a\\p{L", "", "", "regex: invalid property name at byte 1")
  row(t, "\\p{Foo}", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{L!}", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{Script}", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{Foo=Lu}", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{gc=L=x}", "", "", "regex: invalid property name at byte 0")
  row(t, "\\p{gc=Foo}", "", "", "regex: invalid property value at byte 0")
  row(t, "\\p{sc=Lu}", "", "", "regex: invalid property value at byte 0")
  row(t, "[x\\P{gc=Greek}]", "", "", "regex: invalid property value at byte 2")
  row(t, "[\\p{L}-z]", "", "", "regex: invalid class range at byte 1")
  row(t, "[a-\\p{L}]", "", "", "regex: invalid class range at byte 1")

  // --- case folding above ASCII ----------------------------------------------
  // Under `i` a code point matches its simple case folding's orbit: one other
  // case, or several (Σ σ ς), and a class is closed under it before `^`.
  row(t, "σ", "i", "xΣ", "1-3")
  row(t, "ς+", "i", "ΣσςX", "0-6")
  row(t, "é", "i", "É", "0-2")
  row(t, "Ǆ+", "i", "ǅǆǄ", "0-6")
  row(t, "ß", "i", "ẞ", "0-3")
  row(t, "\\u{10400}", "i", "𐐨", "0-4")
  row(t, "[α-ω]+", "i", "ΑΒΓ", "0-6")
  row(t, "[^α]", "i", "Α", "none")
  row(t, "[^α]", "i", "Β", "0-2")
  row(t, "\\p{Lu}+", "i", "abcσ", "0-5")
  row(t, "\\P{Ll}", "i", "a", "0-1")
  row(t, "[\\p{Lu}é]+", "i", "σÉ", "0-4")
  row(t, "\\p{Script=Greek}+", "iu", "ΣσςΩ", "0-8")
  row(t, "(?:é|ü)+", "i", "ÉÜé", "0-6")
  row(t, "Straße", "i", "STRAẞE", "0-8")
  row(t, "日+", "i", "x日日", "1-7")
  // ASCII folding stays A-Z to a-z: unlike JavaScript, the Kelvin sign and ſ
  // fold to nothing in ASCII, nor k and s to them.
  row(t, "\\u{212a}", "i", "k", "none")
  row(t, "s", "i", "ſ", "none")
  // Nor does a class or property reach them through the ASCII letter it
  // holds: JavaScript's `iu` matches all four.
  row(t, "\\p{Lu}", "iu", "ſ", "none")
  row(t, "\\p{Ll}", "iu", "\u212a", "none")
  row(t, "[a-z]", "iu", "\u212a", "none")
  row(t, "[a-z]", "iu", "ſ", "none")
  // But both are word characters under `i`, here through the VM, which a
  // capture sends the pattern to.
  row(t, "(\\b\\w)", "i", "-\u212a", "1-4|\u212a")
  row(t, "(\\B\\w)", "i", "ſx", "2-3|x")
  row(t, "(\\B\\w)", "", "ſx", "none")
  // `i` without `u` reads the pattern the `u` way too: JavaScript's `i`
  // matches neither this nor `ß` on `ẞ` above.
  row(t, "\\w", "i", "ſ", "0-2")

  // --- the lazy DFA ----------------------------------------------------------
  // Texts long enough that the match is found by the DFA's table rather than
  // on the first few bytes: non-ASCII bytes, read forward and back, the
  // assertions' context, a match that goes on past an earlier one, a literal
  // inside the pattern that is mostly found in vain, the prefilters, and
  // patterns with more states than the cache holds, which clear it and then
  // hand the text to the VM.
  row(t, "é+日", "", rep("aé", 2000) + "éé日", "5998-6007")
  row(t, "[^a]+z", "", "a" + rep("é日x", 1000) + "z", "1-6002")
  row(t, "\\s+x", "", rep("a\u3000", 1000) + "\u3000\ufeffx", "3997-4007")
  row(t, "(\\w+)\\s日", "", rep("日 ", 1000) + "ab 日", "4000-4006|ab")
  row(t, "^b", "m", rep("a\n", 2000) + "b", "4000-4001")
  row(t, "^b", "", rep("a\n", 2000) + "b", "none")
  row(t, "a$", "m", rep("ab\n", 2000) + "a\nb", "6000-6001")
  row(t, "x+$", "", rep("xy", 2000) + "xx", "4000-4002")
  row(t, "\\bfoo\\b", "", rep("foox xfoo ", 1000) + " foo.", "10001-10004")
  row(t, "\\Bo+", "", rep("o o ", 1000) + "boo", "4001-4003")
  row(t, "\\b\\w+\\b", "", rep("é ", 1000) + "word", "3000-3004")
  row(t, "a.*b", "", rep("a\nb", 1000) + "axxb", "3000-3004")
  row(t, "a.*b", "s", "x" + rep("a\nc", 1000) + "b", "1-3002")
  row(t, "a+", "", rep("b", 1000) + "aaaab", "1000-1004")
  row(t, "(a+)(b*)", "", rep("c", 1000) + "aaabbc", "1000-1005|aaa|bb")
  row(t, "<.+?>", "", "x" + rep("<a ", 1000) + "<b>", "1-3004")
  row(t, "[a-z]+ing", "", rep("sin ", 1000) + "thing", "4000-4005")
  row(t, "\\w+@example\\.com", "", rep("word ", 3000) + "me@example.com", "15000-15014")
  row(t, "\\d+zzq", "", rep("a zzq ", 20000) + "12zzq", "120000-120005")
  row(t, "foo\\d+", "", rep("foo ", 5000) + "foo42", "20000-20005")
  row(t, "[xy]z+", "", rep("x y ", 5000) + "xzz", "20000-20003")
  row(t, "h[a-z]+o", "i", rep("HELL ", 2000) + "HeLlO", "10000-10005")
  row(t, "[ab]*a[ab]{10}", "", coin(100000), "0-99999")
  row(t, "[ab]*a[ab]{12}", "", coin(200000), "0-199994")
  row(t, "(?:a|b)a[ab]{12}c", "", coin(200000) + "c", "none")
  // A match's first bytes found by the runtime's byte-set scan, and a literal
  // prefix the DFA steps over in one go: near misses, case folding, non-ASCII
  // sets, assertions before the prefix, a match in the scan's last block, one
  // that does not fit before the end, and texts shorter than a block.
  row(t, "conta\\w+", "", rep("cont conta ", 1000) + "container", "11000-11009")
  row(t, "conta\\w+", "i", rep("CONT conta- ", 1000) + "CoNtAiN", "12000-12007")
  row(t, "aa+b", "", rep("a ab aa ", 1000) + "aaab", "8000-8004")
  row(t, "aa[bc]", "", rep("a", 1000) + "c", "998-1001")
  row(t, "abc\\d", "", rep("abcx", 5000) + "abc5", "20000-20004")
  row(t, "[A-Z][a-z]+ing", "", rep("Abc Thin ", 1000) + "Thing", "9000-9005")
  row(t, "日本\\w", "", rep("日 本 日本 ", 1000) + "日本x", "15000-15007")
  row(t, "é[a-z]{2}", "", rep("éa é1 ", 1000) + "éab", "8000-8004")
  row(t, "\\bconta\\w+", "", rep("xconta ", 1000) + " contain", "7001-7008")
  row(t, "^conta", "m", rep("xconta\n", 1000) + "conta", "7000-7005")
  row(t, "foo|bar\\d", "", rep("fo ba bar ", 1000) + "bar7", "10000-10004")
  row(t, "conta\\w", "", rep("x", 26) + "contaX", "26-32")
  row(t, "conta\\w", "", rep("x", 27) + "conta", "none")
  row(t, "conta\\w", "", "conta", "none")
  row(t, "co\\w", "", rep("c o ", 8) + "coX", "32-35")
  t.eqI32("x* counts 2001 in \"aé\" × 1000", compile("x*", "").count(rep("aé", 1000)), toI32(2001))
  t.eqI32("\\b counts 4000 in \"ab cd \" × 1000", compile("\\b", "").count(rep("ab cd ", 1000)), toI32(4000))
  t.eqI32("needle counts 2000 in \"a needle \" × 2000", compile("needle", "").count(rep("a needle ", 2000)), toI32(2000))
  t.eqI32("[xy]z+ counts 2000 in \"xz yq \" × 2000", compile("[xy]z+", "").count(rep("xz yq ", 2000)), toI32(2000))
  t.eqI32("\\w+ counts 2000 in \"ab, é \" × 2000", compile("\\w+", "").count(rep("ab, é ", 2000)), toI32(2000))
  t.eqI32("a[ab]{12} counts 7148 in a's and b's", compile("a[ab]{12}", "").count(coin(100000)), toI32(7148))
  t.eqI32("\\d+zzq counts 5000 in \"1zzq a zzq \" × 5000", compile("\\d+zzq", "").count(rep("1zzq a zzq ", 5000)), toI32(5000))
  t.eqI32("conta\\w+ counts 2000 in \"cont conta container \" × 2000", compile("conta\\w+", "").count(rep("cont conta container ", 2000)), toI32(2000))
  t.eqI32("[A-Z][a-z]+ counts 6000 in \"xx Ab The \" × 3000", compile("[A-Z][a-z]+", "").count(rep("xx Ab The ", 3000)), toI32(6000))

  // --- linear time -------------------------------------------------------------
  // Each of these is exponential in a backtracking engine: 30 bytes of input
  // would already take minutes there. Here each byte costs at most one step of
  // every instruction, so 20000 bytes finish in milliseconds.
  const as: string[] = []
  const xs: string[] = []
  let i: i32 = 0
  while (i < 20000) {
    as.push("a")
    xs.push("x")
    i += 1
  }
  const long = as.join("")
  t.ok("(a+)+$ on a's and a b", !compile("(a+)+$", "").test(`${long}b`))
  t.ok("(a|a)*c on a's", !compile("(a|a)*c", "").test(long))
  t.ok("(x+x+)+y on x's", !compile("(x+x+)+y", "").test(xs.join("")))
  t.eqI32("(a*)*b counts no matches", compile("(a*)*b", "").count(long), toI32(0))
  t.eqI32("a{1000} counts 20 matches", compile("a{1000}", "").count(long), toI32(20))
  t.eqStr("(a+)+ matches everything", compile("(a+)+", "").replace(long, "x"), "x")

  // Compile-time bounds (docs/security/regex.md): each pattern here took
  // seconds, quadratic time or hundreds of MiB to compile before its cap.
  t.ok("an empty body repeated 1000^4 times compiles", compile("(?:(?:(?:(?:){1000}){1000}){1000}){1000}", "").test(""))
  t.ok("a{0} repeated 1000^3 times compiles", compile("(?:(?:(?:a{0}){1000}){1000}){1000}", "").test("b"))
  refuses(t, "a class of 10001 ranges", `[${rep("a", toI32(10001))}]`, "regex: a class has more than 10000 ranges at byte 0")
  t.ok("a class of 10000 ranges compiles", regexCompile(`[${rep("a", toI32(10000))}]`, "").isOk())
  refuses(
    t,
    "property escapes past 100000 ranges",
    rep("\\p{L}", toI32(200)),
    "regex: property escapes and case folding add more than 100000 ranges at byte 735"
  )
  t.ok("property escapes just under 100000 ranges compile", regexCompile(rep("\\p{L}", toI32(147)), "").isOk())
  // \p{L} first, so that the 49th class's folding rather than its escape passes the cap.
  const folding = regexCompile(`\\p{L}${rep("[\\p{Lu}]", toI32(60))}`, "i")
  if (folding.isErr()) {
    t.eqStr("case folding past 100000 ranges", folding.error, "regex: property escapes and case folding add more than 100000 ranges at byte 397")
  } else {
    t.fail("case folding past 100000 ranges", "compiled")
  }
  refuses(t, "1025 groups", rep("()", toI32(1025)), "regex: too many groups at byte 2048")
  t.ok("500 groups compile", regexCompile(rep("()", toI32(500)), "").isOk())
  refuses(
    t,
    "a backtrack stack past the slot table",
    `(?:(?:(?:(?:${rep("(){0}", toI32(1000))}){1000})*)*)*`,
    "regex: too many groups for the pattern's size"
  )

  return t.done()
}
