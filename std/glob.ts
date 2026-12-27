/**
 * Glob patterns, compiled once and matched in time linear in the path, in the
 * dialect of fast-glob 3.2 (`globCompile`) or of minimatch 3
 * (`minimatchCompile`), and the expansion of a list of patterns over a
 * directory tree (`globExpand`).
 *
 *     import { globCompile, globExpand } from "nish/glob"
 *
 *     const compiled = globCompile("src/**\/*.{ts,tsx}")
 *     if (compiled.isErr()) {
 *       console.error(compiled.error) // glob: ... , the reason it was refused
 *       process.exit(2)
 *     }
 *     compiled.value.matches("src/a/b.ts") // true
 *
 *     const files = globExpand(["src/**\/*.ts", "!**\/*.d.ts"], ".")
 *
 * ## What a pattern may hold
 *
 *   - `*`, `?`, `[abc]`, `[a-z]`, `[!a]`, `[^a]`, `\x` for a literal `x`;
 *   - `**` as a whole path segment, for any number of directories;
 *   - `{a,b}`, nested at will, and `{1..3}`;
 *   - `?(a|b)`, `*(a|b)`, `+(a|b)`, `@(a|b)` and `!(a|b)`;
 *   - a leading `!`, which inverts the answer.
 *
 * The dialects differ in what they do with these, and each one here follows
 * its own:
 *
 *   - A name that starts with a dot is matched by a fast-glob `*` or `**`, as
 *     its `dot: true` has it, and by a minimatch one only where the pattern
 *     spells the dot.
 *   - `{1..12}` is the numbers from 1 to 12 in minimatch. In fast-glob it is
 *     the character class `[1-12]`, which holds `1` and `2`.
 *   - fast-glob reads `[abc]` as the class or as the text `[abc]`, whichever
 *     matches, `"..."` as literal text, and a bare `(a|b)` as a group.
 *   - A minimatch pattern that starts with `#` is a comment and matches
 *     nothing.
 *
 * `?` and a class match one code point, never half of one. A byte that is not
 * UTF-8 is a character of its own, which only a wildcard or a negated class
 * matches. The packages match one UTF-16 unit, so where `😀` takes one `?` here
 * it takes two there, and a class that holds `😀` matches it only here. A program
 * whose own source Node runs has UTF-16 strings, and there this module does as
 * the packages do; what `nish --emit-ts` writes answers as the compiled program.
 *
 * Where a package's answer is an accident of the regular expression it writes,
 * the pattern has its plain reading here:
 *
 *   - `\d`, `\w`, `\s` and `\x41` are the texts `d`, `w`, `s` and `x41`.
 *     fast-glob passes them on as escapes of a regular expression.
 *   - A class matches no `/`, whatever it names. fast-glob lets `[![:alpha:]]`
 *     match one, and does not match the path `.` with a class that has such a
 *     name and stands behind a `**`.
 *   - A `*` or `?` straight before a `]`, `)` or `|` that closes nothing, and a
 *     `[` with no `]` behind a wildcard or a class, are matched in the order they
 *     are written. minimatch swaps the first two and matches nothing with the
 *     last.
 *   - Text is matched as it is written wherever it stands. fast-glob loses the
 *     first piece of a run of text behind three stars or more, as in
 *     `***(a|b).js`, or beside a range, as in `1.{1..3}`, and reads a `|` or `+`
 *     behind another special character as an operator, as in `b||**`, `++` and
 *     `[+`.
 *   - Quoted text beside a star is text as well. fast-glob loses it before a
 *     `**` and between two stars, as in `"a"**` and `*"b"*`, and matches nothing
 *     where a `**` touches the quotes and more text stands on their other side,
 *     as in `**"a"b` and `a/"b"**`.
 *   - `+(a|aa)`, `+(+(a))` and `*(|a)` repeat what they hold. fast-glob matches
 *     such a group only as its own text, `+(a|aa)`: it does so for a `+(...)` or
 *     `*(...)` that repeats another one, or that has two ways through that are
 *     repeats of one character, or an empty way or one of wildcards alone beside
 *     another, since its regular expression could take very long on them.
 *   - A range whose end is not plain text, as in `{*\/..}`, is text.
 *   - A negation inside a group leaves out what it names and no more: `@(!(a)|b)`
 *     matches everything but `a`. minimatch has it look ahead to the rest of the
 *     group as well, so there it leaves out all that starts with an `a` or a `b`,
 *     but for `b` itself.
 *   - `?(a)!(a|b)?(a)`, `+(a)!(a)!(a)` and `*()!(a)?()` match what is left once
 *     the negations are taken off, and a group with a negation in it that is
 *     never closed, as in `*(!(a)`, is text. minimatch matches nothing with any.
 *   - A class that starts with a `]` may hold a parenthesis: `[](]` matches `]`
 *     and `(`. minimatch reads it as text.
 *   - An escape holds for one character, so `a\@*` is `a@` and then anything.
 *     minimatch reads the `*` behind an escaped `@` as text too.
 *   - A `**` under `matchBase` does not match a path of two or more slashes and
 *     nothing else, as it does in minimatch.
 *
 * ## What a match costs
 *
 * A pattern compiles to a table of states, and a match walks the path once from
 * its end to its start, keeping one bit per state: at most
 * `GLOB_MAX_STATES * (GLOB_MAX_DEPTH + 1)` steps per character whatever the
 * pattern, of which one that reads a number looks at up to 30 characters. The
 * two bit sets are allocated when the pattern compiles, so `matches` allocates
 * nothing. Braces are alternatives in that table and a `{1..100000}` is one
 * state that reads a number, so neither is ever multiplied out. The two
 * exceptions are minimatch's: a brace set inside `[...]` or an extglob's
 * parentheses, and one that follows a `!(...)` in the same segment, whose words
 * are spelled out under the same cap: twenty-two `{a,b}` in a row compile, and
 * twenty-one behind `a!(b)` do not. A pattern past a cap is refused by the
 * compile.
 *
 * A `Glob` keeps the state of the match it is running, so one `Glob` serves one
 * thread at a time.
 */

/**
 * The most states a pattern may compile to, and the most bytes it may hold
 * (UTF-16 units where Node runs the source). A match costs at most this many
 * steps for each character of the path, times one more than the depth of the
 * pattern's nested loops; a step that reads a number looks at up to 30 of them.
 */
export const GLOB_MAX_STATES: i32 = 10000

/** How deep braces and extglob groups may nest. */
export const GLOB_MAX_DEPTH: i32 = 32

/** The most directories one `globExpand` reads before it gives up. */
export const GLOB_MAX_DIRECTORIES: i32 = 1000000

// Above every code point: an invalid byte `b` reads as `GLOB_INVALID + b`.
const GLOB_INVALID: i32 = 0x110000

const GLOB_TOO_LARGE: string = "glob: the pattern is too large"
const GLOB_TOO_DEEP: string = "glob: the pattern nests too deeply"
const GLOB_NUMBERS_IN_CLASS: string = "glob: a number range inside [...] is not supported"
/** The most characters a number in a path is read to, its sign included. */
const GLOB_NUMBER_WIDTH: i32 = 30

// Past every index: a pattern is capped far below it, and a path this long is
// refused, so no index arithmetic can overflow.
const GLOB_FAR: i32 = 0x40000000

// A number in a range is kept as this much more than itself, so that numbers
// of either sign compare as `u64`; `GLOB_LONGEST` is the longest one read.
const GLOB_BIAS: u64 = toU64(1000000000) * toU64(1000000000)
const GLOB_LONGEST: u64 = toU64(100000000) * toU64(1000000000) - toU64(1)

const CHAR_BANG: i32 = 0x21
const CHAR_QUOTE: i32 = 0x22
const CHAR_HASH: i32 = 0x23
const CHAR_DOLLAR: i32 = 0x24
const CHAR_OPEN: i32 = 0x28
const CHAR_CLOSE: i32 = 0x29
const CHAR_STAR: i32 = 0x2a
const CHAR_PLUS: i32 = 0x2b
const CHAR_COMMA: i32 = 0x2c
const CHAR_DASH: i32 = 0x2d
const CHAR_DOT: i32 = 0x2e
const CHAR_SLASH: i32 = 0x2f
const CHAR_COLON: i32 = 0x3a
const CHAR_QUESTION: i32 = 0x3f
const CHAR_AT: i32 = 0x40
const CHAR_BRACKET: i32 = 0x5b
const CHAR_BACKSLASH: i32 = 0x5c
const CHAR_BRACKET_CLOSE: i32 = 0x5d
const CHAR_CARET: i32 = 0x5e
const CHAR_BRACE: i32 = 0x7b
const CHAR_PIPE: i32 = 0x7c
const CHAR_BRACE_CLOSE: i32 = 0x7d

// The states. State `q` accepts the path from position `p` on when `cur[q]` is
// 1 at `p`. A state is built after the states it continues into, so its index
// is higher than theirs, and one sweep in index order computes a position. `a`
// is the state it continues into unless the line says otherwise.
enum GlobOp {
  Fail = 0,
  True = 1,
  /** The end of the path; in minimatch also a trailing slash. */
  End = 2,
  /** The character `b`. */
  Char = 3,
  /** Any character but a slash. */
  Any = 4,
  /** A character of the class `b`. */
  Class = 5,
  /** Any run of characters but slashes. */
  Star = 6,
  /** Either `a` or `b`. */
  Alt = 7,
  /** `a`, provided `b` does not match here: `!(...)`. */
  Andnot = 8,
  /** The head of a loop: leaves for `a`. Its body continues into this state. */
  Loop = 9,
  /** The foot of the loop whose head is `a` and whose body starts at `b`. */
  Loopback = 10,
  /** `a`, unless a dot is next. */
  Nodot = 11,
  /** `a`, provided a character is next; `b` is 1 where a slash counts. */
  Nonempty = 12,
  /** `a`, unless a whole segment `.` or `..` is next. */
  Nodots = 13,
  /** `a`, unless the segment ends here or after one more dot. */
  Nodotslash = 14,
  /** fast-glob's `**`: any run in which no whole segment is `.` or `..`. */
  Globstar = 15,
  /** `a`, at the very end of the path only. */
  Atend = 16,
  /** The end of a segment. */
  Segend = 17,
  /** minimatch's last `**`: every segment left, none starting with a dot. */
  Tail = 18,
  TailIn = 19,
  /** The rest of a segment, its slash, and then `a`. */
  Skip = 20,
  /** A number of the range `b`. */
  Range = 21,
}

// The two states every table starts with.
const STATE_FAIL: i32 = 0
const STATE_TRUE: i32 = 1

// The items of a parsed pattern, of either dialect.
const ITEM_CHAR: i32 = 0
const ITEM_ANY: i32 = 1
const ITEM_CLASS: i32 = 2
const ITEM_STAR: i32 = 3
const ITEM_GLOBSTAR: i32 = 4
const ITEM_NODOTS: i32 = 5
const ITEM_NODOTSLASH: i32 = 6
const ITEM_NONEMPTY: i32 = 7
const ITEM_ATEND: i32 = 8
const ITEM_RANGE: i32 = 10
const ITEM_ONCE: i32 = 11
const ITEM_OPTIONAL: i32 = 12
const ITEM_REPEAT: i32 = 13
const ITEM_PLUS: i32 = 14
/** minimatch's negation, which looks ahead over the rest of the segment. */
const ITEM_NOT: i32 = 15
/** fast-glob's, which looks ahead for its alternatives and nothing more. */
const ITEM_NOT_PREFIX: i32 = 16

/** One item of a parsed pattern: a group holds its alternatives. */
class GlobItem {
  kind: i32
  value: i32
  alts: GlobItem[][]

  constructor(kind: i32, value: i32) {
    this.kind = kind
    this.value = value
    this.alts = []
  }
}

/** Whether an item is a minimatch negation or holds one. */
const holdsNot = (item: GlobItem): boolean =>
  item.kind === ITEM_NOT || item.alts.some((alt: GlobItem[]): boolean => alt.some(holdsNot))

/** `a[i]`, or `missing` outside the array. */
const slotOf = (a: readonly i32[], i: i32, missing: i32): i32 => {
  if (i < 0 || i >= toI32(a.length)) {
    return missing
  }
  return a[i]
}

const putSlot = (a: i32[], i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = v
  }
}

/** `i + by`, for an index into a text no longer than `GLOB_FAR` and a `by` under 256. */
const advance = (i: i32, by: i32): i32 => (i < GLOB_FAR ? i + (by & 0xffff) : GLOB_FAR)

/** `a - b` of two lengths or indices; 0 for a pair that is not one. */
const difference = (a: i32, b: i32): i32 => (a >= 0 && b >= 0 ? a - b : 0)

const dropCode = (a: i32[]): void => {
  if (a.length > 0) {
    a.pop()
  }
}

const byteAt = (text: string, i: i32): i32 => {
  if (i < 0 || i >= toI32(text.length)) {
    return -1
  }
  return toI32(text.charCodeAt(i))
}

// A push loop: an array of an i32 length is a checked `new Array`.
const zeros = (n: i32): i32[] => {
  const a: i32[] = []
  let k: i32 = 0
  while (k < n) {
    a.push(0)
    k += 1
  }
  return a
}

/** Whether a string is UTF-8 bytes, as natively, and not UTF-16 units, as where Node runs the source. */
const unitsAreBytes = (): boolean => toI32("\u00e9".length) === 2

/** Whether `b` is a UTF-8 continuation byte. */
const isContinuation = (b: i32): boolean => b >= 0 && (b & 0xc0) === 0x80

/**
 * The code point at byte `p`, packed as `cp * 8 + width`. A byte that does not
 * start a valid UTF-8 sequence is one character, `GLOB_INVALID + byte`. A
 * UTF-16 unit is a character as it stands.
 */
const decodeAt = (text: string, p: i32): i32 => {
  const b0: i32 = byteAt(text, p)
  if (b0 >= 0 && b0 < 0x80) {
    return (b0 & 0x7f) * 8 + 1
  }
  if (!unitsAreBytes()) {
    return (b0 & 0xffff) * 8 + 1
  }
  const invalid: i32 = (GLOB_INVALID + (b0 & 0xffff)) * 8 + 1
  const b1: i32 = byteAt(text, advance(p, 1))
  if (b0 < 0xc2 || b0 > 0xf4 || !isContinuation(b1)) {
    return invalid
  }
  if (b0 < 0xe0) {
    return ((b0 & 0x1f) * 64 + (b1 & 0x3f)) * 8 + 2
  }
  // An overlong form, a surrogate, or a value past U+10FFFF.
  if (
    (b0 === 0xe0 && b1 < 0xa0) ||
    (b0 === 0xed && b1 >= 0xa0) ||
    (b0 === 0xf0 && b1 < 0x90) ||
    (b0 === 0xf4 && b1 >= 0x90)
  ) {
    return invalid
  }
  const b2: i32 = byteAt(text, advance(p, 2))
  if (!isContinuation(b2)) {
    return invalid
  }
  if (b0 < 0xf0) {
    return (((b0 & 0x0f) * 64 + (b1 & 0x3f)) * 64 + (b2 & 0x3f)) * 8 + 3
  }
  const b3: i32 = byteAt(text, advance(p, 3))
  if (!isContinuation(b3)) {
    return invalid
  }
  return ((((b0 & 0x07) * 64 + (b1 & 0x3f)) * 64 + (b2 & 0x3f)) * 64 + (b3 & 0x3f)) * 8 + 4
}

/** The code point that ends before byte `p`, packed as `decodeAt` does. */
const decodeBefore = (text: string, p: i32): i32 => {
  const last: i32 = byteAt(text, difference(p, 1))
  if (last < 0x80) {
    return (last & 0x7f) * 8 + 1
  }
  if (!unitsAreBytes()) {
    return (last & 0xffff) * 8 + 1
  }
  let width: i32 = 2
  while (width <= 4) {
    const packed: i32 = decodeAt(text, difference(p, width))
    if ((packed & 7) === width) {
      return packed
    }
    width += 1
  }
  return (GLOB_INVALID + (last & 0xffff)) * 8 + 1
}

const codesOf = (text: string): i32[] => {
  const codes: i32[] = []
  let p: i32 = 0
  while (p < toI32(text.length)) {
    const packed: i32 = decodeAt(text, p)
    codes.push(packed >> 3)
    p = advance(p, packed & 7)
  }
  return codes
}

/** Whether `a` comes before `b`, a prefix first. */
const isBefore = (a: i32[], b: i32[]): boolean => {
  let k: i32 = 0
  while (k < toI32(a.length) && slotOf(a, k, 0) === slotOf(b, k, -1)) {
    k += 1
  }
  return slotOf(a, k, -1) < slotOf(b, k, -1)
}

/** The parts of two sorted runs, in order. */
const mergeParts = (a: i32[][], b: i32[][]): i32[][] => {
  const merged: i32[][] = []
  let k: i32 = 0
  for (const part of a) {
    while (k < toI32(b.length) && isBefore(b[k], part)) {
      merged.push(b[k])
      k += 1
    }
    merged.push(part)
  }
  while (k < toI32(b.length)) {
    merged.push(b[k])
    k += 1
  }
  return merged
}

/**
 * `parts` in order. `Array.sort` would do, but it counts its runs in wrapping
 * arithmetic, and a program that expands a pattern would then be reported as
 * reaching `unsafe` as well as `fs.read`.
 */
const sortParts = (parts: i32[][]): i32[][] => {
  let runs: i32[][][] = parts.map((part: i32[]): i32[][] => [part])
  while (runs.length > 1) {
    const longer: i32[][][] = []
    let held: i32[][] | null = null
    for (const run of runs) {
      if (held === null) {
        held = run
      } else {
        longer.push(mergeParts(held, run))
        held = null
      }
    }
    if (held !== null) {
      longer.push(held)
    }
    runs = longer
  }
  return runs.length > 0 ? runs[0] : []
}

const appendAll = <T>(to: T[], from: T[]): void => {
  let k: i32 = 0
  while (k < toI32(from.length)) {
    to.push(from[k])
    k += 1
  }
}

const joinCodes = (parts: i32[][], between: i32[]): i32[] => {
  const all: i32[] = []
  let first: boolean = true
  for (const part of parts) {
    if (!first) {
      appendAll(all, between)
    }
    first = false
    appendAll(all, part)
  }
  return all
}

/** Whether a whole segment `.` or `..` starts at `p`. */
const dotsAt = (path: string, p: i32): boolean => {
  if (byteAt(path, p) !== CHAR_DOT) {
    return false
  }
  let after: i32 = byteAt(path, advance(p, 1))
  if (after === CHAR_DOT) {
    after = byteAt(path, advance(p, 2))
  }
  return after === -1 || after === CHAR_SLASH
}

/** Whether JavaScript's `.` refuses the character. */
const isLineEnd = (c: i32): boolean => c === 0x0a || c === 0x0d || c === 0x2028 || c === 0x2029

const isExtglobType = (c: i32): boolean =>
  c === CHAR_BANG || c === CHAR_QUESTION || c === CHAR_PLUS || c === CHAR_STAR || c === CHAR_AT

const isDigit = (c: i32): boolean => c >= 0x30 && c <= 0x39

/** Whether `c` is one of the ASCII characters of `set`. */
const isOneOf = (set: string, c: i32): boolean => {
  let found: boolean = false
  for (let i: i32 = 0; i < toI32(set.length); i += 1) {
    found = found || byteAt(set, i) === c
  }
  return found
}

const isLetter = (c: i32): boolean => (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)

/**
 * The state table while it is being built, with the classes and ranges its
 * states name. `dry` builds nothing: the minimatch front end runs once that way
 * to learn which states it needs.
 */
class GlobTable {
  op: GlobOp[]
  a: i32[]
  b: i32[]
  /** For each class, three numbers: its first range, how many, and flags. */
  classes: i32[]
  /** The ranges of every class, as pairs. */
  spans: i32[]
  /** For each number range, four numbers: from, to, step and padded width. */
  ranges: u64[]
  dry: boolean
  /** Characters read in spelling out braces, against `GLOB_MAX_STATES`. */
  spelled: i32
  error: string

  constructor() {
    this.op = []
    this.a = []
    this.b = []
    this.classes = []
    this.spans = []
    this.ranges = []
    this.dry = false
    this.spelled = 0
    this.error = ""
    // STATE_FAIL and STATE_TRUE.
    this.state(GlobOp.Fail, 0, 0)
    this.state(GlobOp.True, 0, 0)
  }

  fail(message: string): void {
    if (this.error === "") {
      this.error = message
    }
  }

  tooLarge(): void {
    this.fail(GLOB_TOO_LARGE)
  }

  /** Counts `n` characters read in spelling out braces: false once they pass the cap. */
  charge(n: i32): boolean {
    this.spelled = advance(this.spelled, n)
    if (this.spelled > GLOB_MAX_STATES) {
      this.tooLarge()
      return false
    }
    return true
  }

  state(op: GlobOp, a: i32, b: i32): i32 {
    if (this.dry) {
      return 0
    }
    if (toI32(this.op.length) >= GLOB_MAX_STATES) {
      this.tooLarge()
      return 0
    }
    this.op.push(op)
    this.a.push(a)
    this.b.push(b)
    return toI32(this.op.length) - 1
  }

  /**
   * The class written in `codes[from..to)`, the text between its brackets with
   * the negation taken off, or -1 when a range in it runs backwards.
   */
  addClass(codes: i32[], from: i32, to: i32, negated: boolean, slash: boolean): i32 {
    const first: i32 = toI32(this.spans.length)
    let i: i32 = from
    while (i < to && i < GLOB_FAR) {
      let lo: i32 = slotOf(codes, i, 0)
      if (lo === CHAR_BACKSLASH && i + 1 < to) {
        i += 1
        lo = slotOf(codes, i, 0)
      }
      i = advance(i, 1)
      let hi: i32 = lo
      if (advance(i, 1) < to && slotOf(codes, i, 0) === CHAR_DASH) {
        i = advance(i, 1)
        hi = slotOf(codes, i, 0)
        if (hi === CHAR_BACKSLASH && advance(i, 1) < to) {
          i = advance(i, 1)
          hi = slotOf(codes, i, 0)
        }
        i = advance(i, 1)
        if (hi < lo) {
          return -1
        }
      }
      this.spans.push(lo)
      this.spans.push(hi)
    }
    const id: i32 = toI32(this.classes.length) / 3
    this.classes.push(first)
    this.classes.push((toI32(this.spans.length) - first) / 2)
    this.classes.push(toI32((negated ? 1 : 0) + (slash ? 2 : 0)))
    return id
  }

  /**
   * The states of `items`, continuing into `next`. A minimatch negation looks
   * ahead over the items after it and then into `look`, so those are built a
   * second time for it, unless the two continuations are one.
   */
  emit(items: GlobItem[], next: i32, look: i32): i32 {
    const n: i32 = toI32(items.length)
    let first: i32 = 0
    while (first < n && first < toI32(items.length) && !holdsNot(items[first])) {
      first += 1
    }
    let at: i32 = next
    let ahead: i32 = look
    let i: i32 = n - 1
    while (i >= 0 && this.error === "") {
      if (i < toI32(items.length)) {
        const shared: boolean = at === ahead
        const after: i32 = ahead
        const item: GlobItem = items[i]
        if (i > first) {
          ahead = this.emitItem(item, after, after)
        }
        at = shared && i > first ? ahead : this.emitItem(item, at, after)
      }
      i -= 1
    }
    return at
  }

  /** The state that tries `way` after what `at` already tries, -1 for none. */
  either(at: i32, way: i32): i32 {
    return at < 0 ? way : this.state(GlobOp.Alt, at, way)
  }

  emitAlts(alts: GlobItem[][], next: i32, look: i32): i32 {
    let at: i32 = -1
    for (const alt of alts) {
      at = this.either(at, this.emit(alt, next, look))
    }
    return at < 0 ? next : at
  }

  /** The states of one item, continuing into `next`. */
  emitItem(item: GlobItem, next: i32, look: i32): i32 {
    switch (item.kind) {
      case ITEM_CHAR:
        return this.state(GlobOp.Char, next, item.value)
      case ITEM_ANY:
        return this.state(GlobOp.Any, next, 0)
      case ITEM_CLASS:
        return this.state(GlobOp.Class, next, item.value)
      case ITEM_STAR:
        return this.state(GlobOp.Star, next, 0)
      case ITEM_GLOBSTAR:
        return this.state(GlobOp.Globstar, next, 0)
      case ITEM_NODOTS:
        return this.state(GlobOp.Nodots, next, 0)
      case ITEM_NODOTSLASH:
        return this.state(GlobOp.Nodotslash, next, 0)
      case ITEM_NONEMPTY:
        return this.state(GlobOp.Nonempty, next, 1)
      case ITEM_ATEND:
        return this.state(GlobOp.Atend, next, 0)
      case ITEM_RANGE:
        return this.state(GlobOp.Range, next, item.value)
      case ITEM_ONCE:
        return this.emitAlts(item.alts, next, look)
      case ITEM_OPTIONAL:
        return this.state(GlobOp.Alt, next, this.emitAlts(item.alts, next, look))
      case ITEM_REPEAT:
      case ITEM_PLUS: {
        const head: i32 = this.state(GlobOp.Loop, next, 0)
        const body: i32 = this.emitAlts(item.alts, head, look)
        this.state(GlobOp.Loopback, head, body)
        return item.kind === ITEM_PLUS ? body : head
      }
      case ITEM_NOT: {
        const refused: i32 = this.emitAlts(item.alts, look, look)
        return this.state(GlobOp.Andnot, this.state(GlobOp.Star, next, 0), refused)
      }
      case ITEM_NOT_PREFIX: {
        const refused: i32 = this.emitAlts(item.alts, STATE_TRUE, STATE_TRUE)
        const run: i32 = this.state(item.value === 1 ? GlobOp.Globstar : GlobOp.Star, next, 0)
        return this.state(GlobOp.Andnot, run, refused)
      }
      default:
        return STATE_FAIL
    }
  }
}

const dropItem = (items: GlobItem[]): void => {
  if (items.length > 0) {
    items.pop()
  }
}

const pushItem = (items: GlobItem[], kind: i32): void => {
  items.push(new GlobItem(kind, 0))
}

const pushChar = (items: GlobItem[], c: i32): void => {
  items.push(new GlobItem(ITEM_CHAR, c))
}

const pushText = (items: GlobItem[], text: string): void => {
  for (const c of codesOf(text)) {
    pushChar(items, c)
  }
}

const pushGroup = (items: GlobItem[], kind: i32, alts: GlobItem[][]): void => {
  const item: GlobItem = new GlobItem(kind, 0)
  item.alts = alts
  items.push(item)
}

// What a fast-glob pattern character follows, which decides what `*`, `.`, `?`
// and `+` mean.
enum GlobAfter {
  Start = 0,
  Slash = 1,
  Open = 2,
  Close = 3,
  BraceOpen = 4,
  BraceClose = 5,
  Comma = 6,
  Text = 7,
  Dot = 8,
  Bracket = 9,
  Star = 10,
  Globstar = 11,
}

/** Whether `c` after `(?` makes it one of a regular expression's own groups. */
const isLook = (c: i32): boolean => isOneOf("!=<:", c)

/** The pattern of one `globCompile`, being parsed into items. */
class GlobFast {
  table: GlobTable
  codes: i32[]
  /**
   * For each `(`, `{` and `"` the index that closes it, and -1 for anything
   * else, a `"` that is text among them. An open quote ends with the pattern.
   */
  close: i32[]
  /** For each `{`, 1 when a comma splits it, 2 when `..` does. */
  split: i32[]
  /** The pattern is one its dialect compiles to an invalid expression. */
  never: boolean
  /** An even run of `!` came before what is parsed: a `*` that starts it has no guard. */
  bangs: boolean

  constructor(table: GlobTable, codes: i32[]) {
    this.table = table
    this.codes = codes
    this.close = []
    this.split = []
    this.never = false
    this.bangs = false
    this.pair()
  }

  at(i: i32): i32 {
    return slotOf(this.codes, i, -1)
  }

  size(): i32 {
    return toI32(this.codes.length)
  }

  /** The index after the class that opens at `i`, or -1 when none closes it. */
  classEnd(i: i32): i32 {
    let k: i32 = i + 1
    if (this.at(k) === CHAR_BANG || this.at(k) === CHAR_CARET) {
      k = advance(k, 1)
    }
    let first: boolean = true
    while (k < this.size()) {
      const c: i32 = this.at(k)
      if (c === CHAR_BRACKET_CLOSE && !first) {
        return k + 1
      }
      first = false
      if (c === CHAR_BACKSLASH) {
        k += 1
      } else {
        const named: i32 = this.posixEnd(k)
        k = named > 0 ? advance(named, 1) : k
      }
      k = advance(k, 1)
    }
    return -1
  }

  /** Where the name in the `[:name:]` at `k` ends, or -1 when none is there. */
  posixEnd(k: i32): i32 {
    if (this.at(k) !== CHAR_BRACKET || this.at(advance(k, 1)) !== CHAR_COLON) {
      return -1
    }
    let e: i32 = advance(k, 2)
    while (isLetter(this.at(e))) {
      e = advance(e, 1)
    }
    return this.at(e) === CHAR_COLON && this.at(advance(e, 1)) === CHAR_BRACKET_CLOSE ? e : -1
  }

  /** Where the quoted text that opens at `i` ends, or the end of the pattern. */
  quoteEnd(i: i32): i32 {
    let k: i32 = advance(i, 1)
    while (k < this.size() && this.at(k) !== CHAR_QUOTE) {
      k = advance(k, this.at(k) === CHAR_BACKSLASH ? 2 : 1)
    }
    return k < this.size() ? k : this.size()
  }

  /**
   * Whether the backslash at `i` says nothing: its dialect drops one before a
   * `/`, `.` or `;` and reads that character as if it stood alone, so a `**`
   * behind a `\/` is a whole segment.
   */
  dropped(i: i32): boolean {
    return this.at(i) === CHAR_BACKSLASH && isOneOf("/.;", this.at(advance(i, 1)))
  }

  /** The index of what comes after the quoted text and dropped backslashes at `i`. */
  beyond(i: i32): i32 {
    let k: i32 = i
    while (this.at(k) === CHAR_QUOTE || this.dropped(k)) {
      if (this.at(k) === CHAR_QUOTE) {
        const end: i32 = this.quoteEnd(k)
        // An escape in quotes is a piece of text of its own.
        while (k < end) {
          if (this.at(k) === CHAR_BACKSLASH && !this.dropped(k)) {
            return k
          }
          k += 1
        }
      }
      k = advance(k, 1)
    }
    return k
  }

  /** Fills `close` and `split`, stepping over what is escaped or quoted. */
  pair(): void {
    const n: i32 = this.size()
    this.close = zeros(n)
    this.split = zeros(n)
    const opened: i32[] = []
    // No class closes at or after an index where one did not.
    let classes: boolean = true
    // A quote opens quoted text only where no plain character stands before it.
    let text: boolean = false
    // The last piece was a dot, so another makes a range of the braces.
    let dot: boolean = false
    let i: i32 = 0
    while (i < n) {
      putSlot(this.close, i, -1)
      if (this.dropped(i)) {
        i += 1
        continue
      }
      const c: i32 = this.at(i)
      const quoted: boolean = c === CHAR_QUOTE && !text
      const dots: boolean = c === CHAR_DOT && dot
      const top: i32 = slotOf(opened, toI32(opened.length) - 1, -1)
      if (c === CHAR_BACKSLASH) {
        i += 1
        putSlot(this.close, i, -1)
      } else if (quoted) {
        const end: i32 = this.quoteEnd(i)
        putSlot(this.close, i, end)
        i = end
      } else if (c === CHAR_BRACKET && classes) {
        const end: i32 = this.classEnd(i)
        if (end > 0) {
          i = end - 1
        } else {
          classes = false
        }
      } else if (c === CHAR_OPEN || c === CHAR_BRACE) {
        opened.push(i)
      } else if (c === CHAR_CLOSE || c === CHAR_BRACE_CLOSE) {
        const wanted: i32 = c === CHAR_CLOSE ? CHAR_OPEN : CHAR_BRACE
        if (top >= 0 && this.at(top) === wanted) {
          putSlot(this.close, top, i)
          dropCode(opened)
        }
      } else if (top >= 0 && this.at(top) === CHAR_BRACE) {
        if (c === CHAR_COMMA || dots) {
          putSlot(this.split, top, slotOf(this.split, top, 0) | (dots ? 2 : 1))
        }
      }
      text = !quoted && !isOneOf("\\@[].,*+?{}()|/", c)
      dot = c === CHAR_DOT || (quoted && dot)
      i = advance(i, 1)
    }
  }

  /** Whether `word` is what `units[from..to)` spells. */
  spells(word: string, from: i32, to: i32): boolean {
    let same: boolean = toI32(word.length) === difference(to, from)
    for (let i: i32 = 0; i < toI32(word.length); i += 1) {
      same = same && this.at(advance(from, i)) === byteAt(word, i)
    }
    return same
  }

  /** The ranges of the POSIX class that `units[from..to)` names, "" for none. */
  posixRanges(from: i32, to: i32): string {
    if (this.spells("alnum", from, to)) {
      return "a-zA-Z0-9"
    }
    if (this.spells("alpha", from, to)) {
      return "a-zA-Z"
    }
    if (this.spells("ascii", from, to)) {
      return "\x00-\x7f"
    }
    if (this.spells("blank", from, to)) {
      return " \t"
    }
    if (this.spells("cntrl", from, to)) {
      return "\x00-\x1f\x7f"
    }
    if (this.spells("digit", from, to)) {
      return "0-9"
    }
    if (this.spells("graph", from, to)) {
      return "!-~"
    }
    if (this.spells("lower", from, to)) {
      return "a-z"
    }
    if (this.spells("print", from, to)) {
      return " -~"
    }
    if (this.spells("punct", from, to)) {
      return "!-\\/:-@[-`{-~"
    }
    if (this.spells("space", from, to)) {
      return " \t\r\n\v\f"
    }
    if (this.spells("upper", from, to)) {
      return "A-Z"
    }
    if (this.spells("word", from, to)) {
      return "A-Za-z0-9_"
    }
    if (this.spells("xdigit", from, to)) {
      return "A-Fa-f0-9"
    }
    return ""
  }

  /**
   * The class that opens at `i` and ends before `end`. One written with nothing
   * but plain characters also stands for its own text: `[abc]` matches `b` and
   * `[abc]`.
   */
  bracket(items: GlobItem[], i: i32, end: i32): void {
    let k: i32 = i + 1
    const negated: boolean = this.at(k) === CHAR_BANG || this.at(k) === CHAR_CARET
    if (negated) {
      k = advance(k, 1)
    }
    let plain: boolean = !negated
    const body: i32[] = []
    while (k < difference(end, 1)) {
      const c: i32 = this.at(k)
      const e: i32 = this.posixEnd(k)
      if (e > 0) {
        const ranges: string = this.posixRanges(advance(k, 2), e)
        let l: i32 = 0
        while (l < toI32(ranges.length)) {
          body.push(byteAt(ranges, l))
          l = advance(l, 1)
        }
        plain = false
        k = advance(e, 2)
      } else {
        // Of the characters special to an expression.
        if (isSpecial(c)) {
          plain = false
        }
        body.push(c)
        if (c === CHAR_BACKSLASH && advance(k, 1) < difference(end, 1)) {
          k += 1
          body.push(this.at(k))
        }
        k = advance(k, 1)
      }
    }
    const id: i32 = this.table.addClass(body, 0, toI32(body.length), negated, negated)
    if (id < 0) {
      this.never = true
      return
    }
    const cls: GlobItem = new GlobItem(ITEM_CLASS, id)
    if (!plain) {
      items.push(cls)
      return
    }
    const text: GlobItem[] = []
    k = i
    while (k < end) {
      pushChar(text, this.at(k))
      k += 1
    }
    pushGroup(items, ITEM_ONCE, [[cls], text])
  }

  /** `{x..y}`, which its dialect reads as the character class `[x-y]`. */
  range(items: GlobItem[], from: i32, to: i32): void {
    const parts: i32[][] = []
    let part: i32[] = []
    let k: i32 = from
    while (k <= to) {
      if (this.dropped(k)) {
        k = advance(k, 1)
        continue
      }
      const c: i32 = this.at(k)
      const dots: boolean = c === CHAR_DOT && this.at(this.beyond(advance(k, 1))) === CHAR_DOT
      if (k === to || dots || c === CHAR_COMMA) {
        if (part.length > 0) {
          parts.push(part)
        }
        if (c === CHAR_COMMA && k < to) {
          parts.push([CHAR_COMMA])
        }
        part = []
        k = dots ? this.beyond(advance(k, 1)) : k
      } else {
        part.push(c)
      }
      k = advance(k, 1)
    }
    const sorted: i32[][] = sortParts(parts)
    const body: i32[] = joinCodes(sorted, [CHAR_DASH])
    const id: i32 = this.table.addClass(body, 0, toI32(body.length), false, false)
    if (id >= 0) {
      items.push(new GlobItem(ITEM_CLASS, id))
      return
    }
    for (const c of joinCodes(sorted, [CHAR_DOT, CHAR_DOT])) {
      pushChar(items, c)
    }
  }

  /** Whether the rest of the pattern from `i` is only closing parentheses. */
  onlyCloses(i: i32): boolean {
    let k: i32 = i
    while (this.at(k) === CHAR_CLOSE) {
      k = advance(k, 1)
    }
    return k >= this.size()
  }

  /** Whether the rest of the pattern from `i` is `.ext`, with no other dot. */
  isSuffix(i: i32): boolean {
    if (this.at(i) !== CHAR_DOT || advance(i, 1) >= this.size()) {
      return false
    }
    let k: i32 = advance(i, 1)
    while (k < this.size()) {
      const c: i32 = this.at(k)
      if (c === CHAR_DOT || c === CHAR_SLASH || c === CHAR_BACKSLASH) {
        return false
      }
      k += 1
    }
    return true
  }

  /**
   * `!(...)`, the parentheses at `open` and `shut`. What follows decides how
   * far the refusal reaches: at the end of the pattern a name is refused when
   * it is one of the alternatives, before a plain suffix when an alternative
   * and that suffix start it, and anywhere else when an alternative starts it.
   */
  negation(open: i32, shut: i32, alts: GlobItem[][], depth: i32): GlobItem {
    let slash: boolean = false
    let star: boolean = false
    let k: i32 = advance(open, 1)
    while (k < shut) {
      slash = slash || this.at(k) === CHAR_SLASH
      star = star || this.at(k) === CHAR_STAR
      k += 1
    }
    const wide: boolean = slash && difference(shut, open) > 2
    const refused: GlobItem[] = []
    pushGroup(refused, ITEM_ONCE, alts)
    if (star && this.isSuffix(advance(shut, 1))) {
      const rest: GlobItem[][] = this.parse(
        advance(shut, 1),
        this.size(),
        GlobAfter.Start,
        0,
        0,
        advance(depth, 1)
      )
      pushGroup(refused, ITEM_ONCE, rest)
    } else if (wide || this.onlyCloses(advance(shut, 1))) {
      pushItem(refused, ITEM_ATEND)
    }
    const item: GlobItem = new GlobItem(ITEM_NOT_PREFIX, wide ? 1 : 0)
    item.alts = [refused]
    return item
  }

  /** Applies a `?` or `+` that follows a group or class to that item. */
  quantify(items: GlobItem[], plus: boolean): void {
    if (items.length === 0) {
      this.never = true
      return
    }
    const last: GlobItem = items[items.length - 1]
    dropItem(items)
    const kind: i32 = last.kind
    if (kind === ITEM_OPTIONAL || kind === ITEM_REPEAT || kind === ITEM_PLUS || kind === ITEM_STAR) {
      // `(a)+?` only makes the repeat lazy; `(a)++` is no expression.
      this.never = this.never || plus
      items.push(last)
      return
    }
    pushGroup(items, plus ? ITEM_PLUS : ITEM_OPTIONAL, [[last]])
  }

  /** A run of `*` from `i`; answers the index after what it took. */
  stars(items: GlobItem[], i: i32, prev: GlobAfter, prev2: GlobAfter, braces: i32): i32 {
    let end: i32 = i
    while (this.at(end) === CHAR_STAR) {
      end = advance(end, 1)
    }
    const inBrace: boolean =
      braces > 0 &&
      (prev === GlobAfter.Comma || prev === GlobAfter.BraceOpen || prev === GlobAfter.BraceClose)
    const whole: boolean =
      prev === GlobAfter.Start ||
      prev === GlobAfter.Slash ||
      prev === GlobAfter.Open ||
      prev === GlobAfter.Close ||
      inBrace
    // The last star opens a `*(...)`, unless a globstar took it first: where one
    // can stand, the second star makes it and any after that only join it.
    if (
      this.at(end) === CHAR_OPEN &&
      slotOf(this.close, end, -1) > 0 &&
      this.at(advance(end, 1)) !== CHAR_QUESTION &&
      (difference(end, i) <= 2 || !whole)
    ) {
      end = difference(end, 1)
    }
    if (difference(end, i) === 2 && whole) {
      while (
        this.at(end) === CHAR_SLASH &&
        this.at(advance(end, 1)) === CHAR_STAR &&
        this.at(advance(end, 2)) === CHAR_STAR &&
        (this.at(advance(end, 3)) === CHAR_SLASH || advance(end, 3) >= this.size())
      ) {
        end = advance(end, 3)
      }
      const next: i32 = this.at(end)
      if (prev === GlobAfter.Start && next === -1) {
        pushItem(items, ITEM_GLOBSTAR)
        return end
      }
      const run: GlobItem[] = []
      const inner: boolean = prev === GlobAfter.Slash && prev2 !== GlobAfter.Start
      if (inner && next === -1 && prev2 !== GlobAfter.Star && prev2 !== GlobAfter.Globstar) {
        dropItem(items)
        pushChar(run, CHAR_SLASH)
        pushItem(run, ITEM_NODOTS)
        pushItem(run, ITEM_GLOBSTAR)
        pushGroup(items, ITEM_ONCE, [run, [new GlobItem(ITEM_ATEND, 0)]])
        return end
      }
      if (inner && next === CHAR_SLASH) {
        dropItem(items)
        pushChar(run, CHAR_SLASH)
        pushItem(run, ITEM_NODOTS)
        pushItem(run, ITEM_GLOBSTAR)
        pushChar(run, CHAR_SLASH)
        const alts: GlobItem[][] = [run, [new GlobItem(ITEM_CHAR, CHAR_SLASH)]]
        if (advance(end, 1) < this.size()) {
          alts.push([new GlobItem(ITEM_ATEND, 0)])
        }
        pushGroup(items, ITEM_ONCE, alts)
        return advance(end, 1)
      }
      if (prev === GlobAfter.Start && next === CHAR_SLASH) {
        pushItem(run, ITEM_GLOBSTAR)
        pushChar(run, CHAR_SLASH)
        pushGroup(items, ITEM_ONCE, [[], [new GlobItem(ITEM_CHAR, CHAR_SLASH)], run])
        return advance(end, 1)
      }
      // Quoted text does not end a globstar; what comes after it does.
      const after: i32 = this.beyond(end)
      const past: i32 = this.at(after)
      const closes: boolean = braces > 0 && (past === CHAR_COMMA || past === CHAR_BRACE_CLOSE)
      // Of the groups, picomatch reads only an `@(` as the end of a globstar.
      const once: boolean =
        past === CHAR_AT &&
        this.at(advance(after, 1)) === CHAR_OPEN &&
        this.at(advance(after, 2)) !== CHAR_QUESTION
      if (
        past === -1 ||
        past === CHAR_SLASH ||
        past === CHAR_CLOSE ||
        past === CHAR_BRACE ||
        (past === CHAR_OPEN && after > end) ||
        once ||
        closes
      ) {
        this.guard(items, prev, false)
        pushItem(items, ITEM_GLOBSTAR)
        return end
      }
    }
    this.guard(items, prev, difference(end, i) === 1 && this.at(end) !== CHAR_STAR)
    pushItem(items, ITEM_STAR)
    return end
  }

  /** What keeps a star at the start of a segment off `.` and `..`. */
  guard(items: GlobItem[], prev: GlobAfter, nonempty: boolean): void {
    if ((prev !== GlobAfter.Start || this.bangs) && prev !== GlobAfter.Slash && prev !== GlobAfter.Dot) {
      return
    }
    pushItem(items, prev === GlobAfter.Dot ? ITEM_NODOTSLASH : ITEM_NODOTS)
    if (nonempty) {
      pushItem(items, ITEM_NONEMPTY)
    }
  }

  /**
   * The alternatives of `codes[from..to)`, which follows `before`. `braces` and
   * `parens` count the groups around it.
   */
  parse(from: i32, to: i32, before: GlobAfter, braces: i32, parens: i32, depth: i32): GlobItem[][] {
    const alts: GlobItem[][] = []
    if (depth > GLOB_MAX_DEPTH) {
      this.table.fail(GLOB_TOO_DEEP)
      return alts
    }
    let items: GlobItem[] = []
    let prev: GlobAfter = before
    let prev2: GlobAfter = GlobAfter.Start
    // Quotes stand at the start, so a wildcard behind them needs no guard.
    let led: boolean = false
    let i: i32 = from
    while (i < to && this.table.error === "") {
      if (this.dropped(i)) {
        i += 1
        continue
      }
      const c: i32 = this.at(i)
      const next: i32 = this.at(i + 1)
      let now: GlobAfter = GlobAfter.Text
      const shut: i32 = isExtglobType(c) && next === CHAR_OPEN ? slotOf(this.close, i + 1, -1) : -1
      const classed: i32 = c === CHAR_BRACKET ? this.classEnd(i) : -1
      if (
        shut > 0 &&
        (this.at(advance(i, 2)) !== CHAR_QUESTION || (c === CHAR_BANG && !isLook(this.at(advance(i, 3))))) &&
        !(c === CHAR_QUESTION && prev === GlobAfter.Open)
      ) {
        // Something has to be there when the pattern opens with a group that
        // could match nothing.
        if (prev === GlobAfter.Start && c !== CHAR_AT && !(led && lastKind(items) >= 0)) {
          pushItem(items, ITEM_NONEMPTY)
        }
        const inner: GlobItem[][] = this.parse(
          advance(i, 2),
          shut,
          GlobAfter.Open,
          braces,
          advance(parens, 1),
          advance(depth, 1)
        )
        if (c === CHAR_BANG) {
          items.push(this.negation(i + 1, shut, inner, depth))
        } else {
          pushGroup(items, groupKind(c), inner)
        }
        now = GlobAfter.Close
        i = advance(shut, 1)
      } else if (c === CHAR_BACKSLASH) {
        i = this.escape(items, i)
      } else if (c === CHAR_QUOTE && slotOf(this.close, i, -1) > 0) {
        const end: i32 = slotOf(this.close, i, -1)
        const escaped: boolean = this.quoted(items, i + 1, end)
        i = advance(end, 1)
        if (!escaped) {
          // Quoted text belongs to the piece before it, as `/""**` shows.
          led = led || prev === GlobAfter.Start
          continue
        }
      } else if (classed > 0) {
        this.bracket(items, i, classed)
        now = GlobAfter.Bracket
        i = classed
      } else if (c === CHAR_OPEN && slotOf(this.close, i, -1) > 0) {
        const end: i32 = slotOf(this.close, i, -1)
        pushGroup(
          items,
          ITEM_ONCE,
          this.parse(advance(i, 1), end, GlobAfter.Open, braces, advance(parens, 1), advance(depth, 1))
        )
        now = GlobAfter.Close
        i = advance(end, 1)
      } else if (c === CHAR_BRACE && slotOf(this.close, i, -1) > 0) {
        const end: i32 = slotOf(this.close, i, -1)
        const kind: i32 = slotOf(this.split, i, 0)
        if (kind >= 2) {
          this.range(items, i + 1, end)
        } else {
          const inner: GlobItem[][] = this.parse(
            advance(i, 1),
            end,
            GlobAfter.BraceOpen,
            advance(braces, 1),
            parens,
            advance(depth, 1)
          )
          if (kind === 0) {
            pushChar(items, CHAR_BRACE)
          }
          pushGroup(items, ITEM_ONCE, inner)
          if (kind === 0) {
            pushChar(items, CHAR_BRACE_CLOSE)
          }
        }
        now = GlobAfter.BraceClose
        i = advance(end, 1)
      } else if (c === CHAR_PIPE || (c === CHAR_COMMA && before === GlobAfter.BraceOpen)) {
        alts.push(items)
        items = []
        now = c === CHAR_PIPE ? GlobAfter.Text : GlobAfter.Comma
        i += 1
      } else if (c === CHAR_STAR) {
        const start: i32 = i
        // Empty quotes lead a `*` but not a `**`.
        const open: boolean = led && (lastKind(items) >= 0 || next !== CHAR_STAR)
        i = this.stars(items, i, open && prev === GlobAfter.Start ? GlobAfter.Text : prev, prev2, braces)
        now = GlobAfter.Star
        const last: i32 = this.at(difference(i, 1))
        if (last === CHAR_SLASH) {
          prev = GlobAfter.Globstar
          now = GlobAfter.Slash
        } else if (difference(i, start) >= 2 && lastKind(items) !== ITEM_STAR) {
          now = GlobAfter.Globstar
        }
      } else if (c === CHAR_QUESTION) {
        if (prev === GlobAfter.Open) {
          pushChar(items, c)
        } else if (prev === GlobAfter.Close) {
          this.quantify(items, false)
        } else {
          pushItem(items, ITEM_ANY)
        }
        i += 1
      } else if (
        c === CHAR_PLUS &&
        prev !== GlobAfter.Open &&
        (parens > 0 ||
          prev === GlobAfter.Bracket ||
          prev === GlobAfter.Close ||
          prev === GlobAfter.BraceOpen ||
          prev === GlobAfter.BraceClose)
      ) {
        this.quantify(items, true)
        i += 1
      } else {
        pushChar(items, c)
        if (c === CHAR_SLASH) {
          now = GlobAfter.Slash
        } else if (c === CHAR_COMMA) {
          now = GlobAfter.Comma
        } else if (c === CHAR_DOT) {
          const opens: boolean =
            braces > 0 || parens > 0 || prev === GlobAfter.Start || prev === GlobAfter.Slash
          now = opens ? GlobAfter.Dot : GlobAfter.Text
        } else if (c === CHAR_CLOSE) {
          now = GlobAfter.Close
        }
        i += 1
      }
      prev2 = prev
      prev = now
    }
    if (depth === 0 && to === this.size() && (prev === GlobAfter.Star || prev === GlobAfter.Bracket)) {
      pushSlash(items)
    }
    alts.push(items)
    return alts
  }

  /** The quoted text `codes[from..to)`; answers whether an escape is in it. */
  quoted(items: GlobItem[], from: i32, to: i32): boolean {
    let escaped: boolean = false
    let i: i32 = from
    while (i < to) {
      if (this.at(i) === CHAR_BACKSLASH && !this.dropped(i)) {
        escaped = true
        i = this.escape(items, i)
      } else {
        i = advance(i, this.dropped(i) ? 1 : 0)
        pushChar(items, this.at(i))
        i = advance(i, 1)
      }
    }
    return escaped
  }

  /** A run of backslashes from `i`, and the character it escapes. */
  escape(items: GlobItem[], i: i32): i32 {
    let end: i32 = i
    while (this.at(end) === CHAR_BACKSLASH) {
      end = advance(end, 1)
    }
    const run: i32 = difference(end, i)
    if (run >= 4) {
      pushChar(items, CHAR_BACKSLASH)
      if ((run & 1) === 0) {
        return end
      }
    } else if (run >= 2) {
      pushChar(items, CHAR_BACKSLASH)
      return advance(i, 2)
    }
    if (end >= this.size()) {
      if (run < 4) {
        pushChar(items, CHAR_BACKSLASH)
      }
      return end
    }
    pushChar(items, this.at(end))
    return end + 1
  }

  /**
   * The short forms its dialect compiles on their own: one of eight bases, and
   * any number of `.word`s after it. Null for a pattern that is not one.
   */
  shortForm(text: string): GlobItem[] | null {
    let base: string = text
    let items: GlobItem[] = []
    while (true) {
      items = []
      if (pushBase(items, base)) {
        break
      }
      let k: i32 = toI32(base.length) - 1
      while (k >= 0 && isWordCode(byteAt(base, k))) {
        k -= 1
      }
      if (k <= 0 || k === toI32(base.length) - 1 || byteAt(base, k) !== CHAR_DOT) {
        return null
      }
      base = base.substring(0, k)
    }
    pushText(items, text.substring(toI32(base.length)))
    pushSlash(items)
    return items
  }

  /** A pattern with no slash, bracket or quote, which gets no guards at all. */
  plain(): GlobItem[] {
    const items: GlobItem[] = []
    let i: i32 = 0
    while (i < this.size()) {
      const c: i32 = this.at(i)
      if (c === CHAR_BACKSLASH) {
        i = this.escape(items, i)
      } else {
        if (c === CHAR_QUESTION) {
          pushItem(items, ITEM_ANY)
        } else if (c !== CHAR_STAR) {
          pushChar(items, c)
        } else if (lastKind(items) !== ITEM_STAR) {
          pushItem(items, ITEM_STAR)
        }
        i += 1
      }
    }
    return items
  }

  /** Whether `plain` applies. */
  isPlain(): boolean {
    if (this.at(0) === CHAR_STAR || this.at(0) === CHAR_BANG) {
      return false
    }
    for (const c of this.codes) {
      if (
        c === CHAR_SLASH ||
        c === CHAR_OPEN ||
        c === CHAR_CLOSE ||
        c === CHAR_BRACKET ||
        c === CHAR_BRACKET_CLOSE ||
        c === CHAR_BRACE ||
        c === CHAR_BRACE_CLOSE ||
        c === CHAR_QUOTE
      ) {
        return false
      }
    }
    return true
  }
}

/** The kind of the last item, or -1. */
const lastKind = (items: GlobItem[]): i32 => {
  const n: i32 = toI32(items.length) - 1
  if (n < 0 || n >= toI32(items.length)) {
    return -1
  }
  return items[n].kind
}

const isWordCode = (c: i32): boolean => isLetter(c) || isDigit(c) || c === 0x5f

/** Whether a character in a class makes it more than a list of characters. */
const isSpecial = (c: i32): boolean => isOneOf("-*+?.^{$}(|)[]", c)

const groupKind = (c: i32): i32 => {
  if (c === CHAR_QUESTION) {
    return ITEM_OPTIONAL
  }
  if (c === CHAR_STAR) {
    return ITEM_REPEAT
  }
  return c === CHAR_PLUS ? ITEM_PLUS : ITEM_ONCE
}

const pushSlash = (items: GlobItem[]): void => {
  pushGroup(items, ITEM_OPTIONAL, [[new GlobItem(ITEM_CHAR, CHAR_SLASH)]])
}

/** Pushes one of the eight short forms, or answers false. */
const pushBase = (items: GlobItem[], base: string): boolean => {
  let form: string = base
  if (form === "**/*" || form === "**/*.*" || form === "**/.*") {
    const run: GlobItem[] = [new GlobItem(ITEM_GLOBSTAR, 0), new GlobItem(ITEM_CHAR, CHAR_SLASH)]
    pushGroup(items, ITEM_OPTIONAL, [run])
    form = form.substring(3)
  }
  if (form === "**") {
    pushItem(items, ITEM_GLOBSTAR)
    return true
  }
  if (form === ".*") {
    pushChar(items, CHAR_DOT)
  } else if (form === "*" || form === "*.*" || form === "*/*") {
    pushItem(items, ITEM_NODOTS)
  } else {
    return false
  }
  if (form === "*.*") {
    pushItem(items, ITEM_STAR)
    pushChar(items, CHAR_DOT)
  } else if (form === "*/*") {
    pushItem(items, ITEM_STAR)
    pushChar(items, CHAR_SLASH)
    pushItem(items, ITEM_NONEMPTY)
    pushItem(items, ITEM_NODOTS)
    pushItem(items, ITEM_STAR)
    return true
  }
  pushItem(items, ITEM_NONEMPTY)
  pushItem(items, ITEM_STAR)
  return true
}

/** `a[i]`, or 0 outside the array. */
const longOf = (a: u64[], i: i32): u64 => {
  if (i < 0 || i >= toI32(a.length)) {
    return toU64(0)
  }
  return a[i]
}

/** Whether `value` is a whole number of steps from `from`. */
const isOnStep = (value: u64, from: u64, step: u64): boolean =>
  step > toU64(0) && (value > from ? value - from : from - value) % step === toU64(0)

/**
 * What `GlobOp.TailIn` answers before `c`, for the tail whose state is `tail`:
 * its own state is the one after.
 */
const tailAt = (prev: i32[], tail: i32, c: i32): i32 => {
  if (c < 0) {
    return 1
  }
  return slotOf(prev, c === CHAR_SLASH ? tail : advance(tail, 1), 0)
}

// The nodes of a minimatch pattern once its braces are read: a graph whose
// every path to `NODE_END` is one word of the brace expansion. A node is made
// after the ones it leads to, so its index is higher than theirs.
const NODE_END: i32 = 0
const NODE_CHAR: i32 = 1
/** Any one of a list of nodes. */
const NODE_FORK: i32 = 2
/** A number of a `{x..y}`. */
const NODE_NUMBER: i32 = 3

// What stands between two commas, or two dots, of a pair of braces.
const BRACES_SET: i32 = 0
const BRACES_NUMBERS: i32 = 1
const BRACES_LETTERS: i32 = 2
/** A set of one, `{{a,b}}`, whose braces are text. */
const BRACES_KEPT: i32 = 3

// Marks a character that brace expansion took from behind a backslash.
const LITERAL: i32 = 0x1000000
const CODE_MASK: i32 = 0xffffff

// Where in a path segment a node is read. A word can reach one node in several
// of these, and each gets states of its own. They are ordered so that a node's
// role continues only into lower roles of the same node.
const ROLE_MID: i32 = 0
/** The start of the pattern, and of any other segment. */
const ROLE_START0: i32 = 1
const ROLE_START: i32 = 2
/** At a segment's start or inside it, after a character `WAITING` lists. */
const ROLE_START_WAIT: i32 = 3
const ROLE_MID_WAIT: i32 = 9
/** After a `**` that starts its segment. */
const ROLE_STARS: i32 = 15
const ROLES: i32 = 16
// The roles come in three layers. For `matchBase` a word without a slash is
// tried on the last segment alone: the second layer refuses a word with a slash,
// and the third one without.
const LAYER_FLAT: i32 = 16
const LAYER_DEEP: i32 = 32
// Then the roles of what follows a `!(...)`, looked at without being read: in
// the middle of the segment, at once after the group, and waiting.
const ROLE_AHEAD: i32 = 48
const ROLE_AHEAD_END: i32 = 49
const ROLE_AHEAD_WAIT: i32 = 50
const ALL_ROLES: i32 = 56

// The characters whose meaning the next one decides.
const WAITING: readonly i32[] = [CHAR_QUESTION, CHAR_STAR, CHAR_PLUS, CHAR_AT, CHAR_BANG, CHAR_BACKSLASH]
const WAIT_STAR: i32 = 1

/** The index of the `]` that closes the class whose text starts at `from`, or -1. */
const classClose = (codes: i32[], from: i32, to: i32): i32 => {
  let i: i32 = from
  while (i < to) {
    const c: i32 = slotOf(codes, i, 0)
    if (c === CHAR_BRACKET_CLOSE && i > from) {
      return i
    }
    i = advance(i, c === CHAR_BACKSLASH ? 2 : 1)
  }
  return -1
}

/** The index of the `)` that closes the extglob whose text starts at `from`, or -1. */
const groupClose = (codes: i32[], from: i32, to: i32): i32 => {
  let depth: i32 = 1
  let i: i32 = from
  while (i < to) {
    const c: i32 = slotOf(codes, i, 0)
    if (c === CHAR_BACKSLASH) {
      i = advance(i, 1)
    } else if (c === CHAR_BRACKET) {
      i = classClose(codes, advance(i, 1), to)
      if (i < 0) {
        return -1
      }
    } else if (isExtglobType(c) && slotOf(codes, advance(i, 1), 0) === CHAR_OPEN) {
      depth = advance(depth, 1)
      i = advance(i, 1)
    } else if (c === CHAR_CLOSE) {
      depth = difference(depth, 1)
      if (depth <= 0) {
        return i
      }
    }
    i = advance(i, 1)
  }
  return -1
}

/** Whether minimatch keeps the backslash before `c` inside a class. */
const isRegexSpecial = (c: i32): boolean => isOneOf("().*{}+?[]^$\\!", c)

/** Reads a minimatch pattern into a `GlobTable`. */
class GlobMini {
  table: GlobTable
  /** The pattern, a character that was escaped from the braces with `LITERAL`. */
  units: i32[]
  kind: i32[]
  /** The character, the number range, or where in `targets` a fork starts. */
  value: i32[]
  /** The node after this one, or how many ways a fork has. */
  next: i32[]
  targets: i32[]
  /** For each node, whether more than one word leads on from it to a slash. */
  forked: boolean[]
  /** For each node, the last search that met it, and its place in that one. */
  met: i32[]
  place: i32[]
  searches: i32
  /** For each node and role 0, 1 once it is asked for, or its state plus 2. */
  built: i32[]
  /** What `spell` found: the text of each closed word, and the node after it. */
  words: i32[][]
  after: i32[]
  /** Whether some word ends before its bracket closes. */
  unclosed: boolean
  end: i32

  constructor(table: GlobTable) {
    this.table = table
    this.units = []
    this.kind = []
    this.value = []
    this.next = []
    this.targets = []
    this.forked = []
    this.met = []
    this.place = []
    this.searches = 0
    this.built = []
    this.words = []
    this.after = []
    this.unclosed = false
    this.end = 0
    this.node(NODE_END, 0, 0)
  }

  node(kind: i32, value: i32, next: i32): i32 {
    const n: i32 = toI32(this.kind.length)
    if (n >= GLOB_MAX_STATES) {
      this.table.tooLarge()
      return 0
    }
    this.kind.push(kind)
    this.value.push(value)
    this.next.push(next)
    this.forked.push(
      kind === NODE_FORK ||
        kind === NODE_NUMBER ||
        (kind === NODE_CHAR && value !== CHAR_SLASH && this.isForked(next))
    )
    this.met.push(toI32(0))
    this.place.push(toI32(0))
    return n
  }

  isForked(node: i32): boolean {
    return node >= 0 && node < toI32(this.forked.length) && this.forked[node]
  }

  unit(i: i32): i32 {
    return slotOf(this.units, i, 0)
  }

  /** The node of the pattern's start. */
  read(text: string): i32 {
    const codes: i32[] = codesOf(text)
    const n: i32 = toI32(codes.length)
    if (!this.hasBraces(codes)) {
      this.units = codes
      return this.text(0, n, 0)
    }
    let i: i32 = 0
    while (i < n) {
      const c: i32 = slotOf(codes, i, 0)
      const d: i32 = slotOf(codes, advance(i, 1), 0)
      const taken: boolean =
        c === CHAR_BACKSLASH &&
        (d === CHAR_BACKSLASH ||
          d === CHAR_BRACE ||
          d === CHAR_BRACE_CLOSE ||
          d === CHAR_COMMA ||
          d === CHAR_DOT)
      this.units.push(taken ? d | LITERAL : c)
      i = advance(i, taken ? 2 : 1)
    }
    // Only at the very start is `{}` text.
    const kept: i32 = this.unit(0) === CHAR_BRACE && this.unit(1) === CHAR_BRACE_CLOSE ? 2 : 0
    return this.text(0, kept, this.expand(kept, toI32(this.units.length), 0, 0))
  }

  /** Whether a `{` is ever followed by a `}`; without one no escape is read. */
  hasBraces(codes: i32[]): boolean {
    let open: boolean = false
    let shut: boolean = false
    for (const c of codes) {
      shut = shut || (open && c === CHAR_BRACE_CLOSE)
      open = open || c === CHAR_BRACE
    }
    return shut
  }

  /**
   * The nodes of `units[from..to)`, leading into `next`. What a `!(...)` may
   * not match depends on the one word that follows it, so after a `!` that may
   * open a group the words of the segment go apart.
   */
  text(from: i32, to: i32, next: i32): i32 {
    let at: i32 = next
    let i: i32 = to
    while (i > from) {
      i = difference(i, 1)
      const c: i32 = this.unit(i) & CODE_MASK
      if (c === CHAR_BANG && this.opens(at)) {
        at = this.apart(at)
      }
      at = this.node(NODE_CHAR, c, at)
    }
    return at
  }

  /** Marks `node` as met in this search; false when it was already. */
  meet(node: i32): boolean {
    if (slotOf(this.met, node, 0) === this.searches) {
      return false
    }
    putSlot(this.met, node, this.searches)
    return true
  }

  /** Whether the character at `node` is a `(` in some word. */
  opens(node: i32): boolean {
    this.searches = advance(this.searches, 1)
    this.meet(node)
    // A fork's ways were all made before it, so going down meets each once.
    let left: i32 = 1
    let at: i32 = node
    while (at >= 0 && left > 0) {
      if (slotOf(this.met, at, 0) === this.searches) {
        left -= 1
        const value: i32 = slotOf(this.value, at, 0)
        if (slotOf(this.kind, at, 0) === NODE_CHAR && value === CHAR_OPEN) {
          return true
        }
        if (slotOf(this.kind, at, 0) === NODE_FORK) {
          for (let i: i32 = 0; i < slotOf(this.next, at, 0); i = advance(i, 1)) {
            left = advance(left, this.meet(slotOf(this.targets, advance(value, i & 0xffff), 0)) ? 1 : 0)
          }
        }
      }
      at -= 1
    }
    return false
  }

  /** `node` again, as a fork of one unforked way per word up to a slash. */
  apart(node: i32): i32 {
    if (!this.isForked(node)) {
      return node
    }
    // The forked nodes that `node` leads to, each before those it leads to.
    this.searches = advance(this.searches, 1)
    this.meet(node)
    const order: i32[] = []
    let left: i32 = 1
    let at: i32 = node
    while (at >= 0 && left > 0) {
      if (slotOf(this.met, at, 0) === this.searches) {
        left -= 1
        order.push(at)
        const value: i32 = slotOf(this.value, at, 0)
        const next: i32 = slotOf(this.next, at, 0)
        if (slotOf(this.kind, at, 0) !== NODE_FORK) {
          left = advance(left, this.isForked(next) && this.meet(next) ? 1 : 0)
        } else {
          for (let i: i32 = 0; i < next; i = advance(i, 1)) {
            const way: i32 = slotOf(this.targets, advance(value, i & 0xffff), 0)
            left = advance(left, this.isForked(way) && this.meet(way) ? 1 : 0)
          }
        }
      }
      at -= 1
    }
    const lists: i32[][] = []
    while (order.length > 0 && this.table.error === "") {
      at = order[order.length - 1]
      dropCode(order)
      putSlot(this.place, at, toI32(lists.length))
      lists.push(this.waysOf(at, lists))
    }
    return this.fork(this.waysFrom(node, lists))
  }

  /** The unforked ways from `node`, one that `apart` has been through. */
  waysFrom(node: i32, lists: i32[][]): i32[] {
    const k: i32 = slotOf(this.place, node, 0)
    return this.isForked(node) && k >= 0 && k < toI32(lists.length) ? lists[k] : [node]
  }

  /** The unforked ways from the forked `node`, those after it being known. */
  waysOf(node: i32, lists: i32[][]): i32[] {
    const kind: i32 = slotOf(this.kind, node, 0)
    const value: i32 = slotOf(this.value, node, 0)
    const next: i32 = slotOf(this.next, node, 0)
    const ways: i32[] = []
    if (kind === NODE_FORK) {
      this.searches = advance(this.searches, 1)
      for (let i: i32 = 0; i < next; i = advance(i, 1)) {
        const way: i32 = slotOf(this.targets, advance(value, i), 0)
        const k: i32 = slotOf(this.place, way, 0)
        if (!this.isForked(way)) {
          if (this.meet(way)) {
            ways.push(way)
          }
        } else if (k >= 0 && k < toI32(lists.length)) {
          const further: i32[] = lists[k]
          for (let l: i32 = 0; l < toI32(further.length); l = advance(l, 1)) {
            if (this.meet(slotOf(further, l, 0))) {
              ways.push(slotOf(further, l, 0))
            }
          }
        }
      }
      return ways
    }
    const after: i32[] = this.waysFrom(next, lists)
    if (kind === NODE_CHAR) {
      for (let i: i32 = 0; i < toI32(after.length); i = advance(i, 1)) {
        ways.push(this.node(NODE_CHAR, value, slotOf(after, i, 0)))
      }
      return ways
    }
    const { ranges }: GlobTable = this.table
    const range: i32 = (value & 0xffff) * 4
    const last: u64 = longOf(ranges, range + 1)
    const step: u64 = longOf(ranges, range + 2)
    const width: i32 = toI32(longOf(ranges, range + 3) & toU64(0xff))
    let number: u64 = longOf(ranges, range)
    while (this.table.error === "") {
      for (let i: i32 = 0; i < toI32(after.length); i = advance(i, 1)) {
        ways.push(this.digits(number, width, slotOf(after, i, 0)))
      }
      if ((number < last ? last - number : number - last) < step) {
        break
      }
      number = number < last ? number + step : number - step
    }
    return ways
  }

  /** The nodes of a number of a range, its bias still on, before `next`. */
  digits(biased: u64, width: i32, next: i32): i32 {
    const minus: boolean = biased < GLOB_BIAS
    let rest: u64 = minus ? GLOB_BIAS - biased : biased - GLOB_BIAS
    let at: i32 = next
    let left: i32 = minus ? difference(width, 1) : width
    do {
      at = this.node(NODE_CHAR, 0x30 + toI32(rest % toU64(10)), at)
      rest = rest / toU64(10)
      left = difference(left, 1)
    } while (rest > toU64(0) || left > 0)
    return minus ? this.node(NODE_CHAR, CHAR_DASH, at) : at
  }

  /** For each `{` of `units[from..to)` its `}`, or -1, by index from `from`. */
  pairs(from: i32, to: i32): i32[] {
    const close: i32[] = []
    const open: i32[] = []
    let i: i32 = from
    while (i < to) {
      close.push(-1)
      if (this.unit(i) === CHAR_BRACE) {
        open.push(difference(i, from))
      } else if (this.unit(i) === CHAR_BRACE_CLOSE && open.length > 0) {
        putSlot(close, open[open.length - 1], i)
        dropCode(open)
      }
      i = advance(i, 1)
    }
    return close
  }

  /**
   * The nodes of `units[from..to)` with its braces read, leading into `next`.
   * Braces that hold neither a comma nor a range are text, and so is all that
   * follows them, unless a later `}` can close them over a comma.
   */
  expand(from: i32, to: i32, next: i32, depth: i32): i32 {
    if (depth > GLOB_MAX_DEPTH) {
      this.table.fail(GLOB_TOO_DEEP)
      return 0
    }
    let close: i32[] = this.pairs(from, to)
    const opens: i32[] = []
    const shuts: i32[] = []
    const kinds: i32[] = []
    let rewrites: i32 = 0
    let i: i32 = from
    while (i < to) {
      const shut: i32 = slotOf(close, difference(i, from), -1)
      if (shut < 0) {
        i = advance(i, 1)
        continue
      }
      if (
        i > from &&
        i > advance(slotOf(shuts, toI32(shuts.length) - 1, -1), 1) &&
        this.unit(difference(i, 1)) === CHAR_DOLLAR
      ) {
        break
      }
      const kind: i32 = this.bracesKind(advance(i, 1), shut, close, from)
      if (kind >= 0) {
        opens.push(i)
        shuts.push(shut)
        kinds.push(kind)
        i = advance(shut, 1)
      } else if (this.closesLater(shut, to)) {
        rewrites = advance(rewrites, 1)
        if (rewrites > 1000) {
          this.table.tooLarge()
          break
        }
        putSlot(this.units, shut, CHAR_BRACE_CLOSE | LITERAL)
        close = this.pairs(from, to)
        i = opens.length > 0 ? advance(slotOf(shuts, toI32(shuts.length) - 1, 0), 1) : from
      } else {
        break
      }
    }
    let at: i32 = next
    let right: i32 = to
    let k: i32 = toI32(opens.length)
    while (k > 0 && this.table.error === "") {
      k -= 1
      const shut: i32 = slotOf(shuts, k, 0)
      at = this.text(advance(shut, 1), right, at)
      right = slotOf(opens, k, 0)
      at = this.braces(advance(right, 1), shut, slotOf(kinds, k, 0), at, depth)
    }
    return this.text(from, right, at)
  }

  /** Whether a comma after `shut`, and a `}` after that, let the `{` go on. */
  closesLater(shut: i32, to: i32): boolean {
    let comma: boolean = false
    let i: i32 = advance(shut, 1)
    while (i < to) {
      if (comma && this.unit(i) === CHAR_BRACE_CLOSE) {
        return true
      }
      comma = comma || (this.unit(i) === CHAR_COMMA && this.unit(advance(i, 1)) !== CHAR_COMMA)
      i = advance(i, 1)
    }
    return false
  }

  /** What the braces around `units[from..to)` hold, or -1 when they are text. */
  bracesKind(from: i32, to: i32, close: i32[], base: i32): i32 {
    const ends: i32[] = this.rangeEnds(from, to)
    const n: i32 = toI32(ends.length)
    const stepped: boolean = n === 4 || (n === 6 && this.isNumber(slotOf(ends, 4, 0), slotOf(ends, 5, 0)))
    if (stepped) {
      const a: i32 = slotOf(ends, 0, 0)
      const b: i32 = slotOf(ends, 1, 0)
      const c: i32 = slotOf(ends, 2, 0)
      const d: i32 = slotOf(ends, 3, 0)
      if (this.isNumber(a, b) && this.isNumber(c, d)) {
        return BRACES_NUMBERS
      }
      if (
        difference(b, a) === 1 &&
        difference(d, c) === 1 &&
        isLetter(this.unit(a)) &&
        isLetter(this.unit(c))
      ) {
        return BRACES_LETTERS
      }
    }
    let comma: boolean = false
    let i: i32 = from
    while (i < to) {
      const inner: i32 = slotOf(close, difference(i, base), -1)
      if (inner < 0 && this.unit(i) === CHAR_COMMA) {
        return BRACES_SET
      }
      while (i < inner) {
        comma = comma || this.unit(i) === CHAR_COMMA
        i = advance(i, 1)
      }
      i = advance(i, 1)
    }
    return comma ? BRACES_KEPT : -1
  }

  /** Where the parts of `units[from..to)` between `..` start and end, four at most. */
  rangeEnds(from: i32, to: i32): i32[] {
    const ends: i32[] = [from]
    let i: i32 = from
    while (i < to && ends.length < 8) {
      if (this.unit(i) === CHAR_DOT && advance(i, 1) < to && this.unit(advance(i, 1)) === CHAR_DOT) {
        ends.push(i)
        i = advance(i, 1)
        ends.push(advance(i, 1))
      }
      i = advance(i, 1)
    }
    ends.push(to)
    return ends
  }

  isNumber(from: i32, to: i32): boolean {
    let i: i32 = advance(from, this.unit(from) === CHAR_DASH ? 1 : 0)
    if (i >= to) {
      return false
    }
    while (i < to) {
      if (!isDigit(this.unit(i))) {
        return false
      }
      i = advance(i, 1)
    }
    return true
  }

  /** The nodes of the braces around `units[from..to)`, leading into `next`. */
  braces(from: i32, to: i32, kind: i32, next: i32, depth: i32): i32 {
    if (kind === BRACES_NUMBERS) {
      return this.numbers(this.rangeEnds(from, to), next)
    }
    if (kind === BRACES_LETTERS) {
      return this.letters(this.rangeEnds(from, to), next)
    }
    const inner: i32 = advance(depth, 1)
    if (kind === BRACES_KEPT) {
      const shut: i32 = this.node(NODE_CHAR, CHAR_BRACE_CLOSE, next)
      return this.node(NODE_CHAR, CHAR_BRACE, this.expand(from, to, shut, inner))
    }
    const close: i32[] = this.pairs(from, to)
    const ways: i32[] = []
    let start: i32 = from
    let i: i32 = from
    while (i < to && this.table.error === "") {
      const shut: i32 = slotOf(close, difference(i, from), -1)
      if (shut > i) {
        i = shut
      } else if (this.unit(i) === CHAR_COMMA) {
        ways.push(this.expand(start, i, next, inner))
        start = advance(i, 1)
      }
      i = advance(i, 1)
    }
    ways.push(this.expand(start, to, next, inner))
    return this.fork(ways)
  }

  fork(ways: i32[]): i32 {
    const at: i32 = toI32(this.targets.length)
    appendAll(this.targets, ways)
    return this.node(NODE_FORK, at, toI32(ways.length))
  }

  /** The number `units[from..to)` writes, plus `GLOB_BIAS`. */
  biased(from: i32, to: i32): u64 {
    const minus: boolean = this.unit(from) === CHAR_DASH
    let value: u64 = toU64(0)
    let i: i32 = advance(from, minus ? 1 : 0)
    while (i < to) {
      value = value * toU64(10) + toU64(this.unit(i) & 0xf)
      if (value > GLOB_LONGEST) {
        this.table.tooLarge()
        return GLOB_BIAS
      }
      i = advance(i, 1)
    }
    return minus ? GLOB_BIAS - value : GLOB_BIAS + value
  }

  /** The step a sequence with these parts takes, at least 1. */
  stepOf(ends: i32[]): u64 {
    if (ends.length < 6) {
      return toU64(1)
    }
    const step: u64 = this.biased(slotOf(ends, 4, 0), slotOf(ends, 5, 0))
    const size: u64 = step > GLOB_BIAS ? step - GLOB_BIAS : GLOB_BIAS - step
    return size > toU64(0) ? size : toU64(1)
  }

  numbers(ends: i32[], next: i32): i32 {
    let padded: boolean = false
    let k: i32 = 0
    while (k < toI32(ends.length)) {
      const sign: i32 = this.unit(slotOf(ends, k, 0)) === CHAR_DASH ? 1 : 0
      const digit: i32 = advance(slotOf(ends, k, 0), sign)
      padded = padded || (this.unit(digit) === 0x30 && advance(digit, 1) < slotOf(ends, advance(k, 1), 0))
      k = advance(k, 2)
    }
    const first: i32 = difference(slotOf(ends, 1, 0), slotOf(ends, 0, 0))
    const second: i32 = difference(slotOf(ends, 3, 0), slotOf(ends, 2, 0))
    const width: i32 = first > second ? first : second
    if (width >= GLOB_NUMBER_WIDTH) {
      this.table.tooLarge()
      return 0
    }
    const { ranges }: GlobTable = this.table
    const id: i32 = toI32(ranges.length) / 4
    ranges.push(this.biased(slotOf(ends, 0, 0), slotOf(ends, 1, 0)))
    ranges.push(this.biased(slotOf(ends, 2, 0), slotOf(ends, 3, 0)))
    ranges.push(this.stepOf(ends))
    ranges.push(padded ? toU64(width & 0xff) : toU64(0))
    return this.node(NODE_NUMBER, id, next)
  }

  letters(ends: i32[], next: i32): i32 {
    const from: i32 = this.unit(slotOf(ends, 0, 0)) & 0x7f
    const to: i32 = this.unit(slotOf(ends, 2, 0)) & 0x7f
    const step: u64 = this.stepOf(ends)
    const by: i32 = step < toU64(0x7f) ? toI32(step & toU64(0x7f)) : 0x7f
    const ways: i32[] = []
    let c: i32 = from
    while (from <= to ? c <= to : c >= to) {
      // The one character between the letters that brace expansion drops.
      ways.push(c === CHAR_BACKSLASH ? next : this.node(NODE_CHAR, c, next))
      c = from <= to ? advance(c, by) : difference(c, by)
      if (by === 0 || c < 0) {
        break
      }
    }
    return this.fork(ways)
  }

  /** The state for reading `node` in `role`: asked for in the dry pass, then built. */
  ref(node: i32, role: i32): i32 {
    const key: i32 = advance((node & 0xffff) * ALL_ROLES, role)
    const at: i32 = slotOf(this.built, key, 0)
    if (this.table.dry) {
      putSlot(this.built, key, 1)
      return 0
    }
    return at > 1 ? at - 2 : 0
  }

  /**
   * Builds the states of the nodes. The first pass goes down from `roots`, the
   * roles the pattern's first node is read in, to find which others are
   * reached; the second one builds just those, from the end up.
   */
  build(entry: i32, roots: i32[]): void {
    const { table }: GlobMini = this
    const count: i32 = toI32(this.kind.length)
    this.built = zeros((count & 0xffff) * ALL_ROLES)
    table.dry = true
    for (const role of roots) {
      this.ref(entry, role)
    }
    let node: i32 = count
    while (node > 0 && table.error === "") {
      node -= 1
      let role: i32 = ALL_ROLES
      while (role > 0) {
        role -= 1
        if (slotOf(this.built, advance((node & 0xffff) * ALL_ROLES, role), 0) === 1) {
          this.step(node, role)
        }
      }
    }
    table.dry = false
    table.classes = []
    table.spans = []
    table.spelled = 0
    this.end = table.state(GlobOp.End, 0, 0)
    while (node < count && table.error === "") {
      let role: i32 = 0
      while (role < ALL_ROLES) {
        const key: i32 = advance((node & 0xffff) * ALL_ROLES, role)
        if (slotOf(this.built, key, 0) === 1) {
          putSlot(this.built, key, advance(this.step(node, role), 2))
        }
        role += 1
      }
      node = advance(node, 1)
    }
  }

  /** The state that reads `node` in `role`. */
  step(node: i32, role: i32): i32 {
    const { table }: GlobMini = this
    const kind: i32 = slotOf(this.kind, node, 0)
    const value: i32 = slotOf(this.value, node, 0)
    const next: i32 = slotOf(this.next, node, 0)
    if (kind === NODE_FORK) {
      let at: i32 = -1
      let i: i32 = 0
      while (i < next) {
        const way: i32 = this.ref(slotOf(this.targets, advance(value, i & 0xffff), 0), role)
        at = table.either(at, way)
        i = advance(i, 1)
      }
      return at < 0 ? STATE_FAIL : at
    }
    if (role >= ROLE_AHEAD) {
      const over: boolean = kind === NODE_END || value === CHAR_SLASH
      if (role < ROLE_AHEAD_WAIT) {
        if (over) {
          return role === ROLE_AHEAD ? STATE_TRUE : table.state(GlobOp.Segend, 0, 0)
        }
        return this.start(node, ROLE_AHEAD, false)
      }
      return this.waited(node, role - ROLE_AHEAD_WAIT, ROLE_AHEAD, false)
    }
    const own: i32 = role & (ROLES - 1)
    const mid: i32 = role - own
    if (own === ROLE_STARS) {
      return this.stars(node, mid)
    }
    if (own >= ROLE_MID_WAIT) {
      return this.waited(node, own - ROLE_MID_WAIT, mid, false)
    }
    if (own >= ROLE_START_WAIT) {
      return this.waited(node, own - ROLE_START_WAIT, mid, true)
    }
    if (kind === NODE_END) {
      return own === ROLE_START0 || mid === LAYER_DEEP ? STATE_FAIL : this.end
    }
    if (kind === NODE_CHAR && value === CHAR_SLASH) {
      if (mid === LAYER_FLAT) {
        return STATE_FAIL
      }
      if (own === ROLE_START) {
        return this.ref(next, role)
      }
      return table.state(GlobOp.Char, this.ref(next, ROLE_START), CHAR_SLASH)
    }
    return this.start(node, mid, own !== ROLE_MID)
  }

  /** The state for a node that no character before it is waiting on. */
  start(node: i32, mid: i32, first: boolean): i32 {
    const { table }: GlobMini = this
    const value: i32 = slotOf(this.value, node, 0)
    const next: i32 = slotOf(this.next, node, 0)
    if (slotOf(this.kind, node, 0) === NODE_NUMBER) {
      return table.state(GlobOp.Range, this.ref(next, mid), value)
    }
    const wait: i32 = toI32(WAITING.indexOf(value))
    if (wait >= 0) {
      if (mid === ROLE_AHEAD) {
        return this.ref(next, advance(ROLE_AHEAD_WAIT, wait))
      }
      return this.ref(next, advance(advance(mid, first ? ROLE_START_WAIT : ROLE_MID_WAIT), wait))
    }
    return value === CHAR_BRACKET
      ? this.bracket(next, mid, first)
      : table.state(GlobOp.Char, this.ref(next, mid), value)
  }

  /** The state for the node after the character `WAITING[wait]`. */
  waited(node: i32, wait: i32, mid: i32, first: boolean): i32 {
    const { table }: GlobMini = this
    const kind: i32 = slotOf(this.kind, node, 0)
    const value: i32 = slotOf(this.value, node, 0)
    const next: i32 = slotOf(this.next, node, 0)
    const type: i32 = slotOf(WAITING, wait, CHAR_BACKSLASH)
    if (type === CHAR_BACKSLASH) {
      return kind === NODE_CHAR && value !== CHAR_SLASH
        ? table.state(GlobOp.Char, this.ref(next, mid), value)
        : table.state(GlobOp.Char, this.ref(node, mid), CHAR_BACKSLASH)
    }
    if (kind === NODE_CHAR && value === CHAR_OPEN) {
      return this.group(next, type, mid, first)
    }
    if (kind === NODE_CHAR && value === CHAR_STAR && wait === WAIT_STAR && first) {
      return this.ref(next, advance(mid, ROLE_STARS))
    }
    return this.plain(type, this.ref(node, mid), first)
  }

  /** The state for `type` where it opens no group. */
  plain(type: i32, next: i32, first: boolean): i32 {
    if (type === CHAR_STAR) {
      return this.guarded(this.table.state(GlobOp.Star, next, 0), first)
    }
    if (type === CHAR_QUESTION) {
      return this.guarded(this.table.state(GlobOp.Any, next, 0), first)
    }
    return this.table.state(GlobOp.Char, next, type)
  }

  /** `at`, behind what a segment that starts with a wildcard asks of its name. */
  guarded(at: i32, first: boolean): i32 {
    return first ? this.table.state(GlobOp.Nodot, this.table.state(GlobOp.Nonempty, at, 0), 0) : at
  }

  /** The state for the node after a `**` at a segment's start. */
  stars(node: i32, mid: i32): i32 {
    const { table }: GlobMini = this
    const kind: i32 = slotOf(this.kind, node, 0)
    if (kind === NODE_END) {
      if (mid === LAYER_DEEP) {
        return STATE_FAIL
      }
      const tail: i32 = table.state(GlobOp.Tail, 0, 0)
      table.state(GlobOp.TailIn, 0, 0)
      return tail
    }
    if (kind === NODE_CHAR && slotOf(this.value, node, 0) === CHAR_SLASH) {
      if (mid === LAYER_FLAT) {
        return STATE_FAIL
      }
      const rest: i32 = this.ref(slotOf(this.next, node, 0), ROLE_START)
      const skip: i32 = table.state(GlobOp.Skip, 0, 0)
      const at: i32 = table.state(GlobOp.Alt, rest, table.state(GlobOp.Nodot, skip, 0))
      if (!table.dry) {
        putSlot(table.a, skip, at)
      }
      return at
    }
    const rest: i32 = this.ref(node, advance(advance(mid, ROLE_MID_WAIT), WAIT_STAR))
    return this.guarded(table.state(GlobOp.Star, rest, 0), true)
  }

  /**
   * Reads every word from `node` on until its bracket closes, into `words` and
   * `after`. The words are spelled out, as one word's bracket can close where
   * another's does not.
   */
  spell(node: i32, group: boolean): void {
    this.words = []
    this.after = []
    this.unclosed = false
    const codes: i32[] = []
    const nodes: i32[] = [node]
    const lengths: i32[] = [0]
    while (nodes.length > 0 && lengths.length > 0 && this.table.error === "") {
      let n: i32 = nodes[nodes.length - 1]
      const kept: i32 = lengths[lengths.length - 1]
      dropCode(nodes)
      dropCode(lengths)
      while (toI32(codes.length) > kept) {
        dropCode(codes)
      }
      let open: boolean = true
      while (open) {
        open = this.spellOne(n, group, codes, nodes, lengths)
        n = slotOf(this.next, n, 0)
      }
    }
  }

  /** Reads one node of a word; false when the word goes no further. */
  spellOne(node: i32, group: boolean, codes: i32[], nodes: i32[], lengths: i32[]): boolean {
    const kind: i32 = slotOf(this.kind, node, 0)
    const value: i32 = slotOf(this.value, node, 0)
    const next: i32 = slotOf(this.next, node, 0)
    if (!this.table.charge(1)) {
      return false
    }
    if (kind === NODE_FORK) {
      let i: i32 = next
      while (i > 0) {
        i -= 1
        nodes.push(slotOf(this.targets, advance(value, i & 0xffff), 0))
        lengths.push(toI32(codes.length))
      }
      return false
    }
    if (kind === NODE_END || (kind === NODE_CHAR && value === CHAR_SLASH)) {
      this.unclosed = true
      return false
    }
    if (kind === NODE_NUMBER) {
      codes.push(~(value & 0xffff))
      return true
    }
    codes.push(value)
    const n: i32 = toI32(codes.length)
    const closed: boolean = group
      ? value === CHAR_CLOSE && groupClose(codes, 0, n) >= 0
      : value === CHAR_BRACKET_CLOSE && classClose(codes, 0, n) >= 0
    if (closed) {
      dropCode(codes)
      // Many words may share a long start, which each of them copies, so the
      // length of a word counts too. The first one's nodes were counted as they
      // were read.
      if (this.words.length > 0 && !this.table.charge(toI32(codes.length))) {
        return false
      }
      this.words.push(codes.map((c: i32): i32 => c))
      this.after.push(next)
    }
    return !closed
  }

  /** The class whose text is `codes[from..to)`, or -1 when it is none. */
  classOf(codes: i32[], from: i32, to: i32): i32 {
    const lead: i32 = slotOf(codes, from, 0)
    const negated: boolean = from < to && (lead === CHAR_BANG || lead === CHAR_CARET)
    const body: i32[] = []
    let i: i32 = advance(from, negated ? 1 : 0)
    while (i < to) {
      const c: i32 = slotOf(codes, i, 0)
      if (c < 0) {
        this.table.fail(GLOB_NUMBERS_IN_CLASS)
        return -1
      }
      i = advance(i, 1)
      if (c !== CHAR_BACKSLASH || isRegexSpecial(slotOf(codes, i, 0))) {
        body.push(c)
      }
      if (c === CHAR_BACKSLASH && i < to) {
        body.push(slotOf(codes, i, 0))
        i = advance(i, 1)
      }
    }
    return this.table.addClass(body, 0, toI32(body.length), negated, true)
  }

  /** The state for the node after a `[`. */
  bracket(node: i32, mid: i32, first: boolean): i32 {
    this.spell(node, false)
    const { words, after }: GlobMini = this
    let literal: boolean = this.unclosed
    let at: i32 = -1
    let k: i32 = 0
    for (const word of words) {
      const id: i32 = this.classOf(word, 0, toI32(word.length))
      if (id < 0) {
        literal = true
      } else {
        const next: i32 = this.ref(slotOf(after, k, 0), mid)
        const way: i32 = this.guarded(this.table.state(GlobOp.Class, next, id), first)
        at = this.table.either(at, way)
      }
      k = advance(k, 1)
    }
    if (literal) {
      const way: i32 = this.table.state(GlobOp.Char, this.ref(node, mid), CHAR_BRACKET)
      at = this.table.either(at, way)
    }
    return at < 0 ? STATE_FAIL : at
  }

  /** The state for the node after a `type` and its `(`. */
  group(node: i32, type: i32, mid: i32, first: boolean): i32 {
    const { table }: GlobMini = this
    this.spell(node, true)
    const { words, after, unclosed }: GlobMini = this
    let at: i32 = -1
    let k: i32 = 0
    for (const word of words) {
      const item: GlobItem = new GlobItem(type === CHAR_BANG ? ITEM_NOT : groupKind(type), 0)
      item.alts = this.parse(word, 0, toI32(word.length), 1, true)
      const then: i32 = slotOf(after, k, 0)
      const next: i32 = this.ref(then, mid)
      const look: i32 = holdsNot(item) ? this.ref(then, ROLE_AHEAD_END) : next
      const way: i32 = this.guarded(table.emitItem(item, next, look), first)
      at = table.either(at, way)
      k = advance(k, 1)
    }
    if (unclosed) {
      const way: i32 = this.plain(type, table.state(GlobOp.Char, this.ref(node, mid), CHAR_OPEN), first)
      at = table.either(at, way)
    }
    return at < 0 ? STATE_FAIL : at
  }

  /**
   * The items of `codes[from..to)`, a word's text inside a group. Only a
   * `grouped` text is split at its `|`.
   */
  parse(codes: i32[], from: i32, to: i32, depth: i32, grouped: boolean): GlobItem[][] {
    const alts: GlobItem[][] = []
    let items: GlobItem[] = []
    if (depth > GLOB_MAX_DEPTH) {
      this.table.fail(GLOB_TOO_DEEP)
      return alts
    }
    const inner: i32 = advance(depth, 1)
    let i: i32 = from
    while (i < to) {
      const c: i32 = slotOf(codes, i, 0)
      i = advance(i, 1)
      const d: i32 = i < to ? slotOf(codes, i, 0) : 0
      if (c < 0) {
        items.push(new GlobItem(ITEM_RANGE, ~c))
      } else if (c === CHAR_BACKSLASH && i < to && d >= 0) {
        pushChar(items, d)
        i = advance(i, 1)
      } else if (c === CHAR_PIPE && grouped) {
        alts.push(items)
        items = []
      } else if (c === CHAR_BRACKET) {
        const shut: i32 = classClose(codes, i, to)
        const id: i32 = shut < 0 ? -1 : this.classOf(codes, i, shut)
        if (id >= 0) {
          items.push(new GlobItem(ITEM_CLASS, id))
          i = advance(shut, 1)
        } else {
          pushChar(items, c)
        }
        if (id < 0 && shut >= 0) {
          // Text read again is no group, so it nests no deeper.
          for (const alt of this.parse(codes, i, shut, depth, false)) {
            appendAll(items, alt)
          }
          pushChar(items, CHAR_BRACKET_CLOSE)
          i = advance(shut, 1)
        }
      } else {
        const shut: i32 = isExtglobType(c) && d === CHAR_OPEN ? groupClose(codes, advance(i, 1), to) : -1
        if (shut >= 0) {
          const kind: i32 = c === CHAR_BANG ? ITEM_NOT : groupKind(c)
          pushGroup(items, kind, this.parse(codes, advance(i, 1), shut, inner, true))
          i = advance(shut, 1)
        } else if (c === CHAR_STAR) {
          pushItem(items, ITEM_STAR)
        } else if (c === CHAR_QUESTION) {
          pushItem(items, ITEM_ANY)
        } else {
          pushChar(items, c)
        }
      }
    }
    alts.push(items)
    return alts
  }
}

/** A compiled pattern. */
export class Glob {
  private table: GlobTable
  private root: i32
  /** The states tried on the last segment alone, or 0. */
  private baseRoot: i32
  private negated: boolean
  private minimatch: boolean
  private cur: i32[]
  private prev: i32[]
  /** For each loop head the position its body last came back to it at. */
  private mark: i32[]

  /** @internal Use `globCompile` or `minimatchCompile`. */
  constructor(table: GlobTable, root: i32, baseRoot: i32, negated: boolean, minimatch: boolean) {
    const n: i32 = toI32(table.op.length)
    this.table = table
    this.root = root
    this.baseRoot = baseRoot
    this.negated = negated
    this.minimatch = minimatch
    this.cur = zeros(n)
    this.prev = zeros(n)
    this.mark = zeros(n)
  }

  /**
   * Whether the pattern matches the whole of `path`, whose separator is `/`.
   * Time is linear in the length of `path`, and nothing is allocated.
   *
   * @param path - the path to test, as text: the file system is not read. One
   *   of 2^30 bytes or more matches nothing, not even a pattern with a `!`
   * @returns whether the path matches
   */
  matches(path: string): boolean {
    const found: boolean = this.run(path, false)
    return found !== this.negated && toI32(path.length) < GLOB_FAR
  }

  /**
   * Whether a path that starts with `prefix` might match, so that a walk can
   * leave out the directories where nothing does.
   *
   * @param prefix - a directory, with its trailing slash
   * @returns false only when no path that starts with `prefix` matches, of those
   *   a walk makes: without an empty segment, and without a slash at the end
   */
  viable(prefix: string): boolean {
    // `baseRoot` is `matchBase`, which looks for the last segment anywhere.
    return this.negated || this.baseRoot > 0 || this.run(prefix, true)
  }

  /** Whether `c` is in class `id`. */
  private inClass(id: i32, c: i32): boolean {
    const { classes, spans } = this.table
    const flags: i32 = slotOf(classes, (id & 0xffff) * 3 + 2, 0)
    if (c === CHAR_SLASH && (flags & 2) !== 0) {
      return false
    }
    let k: i32 = slotOf(classes, (id & 0xffff) * 3, 0)
    let left: i32 = slotOf(classes, (id & 0xffff) * 3 + 1, 0)
    while (left > 0) {
      if (c >= slotOf(spans, k, 0) && c <= slotOf(spans, advance(k, 1), 0)) {
        return (flags & 1) === 0
      }
      k = advance(k, 2)
      left -= 1
    }
    return (flags & 1) !== 0
  }

  /**
   * Whether a number of range `id` is written at `p` and accepted after it:
   * bit k of `accepts` is the answer k characters on. At most 30 are read.
   */
  private number(path: string, p: i32, c: i32, id: i32, accepts: i32): i32 {
    const minus: boolean = c === CHAR_DASH
    if (accepts === 0 || !(minus || isDigit(c))) {
      return 0
    }
    const from: u64 = longOf(this.table.ranges, (id & 0xffff) * 4)
    const to: u64 = longOf(this.table.ranges, (id & 0xffff) * 4 + 1)
    const step: u64 = longOf(this.table.ranges, (id & 0xffff) * 4 + 2)
    const width: i32 = toI32(longOf(this.table.ranges, (id & 0xffff) * 4 + 3) & toU64(0xff))
    const least: u64 = from < to ? from : to
    const most: u64 = from < to ? to : from
    let value: u64 = toU64(0)
    let digits: i32 = 0
    let k: i32 = minus ? 1 : 0
    const zero: boolean = byteAt(path, advance(p, k)) === 0x30
    while (k < 30) {
      const d: i32 = byteAt(path, advance(p, k))
      if (!isDigit(d) || value > GLOB_LONGEST) {
        return 0
      }
      value = value * toU64(10) + toU64(d & 0xf)
      k += 1
      digits = advance(digits, 1)
      const signed: u64 = minus ? GLOB_BIAS - value : GLOB_BIAS + value
      // Written the one way the range writes it.
      const spelled: boolean =
        (!zero || digits === 1 || k === width) && k >= width && !(minus && value === toU64(0))
      if (
        ((accepts >> k) & 1) === 1 &&
        spelled &&
        signed >= least &&
        signed <= most &&
        isOnStep(signed, from, step)
      ) {
        return 1
      }
    }
    return 0
  }

  private run(path: string, partial: boolean): boolean {
    const n: i32 = toI32(path.length)
    if (n >= GLOB_FAR) {
      return false
    }
    let k: i32 = 0
    while (k < toI32(this.mark.length)) {
      putSlot(this.mark, k, -1)
      putSlot(this.cur, k, 0)
      putSlot(this.prev, k, 0)
      k += 1
    }
    let base: i32 = -1
    if (this.baseRoot > 0) {
      base = n
      while (byteAt(path, difference(base, 1)) === CHAR_SLASH) {
        base = difference(base, 1)
      }
      while (base > 0 && byteAt(path, base - 1) !== CHAR_SLASH) {
        base -= 1
      }
    }
    let found: boolean = false
    let p: i32 = n
    let c: i32 = -1
    let after: i32 = -1
    while (true) {
      // minimatch reads a run of slashes as one, so the first of them stands
      // where the last does.
      if (!(this.minimatch && c === CHAR_SLASH && after === CHAR_SLASH)) {
        this.sweep(path, p, c, partial)
        if (p === base && (slotOf(this.cur, this.baseRoot, 0) & 1) === 1) {
          found = true
        }
      }
      if (p <= 0) {
        break
      }
      after = c
      const before: i32 = decodeBefore(path, p)
      const width: i32 = before & 7
      c = before >> 3
      // Its own statement: `nish --emit-ts` writes `p = p - width > 0 ? ...`
      // for a conditional on the right of a `-=` (tests/glob/check.js runs it).
      const step: i32 = width > 0 ? width : 1
      p -= step
      if (!(this.minimatch && c === CHAR_SLASH && after === CHAR_SLASH)) {
        const swap: i32[] = this.cur
        this.cur = this.prev
        this.prev = swap
      }
    }
    return found || (slotOf(this.cur, this.root, 0) & 1) === 1
  }

  /**
   * Fills `cur` for position `p`, where the character is `c`, or -1 at the end
   * of the path.
   */
  private sweep(path: string, p: i32, c: i32, partial: boolean): void {
    const { op, a: as, b: bs } = this.table
    const { cur, prev } = this
    const end: boolean = c < 0
    // In partial mode the path goes on past its end in every way at once.
    const more: boolean = end && partial
    const segment: boolean = end || c === CHAR_SLASH
    // What a state that reads a character answers when it cannot read `c`.
    const unknown: i32 = more ? 1 : 0
    let q: i32 = 0
    while (q < toI32(op.length) && q < toI32(as.length) && q < toI32(bs.length) && q >= 0) {
      const a: i32 = as[q]
      const b: i32 = bs[q]
      let v: i32 = 0
      switch (op[q]) {
        case GlobOp.True:
          v = 1
          break
        case GlobOp.End:
          v =
            (end && !partial) || (this.minimatch && c === CHAR_SLASH && p === toI32(path.length) - 1) ? 1 : 0
          break
        case GlobOp.Char:
          v = more || c !== b ? unknown : slotOf(prev, a, 0) & 1
          break
        case GlobOp.Any:
          v = more || segment ? unknown : slotOf(prev, a, 0) & 1
          break
        case GlobOp.Class:
          v = more || end || !this.inClass(b, c) ? unknown : slotOf(prev, a, 0) & 1
          break
        case GlobOp.Star:
          v = more ? 1 : (slotOf(cur, a, 0) & 1) | (segment ? 0 : slotOf(prev, q, 0) & 1)
          break
        case GlobOp.Alt:
          v = (slotOf(cur, a, 0) | slotOf(cur, b, 0)) & 1
          break
        case GlobOp.Andnot:
          v = slotOf(cur, a, 0) & 1 & (partial ? 1 : (slotOf(cur, b, 0) & 1) ^ 1)
          break
        case GlobOp.Loop:
          v = (slotOf(cur, a, 0) & 1) | (slotOf(this.mark, q, -1) === p ? 1 : 0)
          break
        case GlobOp.Loopback:
          if ((slotOf(cur, b, 0) & 1) === 1 && (slotOf(cur, a, 0) & 1) === 0) {
            // The body reaches the head without the head being reachable on
            // its own: what is built on the head is computed once more.
            putSlot(this.mark, a, p)
            q = a
            continue
          }
          break
        case GlobOp.Nodot:
          v = c === CHAR_DOT ? 0 : slotOf(cur, a, 0) & 1
          break
        case GlobOp.Nonempty:
          v = more || !(end || (b === 0 && c === CHAR_SLASH)) ? slotOf(cur, a, 0) & 1 : 0
          break
        case GlobOp.Nodots:
          v = c === CHAR_DOT && dotsAt(path, p) ? 0 : slotOf(cur, a, 0) & 1
          break
        case GlobOp.Nodotslash: {
          const next: i32 = c === CHAR_DOT ? byteAt(path, advance(p, 1)) : c
          v = !more && (next === -1 || next === CHAR_SLASH) ? 0 : slotOf(cur, a, 0) & 1
          break
        }
        case GlobOp.Globstar: {
          const stuck: boolean =
            end ||
            isLineEnd(c) ||
            (p === 0 && dotsAt(path, 0)) ||
            (c === CHAR_SLASH && dotsAt(path, advance(p, 1)))
          v = more ? 1 : (slotOf(cur, a, 0) & 1) | (stuck ? 0 : slotOf(prev, q, 0) & 1)
          break
        }
        case GlobOp.Atend:
          v = end && !partial ? slotOf(cur, a, 0) & 1 : 0
          break
        case GlobOp.Segend:
          v = segment ? 1 : 0
          break
        case GlobOp.Tail:
          v = c === CHAR_DOT ? 0 : tailAt(prev, q, c)
          break
        case GlobOp.TailIn:
          v = tailAt(prev, difference(q, 1), c)
          break
        case GlobOp.Skip:
          v = end ? 0 : slotOf(prev, c === CHAR_SLASH ? a : q, 0) & 1
          break
        case GlobOp.Range:
          // Bit 0 is the answer, and bit k the answer of `a` at k characters
          // to the right.
          v = (((slotOf(prev, q, 0) >> 1) & 0x1fffffff) << 2) | ((slotOf(prev, a, 0) & 1) << 1)
          v |= unknown | this.number(path, p, c, b, v)
          break
        default:
          break
      }
      putSlot(cur, q, v)
      q = advance(q, 1)
    }
  }
}

/**
 * Compiles a pattern in the dialect of fast-glob 3.2 with `dot: true`, which
 * is picomatch's.
 *
 * @param pattern - the pattern; a leading `!` inverts it, and `./` is dropped
 *   before that `!` and after it
 * @returns the compiled pattern, or why it is refused: it is empty, or past
 *   `GLOB_MAX_STATES` or `GLOB_MAX_DEPTH`
 */
export const globCompile = (pattern: string): Result<Glob, string> => {
  if (pattern === "") {
    return Err("glob: the pattern is empty")
  }
  if (toI32(pattern.length) > GLOB_MAX_STATES) {
    return Err(GLOB_TOO_LARGE)
  }
  let text: string = pattern
  if (text === "***") {
    text = "*"
  } else if (text === "**/**" || text === "**/**/**") {
    text = "**"
  }
  let dots: i32 = 0
  while (byteAt(text, dots) === CHAR_DOT && byteAt(text, advance(dots, 1)) === CHAR_SLASH) {
    dots = advance(dots, 2)
  }
  text = text.substring(dots)
  // Behind a second `./` a pattern has a slash, so neither shortcut is for it.
  // Picomatch takes one `./` off before it looks for a `!`, so one behind a
  // second is a character.
  const once: boolean = dots < 4
  const table: GlobTable = new GlobTable()
  let parser: GlobFast = new GlobFast(table, codesOf(text))
  let alts: GlobItem[][] = []
  let negated: boolean = false
  const short: GlobItem[] | null = parser.shortForm(text)
  if (short !== null && once) {
    alts.push(short)
  } else if (once && parser.isPlain()) {
    alts.push(parser.plain())
  } else {
    let start: i32 = 0
    while (once && byteAt(text, start) === CHAR_BANG && byteAt(text, advance(start, 1)) !== CHAR_OPEN) {
      negated = !negated
      start = advance(start, 1)
    }
    // It drops a `./` behind an odd number of them and keeps one behind an
    // even number, where `!!./a` matches `./a` alone.
    while (negated && byteAt(text, start) === CHAR_DOT && byteAt(text, advance(start, 1)) === CHAR_SLASH) {
      start = advance(start, 2)
    }
    if (start > 0) {
      parser = new GlobFast(table, codesOf(text.substring(start)))
      parser.bangs = !negated
    }
    alts = parser.parse(0, parser.size(), GlobAfter.Start, 0, 0, 0)
  }
  const end: i32 = table.state(GlobOp.End, 0, 0)
  const root: i32 = parser.never ? STATE_FAIL : table.emitAlts(alts, end, end)
  if (table.error !== "") {
    return Err(table.error)
  }
  // A pattern that matches nothing upstream matches nothing behind a `!` too.
  return Ok(new Glob(table, root, 0, negated && !parser.never, false))
}

/**
 * What `String.prototype.trim` takes off, for the ASCII part of it: a no-break
 * space at an end of the pattern is a character of it, where minimatch drops it.
 */
const isBlank = (c: i32): boolean => c === 0x20 || (c >= 0x09 && c <= 0x0d)

const trimmed = (text: string): string => {
  let from: i32 = 0
  let to: i32 = toI32(text.length)
  while (from < to && isBlank(byteAt(text, from))) {
    from += 1
  }
  while (to > from && isBlank(byteAt(text, difference(to, 1)))) {
    to = difference(to, 1)
  }
  return text.substring(from, to)
}

/**
 * Compiles a pattern in minimatch 3's dialect with its default options: a
 * wildcard never matches a leading dot, `!` at the start negates, and a pattern
 * that starts with `#` is a comment, which matches nothing.
 *
 * @param pattern - The pattern.
 * @param matchBase - Whether a pattern without a slash is matched against the
 * last segment of the path alone, so `*.js` matches `a/b.js`.
 * @returns The pattern, or why it was refused.
 */
export const minimatchCompile = (pattern: string, matchBase: boolean): Result<Glob, string> => {
  if (toI32(pattern.length) > GLOB_MAX_STATES) {
    return Err(GLOB_TOO_LARGE)
  }
  const table: GlobTable = new GlobTable()
  const text: string = trimmed(pattern)
  if (text === "") {
    return Ok(new Glob(table, table.state(GlobOp.Atend, STATE_TRUE, 0), 0, false, true))
  }
  if (byteAt(text, 0) === CHAR_HASH) {
    return Ok(new Glob(table, STATE_FAIL, 0, false, true))
  }
  let bangs: i32 = 0
  while (byteAt(text, bangs) === CHAR_BANG) {
    bangs = advance(bangs, 1)
  }
  const negated: boolean = (bangs & 1) === 1
  if (bangs === toI32(text.length)) {
    return Ok(new Glob(table, table.state(GlobOp.End, 0, 0), 0, negated, true))
  }
  const reader: GlobMini = new GlobMini(table)
  const entry: i32 = reader.read(text.substring(bangs, toI32(text.length)))
  const deep: i32 = matchBase ? LAYER_DEEP + ROLE_START0 : ROLE_START0
  const flat: i32 = LAYER_FLAT + ROLE_START0
  if (table.error === "") {
    reader.build(entry, matchBase ? [deep, flat] : [deep])
  }
  if (table.error !== "") {
    return Err(table.error)
  }
  const base: i32 = matchBase ? reader.ref(entry, flat) : 0
  return Ok(new Glob(table, reader.ref(entry, deep), base, negated, true))
}

/** The errno of a path that is not there, and of one that is not a directory. */
const ENOENT: i32 = 2
const ENOTDIR: i32 = 20
/** The errno of links that lead round to themselves. */
const ELOOP: i32 = 40

/** `text.substring(from, to)`, for the bounds of a part of it. */
const partOf = (text: string, from: i32, to: i32): string =>
  from >= 0 && from <= to && to <= toI32(text.length) ? text.substring(from, to) : ""

/**
 * `path` as an absolute path without `.`, `..` or an empty segment, read
 * against `root`, an absolute path. The file system is not asked, as
 * `path.resolve` in Node does not.
 */
const resolved = (root: string, path: string): string => {
  const text: string = path.startsWith("/") ? path : `${root}/${path}`
  const names: string[] = []
  let from: i32 = 0
  while (from <= toI32(text.length)) {
    const found: i32 = toI32(text.indexOf("/", from))
    const to: i32 = found < 0 ? toI32(text.length) : found
    const name: string = partOf(text, from, to)
    if (name === "..") {
      if (names.length > 0) {
        names.pop()
      }
    } else if (name !== "" && name !== ".") {
      names.push(name)
    }
    from = advance(to, 1)
  }
  return `/${names.join("/")}`
}

/** The path of `name` in the directory `dir`, where "" is the root's own. */
const childOf = (dir: string, name: string): string => {
  if (dir === "") {
    return name
  }
  return dir === "/" ? `/${name}` : `${dir}/${name}`
}

/** Whether fast-glob reads `text` as a pattern and not as a path. */
const isDynamic = (text: string): boolean => {
  const n: i32 = toI32(text.length)
  let bracket: boolean = false
  let extglob: boolean = false
  let paren: boolean = false
  let pipe: boolean = false
  let before: i32 = 0
  for (let i: i32 = 0; i < n; i += 1) {
    const c: i32 = byteAt(text, i)
    if (c === CHAR_BACKSLASH || c === CHAR_STAR || c === CHAR_QUESTION) {
      return true
    }
    if (c === CHAR_BANG && i === 0) {
      return true
    }
    if (c === CHAR_BRACKET) {
      bracket = true
    } else if (c === CHAR_BRACKET_CLOSE && bracket) {
      return true
    } else if (c === CHAR_OPEN) {
      extglob = i > 0 && isExtglobType(before)
      paren = pipe || !extglob
    } else if (c === CHAR_PIPE) {
      pipe = paren
    } else if (c === CHAR_CLOSE) {
      if (extglob || pipe) {
        return true
      }
      paren = false
    }
    before = c
  }
  const open: i32 = toI32(text.indexOf("{"))
  const close: i32 = open < 0 ? -1 : toI32(text.indexOf("}", open))
  if (close < 0) {
    return false
  }
  const inner: string = text.substring(open, close)
  return inner.indexOf(",") >= 0 || inner.indexOf("..") >= 0
}

/** Where the text of `pattern` stops being a path of plain characters. */
const plainEnd = (pattern: string): i32 => {
  const n: i32 = toI32(pattern.length)
  for (let i: i32 = 0; i < n; i += 1) {
    const c: i32 = byteAt(pattern, i)
    const special: boolean = isOneOf('*?[]{}()|,^$"\\', c)
    if (special || (isExtglobType(c) && byteAt(pattern, advance(i, 1)) === CHAR_OPEN)) {
      return i
    }
  }
  return n
}

/** Where the last slash of `text` before `end` is, or -1. */
const lastSlash = (text: string, end: i32): i32 => {
  let i: i32 = difference(end, 1)
  while (i >= 0 && byteAt(text, i) !== CHAR_SLASH) {
    i -= 1
  }
  return i
}

/** The directory a walk for `pattern` starts from, as the pattern spells it. */
const staticBase = (pattern: string): string => {
  const slash: i32 = lastSlash(pattern, plainEnd(pattern))
  if (slash < 0) {
    return ""
  }
  return slash === 0 ? "/" : pattern.substring(0, slash)
}

/** `pattern` as fast-glob reads it: one slash for many, and no `./` in front. */
const tidied = (pattern: string): string => {
  const parts: string[] = []
  let from: i32 = 0
  while (from < toI32(pattern.length)) {
    const found: i32 = toI32(pattern.indexOf("//", from))
    const to: i32 = found < 0 ? toI32(pattern.length) : advance(found, 1)
    parts.push(partOf(pattern, from, to))
    from = to
    while (byteAt(pattern, from) === CHAR_SLASH) {
      from = advance(from, 1)
    }
  }
  const text: string = parts.join("")
  let start: i32 = 0
  while (byteAt(text, start) === CHAR_DOT && byteAt(text, advance(start, 1)) === CHAR_SLASH) {
    start = advance(start, 2)
  }
  return start > 0 && start >= toI32(text.length) ? "." : text.substring(start)
}

/** A `!` pattern of an expansion, held without its `!`. */
class GlobNegative {
  glob: Glob
  /**
   * Whether a directory it matches is left out with all it holds. fast-glob
   * asks that only of a pattern that ends in a plain name or in `/**`.
   */
  deep: boolean

  constructor(glob: Glob, deep: boolean) {
    this.glob = glob
    this.deep = deep
  }
}

/** A directory being walked, and the ones above it. */
class GlobFrame {
  real: string
  above: GlobFrame | null

  constructor(real: string, above: GlobFrame | null) {
    this.real = real
    this.above = above
  }

  /** Whether the directory at `real` is this one or one above it. */
  holds(real: string): boolean {
    let at: GlobFrame | null = this
    while (at !== null) {
      if (at.real === real) {
        return true
      }
      at = at.above
    }
    return false
  }
}

/** One expansion: what it may still read, and what it found. */
class GlobWalk {
  root: string
  negatives: GlobNegative[]
  /** How many directories it may still read. */
  left: i32
  found: string[]
  seen: Set<string>
  error: string

  constructor(root: string, left: i32) {
    this.root = root
    this.negatives = []
    this.left = left
    this.found = []
    this.seen = new Set<string>()
    this.error = ""
  }

  /** Records the file at `full`, which its pattern reached as `path`. */
  private keep(path: string, full: string): void {
    if (this.seen.has(full)) {
      return
    }
    if (this.negatives.some((no) => no.glob.matches(path) || no.glob.matches(full))) {
      return
    }
    // A link to nothing is an entry of its directory and not a file.
    const real = realpathSync(full)
    if (real.isOk()) {
      this.seen.add(full)
      this.found.push(full)
    } else {
      this.failed(full, real.error)
    }
  }

  /** Ends the walk where `full` could not be looked at, unless it is not there. */
  private failed(full: string, errno: i32): void {
    if (errno !== ENOENT && errno !== ENOTDIR && errno !== ELOOP) {
      this.error = `glob: cannot read ${full}: errno ${errno}`
    }
  }

  /**
   * Reads the directory at `full`, which the pattern spells `dir`, and those
   * under it where `glob` may match.
   */
  private walk(glob: Glob, dir: string, full: string, frame: GlobFrame): void {
    if (this.left <= 0) {
      this.error = "glob: the pattern reaches too many directories"
      return
    }
    this.left = difference(this.left, 1)
    const listed = readdirSync(full)
    if (listed.isErr()) {
      // One that went away since its parent was read holds nothing.
      if (listed.error !== ENOENT && listed.error !== ENOTDIR) {
        this.error = `glob: cannot read the directory ${full}: errno ${listed.error}`
      }
      return
    }
    for (const name of listed.value) {
      if (this.error !== "") {
        return
      }
      const path: string = childOf(dir, name)
      const below: string = childOf(full, name)
      if (!isDirectorySync(below)) {
        if (glob.matches(path)) {
          this.keep(path, below)
        } else if (glob.viable(`${path}/`)) {
          // Not a directory, or one that may hold a match and cannot be seen.
          const real = realpathSync(below)
          if (real.isErr()) {
            this.failed(below, real.error)
          }
        }
      } else if (glob.viable(`${path}/`) && !this.negatives.some((no) => no.deep && no.glob.matches(path))) {
        this.descend(glob, path, below, frame)
      }
    }
  }

  /** Walks a directory under `frame`, unless it is a link back up to it. */
  private descend(glob: Glob, dir: string, full: string, frame: GlobFrame): void {
    const real = realpathSync(full)
    if (real.isErr()) {
      this.failed(full, real.error)
    } else if (!frame.holds(real.value)) {
      this.walk(glob, dir, full, new GlobFrame(real.value, frame))
    }
  }

  /** Adds what `text`, which has no `!` in front, stands for. */
  expand(text: string, glob: Glob): void {
    const pattern: string = tidied(text)
    const full: string = resolved(this.root, pattern)
    // Asked before a `./` goes: the `!` of `./!a.ts` is part of a name.
    const dynamic: boolean = isDynamic(text)
    const literal = realpathSync(full)
    if (literal.isOk() && !isDirectorySync(full)) {
      // A `..` behind a wildcard is no step back over a directory: only a file
      // that the text itself reaches is named by a pattern.
      const spelled: string = pattern.startsWith("/") ? pattern : `${this.root}/${pattern}`
      const reached: string = dynamic ? realpathSync(spelled).unwrapOr("") : literal.value
      if (reached === literal.value) {
        this.keep(pattern, full)
        return
      }
    }
    if (!dynamic) {
      if (literal.isErr()) {
        this.failed(full, literal.error)
      }
      return
    }
    const base: string = staticBase(pattern)
    const start: string = resolved(this.root, base)
    const real = realpathSync(start)
    if (real.isOk()) {
      this.walk(glob, base, start, new GlobFrame(real.value, null))
    } else {
      this.failed(start, real.error)
    }
  }
}

/**
 * The files a list of patterns stands for, in fast-glob 3.2's dialect with
 * `dot: true` and `absolute: true`.
 *
 * A pattern that is the path of a file is that file, whatever it would match,
 * and no directory is read for it. Any other is walked from its longest prefix
 * without a wildcard, through links to directories too. A `!` pattern takes
 * its files out of the answer of every other, wherever it stands in the list.
 * A directory that holds itself through a link is not entered a second time on
 * the same way down. A prefix that is not there has no files, and a link that
 * leads nowhere or round to itself is left out. Whatever is not a directory and
 * is there counts as a file, a socket or a pipe too.
 *
 * The order is the patterns' own, and for each the order of the walk: the
 * entries of a directory by their bytes, a directory's files where its name
 * comes. For another order, sort the answer.
 *
 * @param patterns - the patterns, relative to `root` or absolute; `..` may lead
 *   out of `root`
 * @param root - the directory they are relative to; its links are resolved
 *   first, so the answers are under its real path
 * @returns the absolute path of each file, once, or why the expansion failed: a
 *   pattern was refused, `root` is not a directory, a directory could not be
 *   read or what it holds not looked at, or more than `GLOB_MAX_DIRECTORIES`
 *   were reached
 */
export const globExpand = (patterns: string[], root: string): Result<string[], string> =>
  globExpandWithin(patterns, root, GLOB_MAX_DIRECTORIES)

/**
 * `globExpand` with its own limit on how many directories it reads. A tree of
 * links that cross without a cycle has a number of paths exponential in its
 * size, and the limit is what ends such a walk.
 *
 * @param patterns - the patterns, as `globExpand` takes them
 * @param root - the directory they are relative to, as `globExpand` takes it
 * @param maxDirectories - the most directories to read, for all the patterns
 * @returns what `globExpand` returns
 */
export const globExpandWithin = (
  patterns: string[],
  root: string,
  maxDirectories: i32
): Result<string[], string> => {
  const real = realpathSync(root)
  if (real.isErr()) {
    return Err(`glob: cannot read the directory ${root}: errno ${real.error}`)
  }
  if (!isDirectorySync(real.value)) {
    return Err(`glob: cannot read the directory ${root}: errno ${ENOTDIR}`)
  }
  const walk: GlobWalk = new GlobWalk(real.value, maxDirectories)
  const texts: string[] = []
  const globs: Glob[] = []
  for (const pattern of patterns) {
    const isNegative: boolean = byteAt(pattern, 0) === CHAR_BANG && byteAt(pattern, 1) !== CHAR_OPEN
    const text: string = tidied(isNegative ? pattern.substring(1) : pattern)
    const compiled = globCompile(text)
    if (compiled.isErr()) {
      return Err(compiled.error)
    }
    if (isNegative) {
      const last: string = text.substring(advance(lastSlash(text, toI32(text.length)), 1))
      const deep: boolean = text.endsWith("/**") || !isDynamic(last)
      walk.negatives.push(new GlobNegative(compiled.value, deep))
    } else {
      texts.push(pattern)
      globs.push(compiled.value)
    }
  }
  for (let k: i32 = 0; k < toI32(texts.length) && k < toI32(globs.length); k += 1) {
    walk.expand(texts[k], globs[k])
    if (walk.error !== "") {
      return Err(walk.error)
    }
  }
  return Ok(walk.found)
}
