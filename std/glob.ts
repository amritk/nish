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
 * matches.
 *
 * ## What a match costs
 *
 * A pattern compiles to a table of states, and a match walks the path once from
 * its end to its start, keeping one bit per state: at most
 * `GLOB_MAX_STATES * (GLOB_MAX_DEPTH + 1)` steps per character whatever the
 * pattern, and nothing is ever tried twice. The two bit sets are allocated when
 * the pattern compiles, so `matches` allocates nothing. Braces are
 * alternatives in that table and a `{1..100000}` is one state that reads a
 * number, so neither is ever multiplied out. The one exception is a minimatch
 * brace set inside `[...]` or an extglob's parentheses, whose words are spelled
 * out under the same cap. A pattern past a cap is refused by the compile.
 *
 * A `Glob` keeps the state of the match it is running, so one `Glob` serves one
 * thread at a time.
 */

/**
 * The most states a pattern may compile to, and the most characters it may
 * hold. A match costs at most this many steps for each character of the path,
 * times one more than the depth of the pattern's nested loops.
 */
export const GLOB_MAX_STATES: i32 = 10000

/** How deep braces and extglob groups may nest. */
export const GLOB_MAX_DEPTH: i32 = 32

/** The most directories one `globExpand` reads before it gives up. */
export const GLOB_MAX_DIRECTORIES: i32 = 1000000

// Above every code point: an invalid byte `b` reads as `GLOB_INVALID + b`.
const GLOB_INVALID: i32 = 0x110000

const GLOB_TOO_LARGE: string = "glob: the pattern is too large"

// Past every index: a pattern is capped far below it, and a path this long is
// refused, so no index arithmetic can overflow.
const GLOB_FAR: i32 = 0x40000000

// A number in a range is kept as this much more than itself, so that numbers
// of either sign compare as `u64`; `GLOB_LONGEST` is the longest one read.
const GLOB_BIAS: u64 = 1000000000000000000
const GLOB_LONGEST: u64 = 99999999999999999

const CHAR_BANG: i32 = 0x21
const CHAR_QUOTE: i32 = 0x22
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
const OP_FAIL: i32 = 0
const OP_TRUE: i32 = 1
/** The end of the path; in minimatch also a trailing slash. */
const OP_END: i32 = 2
/** The character `b`. */
const OP_CHAR: i32 = 3
/** Any character but a slash. */
const OP_ANY: i32 = 4
/** A character of the class `b`. */
const OP_CLASS: i32 = 5
/** Any run of characters but slashes. */
const OP_STAR: i32 = 6
/** Either `a` or `b`. */
const OP_ALT: i32 = 7
/** `a`, provided `b` does not match here: `!(...)`. */
const OP_ANDNOT: i32 = 8
/** The head of a loop: leaves for `a`. Its body continues into this state. */
const OP_LOOP: i32 = 9
/** The foot of the loop whose head is `a` and whose body starts at `b`. */
const OP_LOOPBACK: i32 = 10
/** `a`, unless a dot is next. */
const OP_NODOT: i32 = 11
/** `a`, provided a character is next; `b` is 1 where a slash counts. */
const OP_NONEMPTY: i32 = 12
/** `a`, unless a whole segment `.` or `..` is next. */
const OP_NODOTS: i32 = 13
/** `a`, unless the segment ends here or after one more dot. */
const OP_NODOTSLASH: i32 = 14
/** fast-glob's `**`: any run in which no whole segment is `.` or `..`. */
const OP_GLOBSTAR: i32 = 15
/** `a`, at the very end of the path only. */
const OP_ATEND: i32 = 16
/** The end of a segment. */
const OP_SEGEND: i32 = 17
/** minimatch's last `**`: every segment left, none starting with a dot. */
const OP_TAIL: i32 = 18
const OP_TAIL_IN: i32 = 19
/** The rest of a segment, its slash, and then `a`. */
const OP_SKIP: i32 = 20
/** A number of the range `b`. */
const OP_RANGE: i32 = 21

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
const slotOf = (a: i32[], i: i32, missing: i32): i32 => {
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
const advance = (i: i32, by: i32): i32 => (i < GLOB_FAR ? i + (by & 0xff) : GLOB_FAR)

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

/** Whether `b` is a UTF-8 continuation byte. */
const isContinuation = (b: i32): boolean => b >= 0 && (b & 0xc0) === 0x80

/**
 * The code point at byte `p`, packed as `cp * 8 + width`. A byte that does not
 * start a valid UTF-8 sequence is one character, `GLOB_INVALID + byte`.
 */
const decodeAt = (text: string, p: i32): i32 => {
  const b0: i32 = byteAt(text, p)
  if (b0 >= 0 && b0 < 0x80) {
    return (b0 & 0x7f) * 8 + 1
  }
  const invalid: i32 = (GLOB_INVALID + (b0 & 0xff)) * 8 + 1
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
  let width: i32 = 2
  while (width <= 4) {
    const packed: i32 = decodeAt(text, difference(p, width))
    if ((packed & 7) === width) {
      return packed
    }
    width += 1
  }
  return (GLOB_INVALID + (last & 0xff)) * 8 + 1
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

const compareCodes = (a: i32[], b: i32[]): i32 => {
  let k: i32 = 0
  while (k < toI32(a.length) && slotOf(a, k, 0) === slotOf(b, k, -1)) {
    k += 1
  }
  const x: i32 = slotOf(a, k, -1)
  const y: i32 = slotOf(b, k, -1)
  if (x === y) {
    return 0
  }
  return x < y ? -1 : 1
}

const appendCodes = (to: i32[], codes: i32[]): void => {
  let k: i32 = 0
  while (k < toI32(codes.length)) {
    to.push(codes[k])
    k += 1
  }
}

const joinCodes = (parts: i32[][], between: i32[]): i32[] => {
  const all: i32[] = []
  let first: boolean = true
  for (const part of parts) {
    if (!first) {
      appendCodes(all, between)
    }
    first = false
    appendCodes(all, part)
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

const isLetter = (c: i32): boolean => (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)

/**
 * The state table while it is being built, with the classes and ranges its
 * states name. `dry` builds nothing: the minimatch front end runs once that way
 * to learn which states it needs.
 */
class GlobTable {
  op: i32[]
  a: i32[]
  b: i32[]
  /** For each class, three numbers: its first range, how many, and flags. */
  classes: i32[]
  /** The ranges of every class, as pairs. */
  spans: i32[]
  /** For each number range, four numbers: from, to, step and padded width. */
  ranges: u64[]
  /** Set once a state may accept without reading to the end of the path. */
  open: boolean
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
    this.open = false
    this.dry = false
    this.spelled = 0
    this.error = ""
    // STATE_FAIL and STATE_TRUE.
    this.state(OP_FAIL, 0, 0)
    this.state(OP_TRUE, 0, 0)
  }

  fail(message: string): void {
    if (this.error === "") {
      this.error = message
    }
  }

  tooLarge(): void {
    this.fail(GLOB_TOO_LARGE)
  }

  state(op: i32, a: i32, b: i32): i32 {
    if (this.dry) {
      return 0
    }
    if (a === STATE_TRUE || op === OP_RANGE) {
      this.open = true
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
    this.classes.push((negated ? 1 : 0) + (slash ? 2 : 0))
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

  emitAlts(alts: GlobItem[][], next: i32, look: i32): i32 {
    let at: i32 = -1
    for (const alt of alts) {
      const entry: i32 = this.emit(alt, next, look)
      at = at < 0 ? entry : this.state(OP_ALT, at, entry)
    }
    return at < 0 ? next : at
  }

  /** The states of one item, continuing into `next`. */
  emitItem(item: GlobItem, next: i32, look: i32): i32 {
    switch (item.kind) {
      case ITEM_CHAR:
        return this.state(OP_CHAR, next, item.value)
      case ITEM_ANY:
        return this.state(OP_ANY, next, 0)
      case ITEM_CLASS:
        return this.state(OP_CLASS, next, item.value)
      case ITEM_STAR:
        return this.state(OP_STAR, next, 0)
      case ITEM_GLOBSTAR:
        return this.state(OP_GLOBSTAR, next, 0)
      case ITEM_NODOTS:
        return this.state(OP_NODOTS, next, 0)
      case ITEM_NODOTSLASH:
        return this.state(OP_NODOTSLASH, next, 0)
      case ITEM_NONEMPTY:
        return this.state(OP_NONEMPTY, next, 1)
      case ITEM_ATEND:
        return this.state(OP_ATEND, next, 0)
      case ITEM_RANGE:
        return this.state(OP_RANGE, next, item.value)
      case ITEM_ONCE:
        return this.emitAlts(item.alts, next, look)
      case ITEM_OPTIONAL:
        return this.state(OP_ALT, next, this.emitAlts(item.alts, next, look))
      case ITEM_REPEAT:
      case ITEM_PLUS: {
        const head: i32 = this.state(OP_LOOP, next, 0)
        const body: i32 = this.emitAlts(item.alts, head, look)
        this.state(OP_LOOPBACK, head, body)
        return item.kind === ITEM_PLUS ? body : head
      }
      case ITEM_NOT: {
        const refused: i32 = this.emitAlts(item.alts, look, look)
        return this.state(OP_ANDNOT, this.state(OP_STAR, next, 0), refused)
      }
      case ITEM_NOT_PREFIX: {
        const refused: i32 = this.emitAlts(item.alts, STATE_TRUE, STATE_TRUE)
        const run: i32 = this.state(item.value === 1 ? OP_GLOBSTAR : OP_STAR, next, 0)
        return this.state(OP_ANDNOT, run, refused)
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

/** The ranges of the POSIX class `name`, as class text, or "" for no such class. */
const posixRanges = (name: string): string => {
  if (name === "alnum") {
    return "a-zA-Z0-9"
  }
  if (name === "alpha") {
    return "a-zA-Z"
  }
  if (name === "ascii") {
    return "\x00-\x7f"
  }
  if (name === "blank") {
    return " \t"
  }
  if (name === "cntrl") {
    return "\x00-\x1f\x7f"
  }
  if (name === "digit") {
    return "0-9"
  }
  if (name === "graph") {
    return "!-~"
  }
  if (name === "lower") {
    return "a-z"
  }
  if (name === "print") {
    return " -~"
  }
  if (name === "punct") {
    return "!-\\/:-@[-`{-~"
  }
  if (name === "space") {
    return " \t\r\n\v\f"
  }
  if (name === "upper") {
    return "A-Z"
  }
  if (name === "word") {
    return "A-Za-z0-9_"
  }
  if (name === "xdigit") {
    return "A-Fa-f0-9"
  }
  return ""
}

// What a fast-glob pattern character follows, which decides what `*`, `.`, `?`
// and `+` mean.
const AFTER_START: i32 = 0
const AFTER_SLASH: i32 = 1
const AFTER_OPEN: i32 = 2
const AFTER_CLOSE: i32 = 3
const AFTER_BRACE_OPEN: i32 = 4
const AFTER_BRACE_CLOSE: i32 = 5
const AFTER_COMMA: i32 = 6
const AFTER_TEXT: i32 = 7
const AFTER_DOT: i32 = 8
const AFTER_BRACKET: i32 = 9
const AFTER_STAR: i32 = 10
const AFTER_GLOBSTAR: i32 = 11

/** The pattern of one `globCompile`, being parsed into items. */
class GlobFast {
  table: GlobTable
  codes: i32[]
  /** For each `(` and `{` the index that closes it, and -1 for anything else. */
  close: i32[]
  /** For each `{`, 1 when a comma splits it, 2 when `..` does. */
  split: i32[]
  /** The pattern is one its dialect compiles to an invalid expression. */
  never: boolean

  constructor(table: GlobTable, codes: i32[]) {
    this.table = table
    this.codes = codes
    this.close = []
    this.split = []
    this.never = false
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
      } else if (c === CHAR_BRACKET && this.at(k + 1) === CHAR_COLON) {
        let e: i32 = advance(k, 2)
        while (isLetter(this.at(e))) {
          e = advance(e, 1)
        }
        if (this.at(e) === CHAR_COLON && this.at(advance(e, 1)) === CHAR_BRACKET_CLOSE) {
          k = advance(e, 1)
        }
      }
      k = advance(k, 1)
    }
    return -1
  }

  /** Where the quoted text that opens at `i` ends, or the end of the pattern. */
  quoteEnd(i: i32): i32 {
    let k: i32 = i + 1
    while (k < this.size() && this.at(k) !== CHAR_QUOTE) {
      k += 1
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
    let i: i32 = 0
    while (i < n) {
      putSlot(this.close, i, -1)
      const c: i32 = this.at(i)
      const top: i32 = slotOf(opened, toI32(opened.length) - 1, -1)
      if (c === CHAR_BACKSLASH) {
        i += 1
        putSlot(this.close, i, -1)
      } else if (c === CHAR_QUOTE) {
        i = this.quoteEnd(i)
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
        const dots: boolean = c === CHAR_DOT && this.at(i + 1) === CHAR_DOT
        if (c === CHAR_COMMA || dots) {
          putSlot(this.split, top, slotOf(this.split, top, 0) | (dots ? 2 : 1))
        }
      }
      i = advance(i, 1)
    }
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
      let e: i32 = advance(k, 2)
      while (isLetter(this.at(e))) {
        e = advance(e, 1)
      }
      if (
        c === CHAR_BRACKET &&
        this.at(k + 1) === CHAR_COLON &&
        this.at(e) === CHAR_COLON &&
        this.at(advance(e, 1)) === CHAR_BRACKET_CLOSE
      ) {
        let name: string = ""
        let l: i32 = advance(k, 2)
        while (l < e) {
          name = name + String.fromCharCode(this.at(l))
          l += 1
        }
        appendCodes(body, codesOf(posixRanges(name)))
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
      const c: i32 = this.at(k)
      const dots: boolean = c === CHAR_DOT && this.at(advance(k, 1)) === CHAR_DOT
      if (k === to || dots || c === CHAR_COMMA) {
        if (part.length > 0) {
          parts.push(part)
        }
        if (c === CHAR_COMMA && k < to) {
          parts.push([CHAR_COMMA])
        }
        part = []
        k = advance(k, dots ? 1 : 0)
      } else {
        part.push(c)
      }
      k = advance(k, 1)
    }
    parts.sort(compareCodes)
    const body: i32[] = joinCodes(parts, [CHAR_DASH])
    const id: i32 = this.table.addClass(body, 0, toI32(body.length), false, false)
    if (id >= 0) {
      items.push(new GlobItem(ITEM_CLASS, id))
      return
    }
    for (const c of joinCodes(parts, [CHAR_DOT, CHAR_DOT])) {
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
        AFTER_START,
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
  stars(items: GlobItem[], i: i32, prev: i32, prev2: i32, braces: i32): i32 {
    let end: i32 = i
    while (this.at(end) === CHAR_STAR) {
      end = advance(end, 1)
    }
    if (
      this.at(end) === CHAR_OPEN &&
      slotOf(this.close, end, -1) > 0 &&
      this.at(advance(end, 1)) !== CHAR_QUESTION
    ) {
      end = difference(end, 1)
    }
    const inBrace: boolean =
      braces > 0 && (prev === AFTER_COMMA || prev === AFTER_BRACE_OPEN || prev === AFTER_BRACE_CLOSE)
    const whole: boolean =
      prev === AFTER_START || prev === AFTER_SLASH || prev === AFTER_OPEN || prev === AFTER_CLOSE || inBrace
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
      if (prev === AFTER_START && next === -1) {
        pushItem(items, ITEM_GLOBSTAR)
        return end
      }
      const run: GlobItem[] = []
      const inner: boolean = prev === AFTER_SLASH && prev2 !== AFTER_START
      if (inner && next === -1 && prev2 !== AFTER_STAR && prev2 !== AFTER_GLOBSTAR) {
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
      if (prev === AFTER_START && next === CHAR_SLASH) {
        pushItem(run, ITEM_GLOBSTAR)
        pushChar(run, CHAR_SLASH)
        pushGroup(items, ITEM_ONCE, [[], [new GlobItem(ITEM_CHAR, CHAR_SLASH)], run])
        return advance(end, 1)
      }
      const closes: boolean = braces > 0 && (next === CHAR_COMMA || next === CHAR_BRACE_CLOSE)
      if (next === -1 || next === CHAR_SLASH || next === CHAR_CLOSE || next === CHAR_BRACE || closes) {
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
  guard(items: GlobItem[], prev: i32, nonempty: boolean): void {
    if (prev !== AFTER_START && prev !== AFTER_SLASH && prev !== AFTER_DOT) {
      return
    }
    pushItem(items, prev === AFTER_DOT ? ITEM_NODOTSLASH : ITEM_NODOTS)
    if (nonempty) {
      pushItem(items, ITEM_NONEMPTY)
    }
  }

  /**
   * The alternatives of `codes[from..to)`, which follows `before`. `braces` and
   * `parens` count the groups around it.
   */
  parse(from: i32, to: i32, before: i32, braces: i32, parens: i32, depth: i32): GlobItem[][] {
    const alts: GlobItem[][] = []
    if (depth > GLOB_MAX_DEPTH) {
      this.table.fail("glob: the pattern nests too deeply")
      return alts
    }
    let items: GlobItem[] = []
    let prev: i32 = before
    let prev2: i32 = AFTER_START
    let i: i32 = from
    while (i < to && this.table.error === "") {
      const c: i32 = this.at(i)
      const next: i32 = this.at(i + 1)
      let now: i32 = AFTER_TEXT
      const shut: i32 = isExtglobType(c) && next === CHAR_OPEN ? slotOf(this.close, i + 1, -1) : -1
      if (
        shut > 0 &&
        this.at(advance(i, 2)) !== CHAR_QUESTION &&
        !(c === CHAR_QUESTION && prev === AFTER_OPEN)
      ) {
        // Something has to be there when the pattern opens with a group that
        // could match nothing.
        if (prev === AFTER_START && c !== CHAR_AT) {
          pushItem(items, ITEM_NONEMPTY)
        }
        const inner: GlobItem[][] = this.parse(
          advance(i, 2),
          shut,
          AFTER_OPEN,
          braces,
          advance(parens, 1),
          advance(depth, 1)
        )
        if (c === CHAR_BANG) {
          items.push(this.negation(i + 1, shut, inner, depth))
        } else {
          pushGroup(items, groupKind(c), inner)
        }
        now = AFTER_CLOSE
        i = advance(shut, 1)
      } else if (c === CHAR_BACKSLASH) {
        i = this.escape(items, i)
      } else if (c === CHAR_QUOTE) {
        const end: i32 = this.quoteEnd(i)
        i += 1
        while (i < end) {
          pushChar(items, this.at(i))
          i += 1
        }
        i = advance(end, 1)
      } else if (c === CHAR_BRACKET && this.classEnd(i) > 0) {
        const end: i32 = this.classEnd(i)
        this.bracket(items, i, end)
        now = AFTER_BRACKET
        i = end
      } else if (c === CHAR_OPEN && slotOf(this.close, i, -1) > 0) {
        const end: i32 = slotOf(this.close, i, -1)
        pushGroup(
          items,
          ITEM_ONCE,
          this.parse(advance(i, 1), end, AFTER_OPEN, braces, advance(parens, 1), advance(depth, 1))
        )
        now = AFTER_CLOSE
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
            AFTER_BRACE_OPEN,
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
        now = AFTER_BRACE_CLOSE
        i = advance(end, 1)
      } else if (c === CHAR_PIPE || (c === CHAR_COMMA && before === AFTER_BRACE_OPEN)) {
        alts.push(items)
        items = []
        now = c === CHAR_PIPE ? AFTER_TEXT : AFTER_COMMA
        i += 1
      } else if (c === CHAR_STAR) {
        const start: i32 = i
        i = this.stars(items, i, prev, prev2, braces)
        now = AFTER_STAR
        const last: i32 = this.at(difference(i, 1))
        if (last === CHAR_SLASH) {
          prev = AFTER_GLOBSTAR
          now = AFTER_SLASH
        } else if (difference(i, start) >= 2 && lastKind(items) !== ITEM_STAR) {
          now = AFTER_GLOBSTAR
        }
      } else if (c === CHAR_QUESTION) {
        if (prev === AFTER_OPEN) {
          pushChar(items, c)
        } else if (prev === AFTER_CLOSE) {
          this.quantify(items, false)
        } else {
          pushItem(items, ITEM_ANY)
        }
        i += 1
      } else if (
        c === CHAR_PLUS &&
        prev !== AFTER_OPEN &&
        (parens > 0 ||
          prev === AFTER_BRACKET ||
          prev === AFTER_CLOSE ||
          prev === AFTER_BRACE_OPEN ||
          prev === AFTER_BRACE_CLOSE)
      ) {
        this.quantify(items, true)
        i += 1
      } else {
        pushChar(items, c)
        if (c === CHAR_SLASH) {
          now = AFTER_SLASH
        } else if (c === CHAR_COMMA) {
          now = AFTER_COMMA
        } else if (c === CHAR_DOT) {
          const opens: boolean = braces > 0 || parens > 0 || prev === AFTER_START || prev === AFTER_SLASH
          now = opens ? AFTER_DOT : AFTER_TEXT
        }
        i += 1
      }
      prev2 = prev
      prev = now
    }
    if (depth === 0 && to === this.size() && (prev === AFTER_STAR || prev === AFTER_BRACKET)) {
      pushSlash(items)
    }
    alts.push(items)
    return alts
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
        } else if (this.at(difference(i, 1)) !== CHAR_STAR) {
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
const isSpecial = (c: i32): boolean => codesOf("-*+?.^{$}(|)[]").indexOf(c) >= 0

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
 * What `OP_TAIL_IN` answers before `c`, for the tail whose state is `tail`:
 * its own state is the one after.
 */
const tailAt = (prev: i32[], tail: i32, c: i32): i32 => {
  if (c < 0) {
    return 1
  }
  return slotOf(prev, c === CHAR_SLASH ? tail : advance(tail, 1), 0)
}

/** A compiled pattern. */
export class Glob {
  /** The pattern as it was given to the compile. */
  source: string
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
  constructor(
    source: string,
    table: GlobTable,
    root: i32,
    baseRoot: i32,
    negated: boolean,
    minimatch: boolean
  ) {
    const n: i32 = toI32(table.op.length)
    this.source = source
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
   * @param path - the path to test, as text: the file system is not read
   * @returns whether the path matches
   */
  matches(path: string): boolean {
    return this.run(path, false) !== this.negated
  }

  /**
   * Whether a path that starts with `prefix`, a directory with its trailing
   * slash, might match. It never answers false for one that has such a path.
   */
  viable(prefix: string): boolean {
    return this.negated || this.run(prefix, true)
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
      let live: boolean = true
      // minimatch reads a run of slashes as one, so the first of them stands
      // where the last does.
      if (!(this.minimatch && c === CHAR_SLASH && after === CHAR_SLASH)) {
        live = this.sweep(path, p, c, partial)
        if (p === base && (slotOf(this.cur, this.baseRoot, 0) & 1) === 1) {
          found = true
        }
      }
      if (p <= 0) {
        break
      }
      if (!live && !this.table.open && !partial) {
        return found
      }
      after = c
      const before: i32 = decodeBefore(path, p)
      const width: i32 = before & 7
      c = before >> 3
      p -= width > 0 ? width : 1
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
   * of the path. Answers whether any state accepts from here.
   */
  private sweep(path: string, p: i32, c: i32, partial: boolean): boolean {
    const { op, a: as, b: bs } = this.table
    const { cur, prev } = this
    const end: boolean = c < 0
    // In partial mode the path goes on past its end in every way at once.
    const more: boolean = end && partial
    const segment: boolean = end || c === CHAR_SLASH
    // What a state that reads a character answers when it cannot read `c`.
    const unknown: i32 = more ? 1 : 0
    let live: i32 = 0
    let q: i32 = 0
    while (q < toI32(op.length) && q < toI32(as.length) && q < toI32(bs.length) && q >= 0) {
      const a: i32 = as[q]
      const b: i32 = bs[q]
      let v: i32 = 0
      switch (op[q]) {
        case OP_TRUE:
          v = 1
          break
        case OP_END:
          v =
            (end && !partial) || (this.minimatch && c === CHAR_SLASH && p === toI32(path.length) - 1) ? 1 : 0
          break
        case OP_CHAR:
          v = more || c !== b ? unknown : slotOf(prev, a, 0) & 1
          break
        case OP_ANY:
          v = more || segment ? unknown : slotOf(prev, a, 0) & 1
          break
        case OP_CLASS:
          v = more || end || !this.inClass(b, c) ? unknown : slotOf(prev, a, 0) & 1
          break
        case OP_STAR:
          v = more ? 1 : (slotOf(cur, a, 0) & 1) | (segment ? 0 : slotOf(prev, q, 0) & 1)
          break
        case OP_ALT:
          v = (slotOf(cur, a, 0) | slotOf(cur, b, 0)) & 1
          break
        case OP_ANDNOT:
          v = slotOf(cur, a, 0) & 1 & (partial ? 1 : 1 - (slotOf(cur, b, 0) & 1))
          break
        case OP_LOOP:
          v = (slotOf(cur, a, 0) & 1) | (slotOf(this.mark, q, -1) === p ? 1 : 0)
          break
        case OP_LOOPBACK:
          if ((slotOf(cur, b, 0) & 1) === 1 && (slotOf(cur, a, 0) & 1) === 0) {
            // The body reaches the head without the head being reachable on
            // its own: what is built on the head is computed once more.
            putSlot(this.mark, a, p)
            q = a
            continue
          }
          break
        case OP_NODOT:
          v = c === CHAR_DOT ? 0 : slotOf(cur, a, 0) & 1
          break
        case OP_NONEMPTY:
          v = more || !(end || (b === 0 && c === CHAR_SLASH)) ? slotOf(cur, a, 0) & 1 : 0
          break
        case OP_NODOTS:
          v = c === CHAR_DOT && dotsAt(path, p) ? 0 : slotOf(cur, a, 0) & 1
          break
        case OP_NODOTSLASH: {
          const next: i32 = c === CHAR_DOT ? byteAt(path, advance(p, 1)) : c
          v = !more && (next === -1 || next === CHAR_SLASH) ? 0 : slotOf(cur, a, 0) & 1
          break
        }
        case OP_GLOBSTAR: {
          const stuck: boolean =
            end ||
            isLineEnd(c) ||
            (p === 0 && dotsAt(path, 0)) ||
            (c === CHAR_SLASH && dotsAt(path, advance(p, 1)))
          v = more ? 1 : (slotOf(cur, a, 0) & 1) | (stuck ? 0 : slotOf(prev, q, 0) & 1)
          break
        }
        case OP_ATEND:
          v = end && !partial ? slotOf(cur, a, 0) & 1 : 0
          break
        case OP_SEGEND:
          v = segment ? 1 : 0
          break
        case OP_TAIL:
          v = c === CHAR_DOT ? 0 : tailAt(prev, q, c)
          break
        case OP_TAIL_IN:
          v = tailAt(prev, difference(q, 1), c)
          break
        case OP_SKIP:
          v = end ? 0 : slotOf(prev, c === CHAR_SLASH ? a : q, 0) & 1
          break
        case OP_RANGE:
          // Bit 0 is the answer, and bit k the answer of `a` at k characters
          // to the right.
          v = (((slotOf(prev, q, 0) >> 1) & 0x1fffffff) << 2) | ((slotOf(prev, a, 0) & 1) << 1)
          v |= this.number(path, p, c, b, v)
          break
        default:
          break
      }
      live |= v
      putSlot(cur, q, v)
      q = advance(q, 1)
    }
    return live !== 0
  }
}

/**
 * Compiles a pattern in the dialect of fast-glob 3.2 with `dot: true`, which
 * is picomatch's.
 *
 * @param pattern - the pattern; a leading `!` inverts it, `./` is dropped
 * @returns the compiled pattern, or why it is refused: it is empty, or past
 *   `GLOB_MAX_STATES` or `GLOB_MAX_DEPTH`
 */
export const globCompile = (pattern: string): Result<Glob, string> => {
  if (pattern === "") {
    return Err("glob: the pattern is empty")
  }
  let text: string = pattern
  if (text === "***") {
    text = "*"
  } else if (text === "**/**" || text === "**/**/**") {
    text = "**"
  }
  while (text.startsWith("./")) {
    text = text.substring(2)
  }
  const table: GlobTable = new GlobTable()
  if (toI32(text.length) > GLOB_MAX_STATES) {
    return Err(GLOB_TOO_LARGE)
  }
  let parser: GlobFast = new GlobFast(table, codesOf(text))
  let alts: GlobItem[][] = []
  let negated: boolean = false
  const short: GlobItem[] | null = parser.shortForm(text)
  if (short !== null) {
    alts.push(short)
  } else if (parser.isPlain()) {
    alts.push(parser.plain())
  } else {
    let start: i32 = 0
    while (byteAt(text, start) === CHAR_BANG && byteAt(text, advance(start, 1)) !== CHAR_OPEN) {
      negated = !negated
      start = advance(start, 1)
    }
    if (start > 0) {
      parser = new GlobFast(table, codesOf(text.substring(start)))
    }
    alts = parser.parse(0, parser.size(), AFTER_START, 0, 0, 0)
  }
  const end: i32 = table.state(OP_END, 0, 0)
  const root: i32 = parser.never ? STATE_FAIL : table.emitAlts(alts, end, end)
  if (table.error !== "") {
    return Err(table.error)
  }
  return Ok(new Glob(pattern, table, root, 0, negated, false))
}
