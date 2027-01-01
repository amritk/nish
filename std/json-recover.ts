/**
 * `nish/json-recover` — a broken JSON text read as far as it can be: every
 * syntax error with its range, and the tree of what could be read, in a
 * `JsonDocument` whose values and keys keep their source ranges.
 *
 *     import { jsonRecoverErrorName, JsonRecoverReader } from "nish/json-recover"
 *     import { JsonLimits } from "nish/json-tokenizer"
 *     import { JsonDocument } from "nish/json-value"
 *
 *     const doc = new JsonDocument(new JsonLimits())
 *     if (doc.parseTextRanged(text) < 0) {
 *       const reader = new JsonRecoverReader()
 *       const root = reader.read(text, doc)
 *       for (let i: i32 = 0; i < reader.errorCount(); i += 1) {
 *         console.log(`${jsonRecoverErrorName(reader.errorCode(i))} at ${reader.errorStart(i)}`)
 *       }
 *     }
 *
 * It is for a linter or an editor, which has to say everything that is wrong
 * with a file and still look at the rest of it. Try the strict parser first,
 * as above: a text it accepts costs nothing here, and a program that only
 * needs a yes or a no wants the strict parser alone.
 *
 * **The errors are jsonc-parser 2.2's**, at the same offsets, as
 * `@stoplight/json`'s `parseWithPointers` reports them to Spectral: one code
 * here for each of its codes, and `JSON_RECOVER_ERR_DUPLICATE_KEY` at every
 * repeat of a key in one object. They are in the order of the text. One
 * mistake is often two errors: `[1,]` is `JSON_RECOVER_ERR_VALUE_EXPECTED`
 * alone, but `{"a":1,}` is `JSON_RECOVER_ERR_PROPERTY_NAME_EXPECTED` and then
 * `JSON_RECOVER_ERR_VALUE_EXPECTED`, both at the brace.
 *
 * **The tree leaves out what has no value.** A member whose value could not be
 * read is not in its object, and an element that is missing is not in its
 * array, so what follows it moves down one. A number that stops after its
 * point (`1.`) is `0`; one that stops in its exponent (`1e`) is the number
 * before the `e`. A bad escape leaves nothing behind, except that a backslash
 * before a character outside the basic plane leaves that character's low
 * surrogate. An unclosed string ends at its line's end.
 *
 * **A repeated key** has the last value it was given, at the place and with
 * the key range of its first member that has a value, as
 * `JSON_VALUE_DUPLICATE_LAST` parses it. `@stoplight/json` moves the key to
 * the end of its object instead, so a rule that walks members in order can
 * see another order here.
 *
 * **Comments** are errors, `JSON_RECOVER_ERR_INVALID_COMMENT_TOKEN`, until
 * `comments` is set, and are skipped either way. A trailing comma is always an
 * error.
 *
 * **Nesting** is held to `maxDepth`, `JSON_WRITER_MAX_DEPTH` (64) by default
 * and at most, so that every tree read can be written. A container that is
 * one too deep ends the read: `read` answers `JSON_RECOVER_ERR_DEPTH`, which
 * is also the last error, or one of those `dropped` counts when `maxErrors`
 * came before it. jsonc-parser has no such limit.
 *
 * Two more answers differ from `@stoplight/json`'s. An unclosed block comment
 * ends at the end of the text; jsonc-parser ends it one past that, along with
 * the errors and the open containers that end there. And when an object ends
 * right after a key with no value, as in `{"x":{"a"},"b":1}`, `@stoplight/json`
 * files the members that follow under the inner object when it looks for ranges
 * and duplicates; here `b` belongs to the outer one.
 *
 * **Strings are not checked for UTF-8.** Bytes that are not UTF-8 stay in the
 * string they are in, and a `\u` escape of half a surrogate pair is kept as its
 * own three bytes, where the strict parser refuses the text for either. A tree
 * written back can then be a text the strict parser refuses. In the `--emit-ts`
 * output, where a string is text, each such byte reads as U+FFFD.
 *
 * Every offset, count and code is an `i32`, and every name starts with
 * `jsonRecover` because exported names share one namespace (`std/README.md`).
 * Offsets count the units of the string: bytes in a compiled program. Under
 * Node, where a string is UTF-16, `read` expects one byte in each unit.
 */
import { JSON_WRITER_MAX_DEPTH } from "nish/json"
import { JSON_TOK_ERR_TOTAL_LIMIT } from "nish/json-tokenizer"
import { JSON_VALUE_ERR_VALUES, JsonDocument } from "nish/json-value"

/** No value was read: the text is empty, or what it starts with, past any unknown words, is no value. */
export const JSON_RECOVER_ERR_NO_VALUE: i32 = -50
/** A word that is not `true`, `false` or `null`, or a character that starts nothing (jsonc's 1). */
export const JSON_RECOVER_ERR_INVALID_SYMBOL: i32 = -51
/** A number that cannot be read, as `1.`; its value is `0` (jsonc's 2). */
export const JSON_RECOVER_ERR_INVALID_NUMBER_FORMAT: i32 = -52
/** Something other than a string where a key belongs (jsonc's 3). */
export const JSON_RECOVER_ERR_PROPERTY_NAME_EXPECTED: i32 = -53
/** No value where one belongs (jsonc's 4). */
export const JSON_RECOVER_ERR_VALUE_EXPECTED: i32 = -54
/** A key with no `:` after it (jsonc's 5). */
export const JSON_RECOVER_ERR_COLON_EXPECTED: i32 = -55
/** Two members or elements with no `,` between them (jsonc's 6). */
export const JSON_RECOVER_ERR_COMMA_EXPECTED: i32 = -56
/** The text ended inside an object (jsonc's 7). */
export const JSON_RECOVER_ERR_CLOSE_BRACE_EXPECTED: i32 = -57
/** The text ended inside an array (jsonc's 8). */
export const JSON_RECOVER_ERR_CLOSE_BRACKET_EXPECTED: i32 = -58
/** Something after the document's one value; nothing past it is read (jsonc's 9). */
export const JSON_RECOVER_ERR_END_OF_FILE_EXPECTED: i32 = -59
/** A comment, when `comments` is off (jsonc's 10). */
export const JSON_RECOVER_ERR_INVALID_COMMENT_TOKEN: i32 = -60
/** A block comment that is not closed, when `comments` is on (jsonc's 11). */
export const JSON_RECOVER_ERR_UNEXPECTED_END_OF_COMMENT: i32 = -61
/** A string that is not closed on its line (jsonc's 12). */
export const JSON_RECOVER_ERR_UNEXPECTED_END_OF_STRING: i32 = -62
/** A number that stops after its point or in its exponent (jsonc's 13). */
export const JSON_RECOVER_ERR_UNEXPECTED_END_OF_NUMBER: i32 = -63
/** A `\u` without four hexadecimal digits after it (jsonc's 14). */
export const JSON_RECOVER_ERR_INVALID_UNICODE: i32 = -64
/** A backslash before something that is no escape (jsonc's 15). */
export const JSON_RECOVER_ERR_INVALID_ESCAPE_CHARACTER: i32 = -65
/** A control character in a string, which the value keeps (jsonc's 16). */
export const JSON_RECOVER_ERR_INVALID_CHARACTER: i32 = -66
/** A container nested past `maxDepth`; the read ends there. jsonc-parser has no such error. */
export const JSON_RECOVER_ERR_DEPTH: i32 = -67
/** A key its object already has, at the repeat (`@stoplight/json`'s 20). */
export const JSON_RECOVER_ERR_DUPLICATE_KEY: i32 = -70

/** How many errors a new reader keeps; see `maxErrors`. */
export const JSON_RECOVER_MAX_ERRORS: i32 = 65536

const JSON_RECOVER_EOF: i32 = -1
const JSON_RECOVER_COMMA: i32 = 44
const JSON_RECOVER_COLON: i32 = 58
const JSON_RECOVER_OPEN_ARRAY: i32 = 91
const JSON_RECOVER_CLOSE_ARRAY: i32 = 93
const JSON_RECOVER_OPEN_OBJECT: i32 = 123
const JSON_RECOVER_CLOSE_OBJECT: i32 = 125
const JSON_RECOVER_QUOTE: i32 = 34
const JSON_RECOVER_BACKSLASH: i32 = 92
const JSON_RECOVER_SLASH: i32 = 47
const JSON_RECOVER_STAR: i32 = 42
const JSON_RECOVER_MINUS: i32 = 45
const JSON_RECOVER_ZERO: i32 = 48
/** Token kinds no single character stands for; a mark's or a string's kind is its first byte. */
const JSON_RECOVER_SKIPPED: i32 = 0
const JSON_RECOVER_NUMBER: i32 = 1
const JSON_RECOVER_NULL: i32 = 2
const JSON_RECOVER_TRUE: i32 = 3
const JSON_RECOVER_FALSE: i32 = 4

/** What the tree builder does next. */
const JSON_RECOVER_AT_VALUE: i32 = 0
const JSON_RECOVER_AT_RESULT: i32 = 1
const JSON_RECOVER_AT_MEMBER: i32 = 2
const JSON_RECOVER_AT_END: i32 = 3

/** No value, no key: an index or handle that is not one. */
const JSON_RECOVER_NONE: i32 = -1

/**
 * The name jsonc-parser prints for an error, which is the code Spectral shows.
 *
 * @param code - a `JSON_RECOVER_ERR_*` code.
 * @returns The name, such as `"ValueExpected"`; `"DuplicateKey"` for a
 *   repeated key, `"NoValue"` and `"TooDeep"` for the two codes jsonc-parser
 *   does not have, and `""` for any other number.
 */
export const jsonRecoverErrorName = (code: i32): string => {
  if (code === JSON_RECOVER_ERR_DUPLICATE_KEY) {
    return "DuplicateKey"
  }
  const names: string[] = [
    "NoValue",
    "InvalidSymbol",
    "InvalidNumberFormat",
    "PropertyNameExpected",
    "ValueExpected",
    "ColonExpected",
    "CommaExpected",
    "CloseBraceExpected",
    "CloseBracketExpected",
    "EndOfFileExpected",
    "InvalidCommentToken",
    "UnexpectedEndOfComment",
    "UnexpectedEndOfString",
    "UnexpectedEndOfNumber",
    "InvalidUnicode",
    "InvalidEscapeCharacter",
    "InvalidCharacter",
    "TooDeep",
  ]
  // The codes count down from NO_VALUE in the order of the list.
  if (code > JSON_RECOVER_ERR_NO_VALUE || code < JSON_RECOVER_ERR_DEPTH) {
    return ""
  }
  const i: i32 = toI32(toI64(JSON_RECOVER_ERR_NO_VALUE) - toI64(code))
  return i >= 0 && i < toI32(names.length) ? names[i] : ""
}

/** Whether the byte `b` is in no character's UTF-8. */
const inNoCharacter = (b: i32): boolean => b === 0xc0 || b === 0xc1 || b > 0xf4

/** A byte that may follow the first byte `b` of a character. */
const follower = (b: i32): i32 => {
  if (b === 0xe0) {
    return 0xa0
  }
  return b === 0xf0 ? 0x90 : 0x80
}

/**
 * Reads broken JSON texts, one after another. Keeps its scratch, in private
 * fields, from one read to the next; use `read`, the two settings before it
 * and the results after it.
 */
export class JsonRecoverReader {
  private text: string = ""

  /**
   * The decoded bytes of every key read, then those of the current string.
   * The first `keyBytes` are keys, which stay for comparing; the string's end
   * at `byteTop`.
   */
  private bytes: u8[]
  /**
   * Every byte value, `b` at `byteAt[b]`: a decoded byte is stored as a span
   * of it. A string made of the decoded bytes would be memory for each one
   * read, which a program that keeps one reader never gets back. A byte past
   * ASCII is here inside a whole character, as `--emit-ts` reads bytes that
   * are not UTF-8 as U+FFFD.
   */
  private everyByte: string = ""
  private byteAt: i32[]

  // One entry per syntax error, in the order of the text.
  private foundCode: i32[]
  private foundStart: i32[]
  private foundEnd: i32[]
  /** The errors with the repeated keys among them: an index into `found*`, or `-1 - k` for key `k`. */
  private listed: i32[]

  // One entry per key, in the order of the text, whatever object it is in.
  private keyAt: i32[]
  private keyLength: i32[]
  private keyStart: i32[]
  private keyEnd: i32[]
  /** `1` for a key with an escape in it, whose bytes are not those of the text. */
  private keyEscaped: i32[]
  /** The member's value, a handle, or `-1` for none. */
  private keyValue: i32[]
  /** The next key of the same object. */
  private keyNext: i32[]
  /** `1` for a key its object already had. */
  private keyTwice: i32[]

  // One entry per open container, at most `JSON_WRITER_MAX_DEPTH`.
  private openKind: i32[]
  private openStart: i32[]
  /** An array's first entry in `items`, an object's first key. */
  private openFirst: i32[]
  /** An object's last key; its value is the one being read. */
  private openLast: i32[]
  private openCount: i32[]
  /** `1` once the container has read a member or tried to: the next needs a comma. */
  private openComma: i32[]

  /** The elements of every open array, the innermost's last. */
  private items: i32[]

  /** One object's keys being sorted, and the room the merges need. */
  private order: i32[]
  private spare: i32[]

  /** How deeply containers may nest: `JSON_WRITER_MAX_DEPTH` (64), which is also the most it is read as. */
  maxDepth: i32 = 0
  /**
   * How many errors are kept, the first ones; a text can hold two or three
   * for each of its bytes. The rest are counted in `dropped`, and change
   * nothing about the tree.
   */
  maxErrors: i32 = 0
  /** The last `read`'s negative answer, or `0` when it read a value. */
  failed: i32 = 0
  /** How many errors the last `read` found past `maxErrors`. */
  dropped: i32 = 0
  private pos: i32 = 0

  // The current token: its range is [start, end).
  private kind: i32 = 0
  private start: i32 = 0
  private end: i32 = 0
  /** Where a number's readable text ends: before `end` when its exponent is cut short. */
  private numberEnd: i32 = 0
  /** The error inside the current token, the last one found winning, or `0`. */
  private inside: i32 = 0
  private byteTop: i32 = 0
  private keyBytes: i32 = 0
  /** The high surrogate an escape just appended, for a low one to join, or `-1`. */
  private high: i32 = -1
  private found: i32 = 0
  private listedTop: i32 = 0
  private keys: i32 = 0
  private depth: i32 = 0
  /** `maxDepth`, held to 0 and `JSON_WRITER_MAX_DEPTH`. */
  private limit: i32 = 0
  private itemTop: i32 = 0
  /** Whether comments are accepted; `false` reports each one. */
  comments: boolean = false
  private numberBad: boolean = false
  /** Whether the current string has an escape in it. */
  private escaped: boolean = false

  /** A reader with the default settings. */
  constructor() {
    this.maxDepth = JSON_WRITER_MAX_DEPTH
    this.maxErrors = JSON_RECOVER_MAX_ERRORS
    this.bytes = []
    this.foundCode = []
    this.foundStart = []
    this.foundEnd = []
    this.listed = []
    this.keyAt = []
    this.keyLength = []
    this.keyStart = []
    this.keyEnd = []
    this.keyEscaped = []
    this.keyValue = []
    this.keyNext = []
    this.keyTwice = []
    this.openKind = []
    this.openStart = []
    this.openFirst = []
    this.openLast = []
    this.openCount = []
    this.openComma = []
    this.items = []
    this.order = []
    this.spare = []
    this.byteAt = []
    const all: u8[] = []
    for (let b: i32 = 0; b < 256; b += 1) {
      if (b >= 0x80 && b < 0xc0) {
        all.push(0xc2)
      }
      this.byteAt.push(toI32(all.length))
      if (inNoCharacter(b)) {
        continue
      }
      all.push(toU8(b))
      if (b >= 0xc2) {
        all.push(toU8(follower(b)))
      }
      if (b >= 0xe0) {
        all.push(0x80)
      }
      if (b >= 0xf0) {
        all.push(0x80)
      }
    }
    // Last, so that the U+FFFD each one is under `--emit-ts` moves no other byte.
    for (let b: i32 = 0; b < toI32(this.byteAt.length); b += 1) {
      if (inNoCharacter(b)) {
        this.byteAt[b] = toI32(all.length)
        all.push(toU8(b))
      }
    }
    this.everyByte = String.fromBytes(all, 0, toI32(all.length))
  }

  /**
   * Clears `doc` and reads `text` into it, going on past every error. The
   * errors are then in `errorCount` and the accessors after it, whatever the
   * answer.
   *
   * The time is that of the text's length, with a sort of each object's keys,
   * whatever the text holds: neither a repeated key nor an object of many keys
   * costs a look at every member. The reader and the
   * document keep the memory they grow to and use it again: a read takes none
   * past what its text needs of them.
   *
   * @param text - the text to read, at most the document's
   *   `JsonLimits.maxTotalBytes`.
   * @param doc - the document the values go in, with their ranges; its
   *   `duplicates` and its limits on strings, numbers and depth are not used.
   * @returns the root's handle, or a negative code, also in `failed`:
   *   `JSON_RECOVER_ERR_NO_VALUE` for a text with no value at all,
   *   `JSON_RECOVER_ERR_DEPTH`, `JSON_TOK_ERR_TOTAL_LIMIT` for a text that is
   *   too long, or `JSON_VALUE_ERR_VALUES` past the document's `maxValues`,
   *   which the number of keys in the text is held to as well.
   */
  read(text: string, doc: JsonDocument): i32 {
    doc.clear()
    this.text = text
    this.pos = 0
    this.failed = 0
    this.dropped = 0
    this.byteTop = 0
    this.keyBytes = 0
    this.found = 0
    this.listedTop = 0
    this.keys = 0
    this.depth = 0
    this.itemTop = 0
    this.limit = Math.min(Math.max(this.maxDepth, 0), JSON_WRITER_MAX_DEPTH)
    let root: i32 = JSON_RECOVER_NONE
    if (toI32(text.length) > doc.tok.maxTotalBytes) {
      this.failed = JSON_TOK_ERR_TOTAL_LIMIT
    } else {
      root = this.tree(doc)
    }
    this.settleOpen()
    this.listErrors()
    // The reader outlives the read: do not hold the text.
    this.text = ""
    if (this.failed === 0 && root < 0) {
      this.failed = JSON_RECOVER_ERR_NO_VALUE
    }
    return this.failed !== 0 ? this.failed : root
  }

  /**
   * How many errors the last `read` kept.
   *
   * @returns the count, at most `maxErrors`; `0` for a text with nothing wrong.
   */
  errorCount(): i32 {
    return this.listedTop
  }

  /**
   * What error `i` is.
   *
   * @param i - an error, from `0`, in the order of the text.
   * @returns its `JSON_RECOVER_ERR_*` code, or `0` when there is no error `i`.
   */
  errorCode(i: i32): i32 {
    if (i < 0 || i >= this.listedTop) {
      return 0
    }
    const at: i32 = intAt(this.listed, i)
    return at < 0 ? JSON_RECOVER_ERR_DUPLICATE_KEY : intAt(this.foundCode, at)
  }

  /**
   * Where the text error `i` is about starts.
   *
   * @param i - an error, from `0`, in the order of the text.
   * @returns the offset, or `-1` when there is no error `i`.
   */
  errorStart(i: i32): i32 {
    return this.side(i, this.foundStart, this.keyStart)
  }

  /**
   * Where the text error `i` is about ends.
   *
   * @param i - an error, from `0`, in the order of the text.
   * @returns one past its last offset, the start again for an error at the
   *   end of the text, or `-1` when there is no error `i`.
   */
  errorEnd(i: i32): i32 {
    return this.side(i, this.foundEnd, this.keyEnd)
  }

  /** Marks the repeats of the objects a read that ended early left open: they are errors before its end. */
  private settleOpen(): void {
    for (let d: i32 = 0; d < this.depth; d += 1) {
      // An array has a count of 0, so nothing is done for it.
      this.settleRepeats(intAt(this.openFirst, d), intAt(this.openCount, d))
    }
  }

  /** The entry of `found` or of `keys` that error `i` stands for, or `-1` when there is no error `i`. */
  private side(i: i32, found: i32[], keys: i32[]): i32 {
    if (i < 0 || i >= this.listedTop) {
      return -1
    }
    const at: i32 = intAt(this.listed, i)
    return at < 0 ? intAt(keys, -1 - at) : intAt(found, at)
  }

  /**
   * Merges the repeated keys into the errors by offset. A key's own errors
   * come before its repeat, as jsonc-parser finds them while it reads the key.
   */
  private listErrors(): void {
    const most: i32 = Math.max(this.maxErrors, 0)
    let at: i32 = 0
    let n: i32 = 0
    for (let k: i32 = 0; k < this.keys; k += 1) {
      if (intAt(this.keyTwice, k) !== 1) {
        continue
      }
      const start: i32 = intAt(this.keyStart, k)
      while (at < this.found && intAt(this.foundStart, at) <= start) {
        n = this.list(n, most, at)
        at += 1
      }
      n = this.list(n, most, -1 - k)
    }
    while (at < this.found) {
      n = this.list(n, most, at)
      at += 1
    }
    this.listedTop = n
  }

  /** Lists `entry` as error `n`, or counts it as dropped; the count of errors after it. */
  private list(n: i32, most: i32, entry: i32): i32 {
    if (n < 0 || n >= most) {
      this.dropped = plusOf(this.dropped, 1)
      return n
    }
    putInt(this.listed, n, entry)
    return n + 1
  }

  /** Records `code` over the current token. */
  private report(code: i32): void {
    // `listErrors` keeps the first `maxErrors` of these and the repeated keys
    // together, so none past that many can be listed.
    if (this.found >= this.maxErrors) {
      this.dropped = plusOf(this.dropped, 1)
      return
    }
    putInt(this.foundCode, this.found, code)
    putInt(this.foundStart, this.found, this.start)
    putInt(this.foundEnd, this.found, this.end)
    this.found = plusOf(this.found, 1)
  }

  /**
   * Reads the whole text: a value, the containers it opens, and one look at
   * what follows. The open containers are entries of `open*`, not calls, so
   * the text's nesting uses no stack.
   *
   * It ends because each turn moves on: a value, a comma and a closing mark
   * are each read past, and what is none of them is skipped to the next comma
   * or closing mark, which the turn after reads.
   */
  private tree(doc: JsonDocument): i32 {
    let phase: i32 = JSON_RECOVER_AT_VALUE
    let value: i32 = JSON_RECOVER_NONE
    this.next()
    while (phase !== JSON_RECOVER_AT_END && this.failed === 0) {
      if (phase === JSON_RECOVER_AT_VALUE) {
        if (this.kind === JSON_RECOVER_OPEN_OBJECT || this.kind === JSON_RECOVER_OPEN_ARRAY) {
          this.open()
          phase = JSON_RECOVER_AT_MEMBER
        } else {
          value = this.scalar(doc)
          phase = JSON_RECOVER_AT_RESULT
        }
      } else if (phase === JSON_RECOVER_AT_RESULT) {
        if (this.depth <= 0) {
          phase = JSON_RECOVER_AT_END
        } else {
          this.hold(value)
          phase = JSON_RECOVER_AT_MEMBER
        }
      } else if (this.kind === JSON_RECOVER_EOF || this.kind === this.closer()) {
        value = this.close(doc)
        phase = JSON_RECOVER_AT_RESULT
      } else {
        phase = this.member(doc)
      }
    }
    if (this.failed === 0) {
      if (value < 0) {
        this.report(JSON_RECOVER_ERR_VALUE_EXPECTED)
      } else if (this.kind !== JSON_RECOVER_EOF) {
        this.report(JSON_RECOVER_ERR_END_OF_FILE_EXPECTED)
      }
    }
    return value
  }

  /** Whether the innermost container is an array. */
  private inArray(): boolean {
    return intAt(this.openKind, plusOf(this.depth, -1)) === JSON_RECOVER_OPEN_ARRAY
  }

  /** The mark that closes the innermost container. */
  private closer(): i32 {
    return this.inArray() ? JSON_RECOVER_CLOSE_ARRAY : JSON_RECOVER_CLOSE_OBJECT
  }

  /** Opens the container the current token starts, or ends the read when it is one too deep. */
  private open(): void {
    const d: i32 = this.depth
    if (d >= this.limit) {
      this.report(JSON_RECOVER_ERR_DEPTH)
      this.failed = JSON_RECOVER_ERR_DEPTH
      return
    }
    putInt(this.openKind, d, this.kind)
    putInt(this.openStart, d, this.start)
    putInt(this.openFirst, d, this.kind === JSON_RECOVER_OPEN_ARRAY ? this.itemTop : JSON_RECOVER_NONE)
    putInt(this.openLast, d, JSON_RECOVER_NONE)
    putInt(this.openCount, d, 0)
    putInt(this.openComma, d, 0)
    this.depth = d + 1
    this.next()
  }

  /**
   * Reads up to the value of the innermost container's next member: the comma
   * before it, and in an object its key and colon. Answers the next phase,
   * `JSON_RECOVER_AT_VALUE`, or `JSON_RECOVER_AT_MEMBER` when there is no
   * value to read.
   */
  private member(doc: JsonDocument): i32 {
    const d: i32 = plusOf(this.depth, -1)
    const needsComma: boolean = intAt(this.openComma, d) === 1
    if (this.kind === JSON_RECOVER_COMMA) {
      if (!needsComma) {
        this.report(JSON_RECOVER_ERR_VALUE_EXPECTED)
      }
      this.next()
    } else if (needsComma) {
      this.report(JSON_RECOVER_ERR_COMMA_EXPECTED)
    }
    putInt(this.openComma, d, 1)
    if (this.inArray()) {
      return JSON_RECOVER_AT_VALUE
    }
    if (this.kind !== JSON_RECOVER_QUOTE) {
      this.report(JSON_RECOVER_ERR_PROPERTY_NAME_EXPECTED)
      this.skip()
      this.report(JSON_RECOVER_ERR_VALUE_EXPECTED)
      return JSON_RECOVER_AT_MEMBER
    }
    // A key with no value adds no value to the document, whose own limit then
    // never sees it.
    if (this.keys >= doc.maxValues) {
      this.failed = JSON_VALUE_ERR_VALUES
      return JSON_RECOVER_AT_MEMBER
    }
    this.addKey(d)
    this.next()
    if (this.kind !== JSON_RECOVER_COLON) {
      this.report(JSON_RECOVER_ERR_COLON_EXPECTED)
      this.skip()
      return JSON_RECOVER_AT_MEMBER
    }
    this.next()
    return JSON_RECOVER_AT_VALUE
  }

  /** Moves to the next comma, the innermost container's closing mark or the end of the text. */
  private skip(): void {
    const closer: i32 = this.closer()
    while (this.kind !== JSON_RECOVER_EOF && this.kind !== JSON_RECOVER_COMMA && this.kind !== closer) {
      this.next()
    }
  }

  /** Adds the current string to the keys of the object `open*[d]`, with no value yet. */
  private addKey(d: i32): void {
    const k: i32 = this.keys
    putInt(this.keyAt, k, this.keyBytes)
    putInt(this.keyLength, k, lessOf(this.byteTop, this.keyBytes))
    putInt(this.keyStart, k, this.start)
    putInt(this.keyEnd, k, this.end)
    putInt(this.keyEscaped, k, this.escaped ? 1 : 0)
    putInt(this.keyValue, k, JSON_RECOVER_NONE)
    putInt(this.keyNext, k, JSON_RECOVER_NONE)
    putInt(this.keyTwice, k, 0)
    this.keyBytes = this.byteTop
    const last: i32 = intAt(this.openLast, d)
    if (last < 0) {
      putInt(this.openFirst, d, k)
    } else {
      putInt(this.keyNext, last, k)
    }
    putInt(this.openLast, d, k)
    putInt(this.openCount, d, plusOf(intAt(this.openCount, d), 1))
    this.keys = plusOf(k, 1)
  }

  /** Gives the innermost container the value just read, or reports that there is none and skips on. */
  private hold(value: i32): void {
    if (value < 0) {
      this.report(JSON_RECOVER_ERR_VALUE_EXPECTED)
      this.skip()
    } else if (this.inArray()) {
      putInt(this.items, this.itemTop, value)
      this.itemTop = plusOf(this.itemTop, 1)
    } else {
      putInt(this.keyValue, intAt(this.openLast, plusOf(this.depth, -1)), value)
    }
  }

  /** The current token as a value with no members, read past, or `-1`, left where it is. */
  private scalar(doc: JsonDocument): i32 {
    const at: i32 = doc.byteTop
    let v: i32 = JSON_RECOVER_NONE
    if (this.kind === JSON_RECOVER_QUOTE) {
      const n: i32 = this.store(
        doc,
        this.escaped,
        this.start,
        this.keyBytes,
        lessOf(this.byteTop, this.keyBytes)
      )
      v = n < 0 ? JSON_TOK_ERR_TOTAL_LIMIT : doc.newStoredString(at, n)
    } else if (this.kind === JSON_RECOVER_NUMBER) {
      if (this.numberBad) {
        this.report(JSON_RECOVER_ERR_INVALID_NUMBER_FORMAT)
      }
      const n: i32 = this.numberBad ? doc.storeText("0") : doc.copySpan(this.text, this.start, this.numberEnd)
      v = n < 0 ? JSON_TOK_ERR_TOTAL_LIMIT : doc.newStoredNumber(at, n)
    } else if (this.kind === JSON_RECOVER_NULL) {
      v = doc.newNull()
    } else if (this.kind === JSON_RECOVER_TRUE || this.kind === JSON_RECOVER_FALSE) {
      v = doc.newBoolean(this.kind === JSON_RECOVER_TRUE)
    } else {
      return JSON_RECOVER_NONE
    }
    this.finish(doc, v, this.start)
    // Past a value the document has no room for, an error would be one after
    // the read's end.
    if (this.failed === 0) {
      this.next()
    }
    return v
  }

  /**
   * Stores a string of `n` bytes in the document and answers `n`, or `-1`: the
   * text after the quote at `quote`, or `bytes` from `from` on when `escaped`.
   */
  private store(doc: JsonDocument, escaped: boolean, quote: i32, from: i32, n: i32): i32 {
    if (!escaped) {
      const at: i32 = plusOf(quote, 1)
      return doc.copySpan(this.text, at, plusOf(at, n))
    }
    const { bytes, byteAt } = this
    const to: i32 = plusOf(from, n)
    for (let i: i32 = from; i >= 0 && i < to && i < toI32(bytes.length); i += 1) {
      const at: i32 = intAt(byteAt, toI32(bytes[i]))
      if (doc.copySpan(this.everyByte, at, plusOf(at, 1)) < 0) {
        return -1
      }
    }
    return n
  }

  /** Gives `v` the range from `start` to the end of the current token, or ends the read with the code it is. */
  private finish(doc: JsonDocument, v: i32, start: i32): void {
    if (v < 0) {
      this.failed = v
    } else {
      doc.rangeAt(doc.index(v), start, this.end)
    }
  }

  /** Closes the innermost container at the current token, its closing mark or the end of the text. */
  private close(doc: JsonDocument): i32 {
    const d: i32 = plusOf(this.depth, -1)
    const isArray: boolean = this.inArray()
    const first: i32 = intAt(this.openFirst, d)
    const v: i32 = isArray
      ? this.closeArray(doc, first)
      : this.closeObject(doc, first, intAt(this.openCount, d))
    this.depth = d
    if (this.failed !== 0) {
      return JSON_RECOVER_NONE
    }
    this.finish(doc, v, intAt(this.openStart, d))
    if (this.kind === JSON_RECOVER_EOF) {
      this.report(isArray ? JSON_RECOVER_ERR_CLOSE_BRACKET_EXPECTED : JSON_RECOVER_ERR_CLOSE_BRACE_EXPECTED)
    } else {
      this.next()
    }
    return v
  }

  /** An array of the values from `items[first]` on, which it takes. */
  private closeArray(doc: JsonDocument, first: i32): i32 {
    const v: i32 = doc.newArray()
    if (v < 0) {
      this.failed = v
      return v
    }
    const x: i32 = doc.index(v)
    doc.reserve(x, lessOf(this.itemTop, first))
    for (let i: i32 = first; i < this.itemTop && this.failed === 0; i += 1) {
      const slot: i32 = doc.append(x, doc.index(intAt(this.items, i)), 0, 0)
      if (slot < 0) {
        this.failed = slot
      }
    }
    this.itemTop = first
    return v
  }

  /** An object of the `n` keys from `first` on: each once, and only those with a value. */
  private closeObject(doc: JsonDocument, first: i32, n: i32): i32 {
    const members: i32 = this.settleRepeats(first, n)
    const v: i32 = doc.newObject()
    if (v < 0) {
      this.failed = v
      return v
    }
    const x: i32 = doc.index(v)
    doc.reserve(x, members)
    let k: i32 = first
    while (k >= 0 && this.failed === 0) {
      const value: i32 = intAt(this.keyValue, k)
      if (value >= 0) {
        const at: i32 = doc.byteTop
        const start: i32 = intAt(this.keyStart, k)
        const escaped: boolean = intAt(this.keyEscaped, k) === 1
        const length: i32 = this.store(doc, escaped, start, intAt(this.keyAt, k), intAt(this.keyLength, k))
        const slot: i32 = length < 0 ? JSON_TOK_ERR_TOTAL_LIMIT : doc.append(x, doc.index(value), at, length)
        if (slot < 0) {
          this.failed = slot
        } else {
          doc.keyRangeAt(slot, start, intAt(this.keyEnd, k))
        }
      }
      k = intAt(this.keyNext, k)
    }
    return v
  }

  /**
   * Marks the repeats among the `n` keys from `first` on, and moves each key's
   * last value to its first member that has one, leaving the others none.
   * Answers how many members are left. Equal keys are found by sorting, so
   * that no choice of keys makes it slow, as a chosen set can a hash table.
   */
  private settleRepeats(first: i32, n: i32): i32 {
    let k: i32 = first
    for (let i: i32 = 0; i < n; i += 1) {
      putInt(this.order, i, k)
      k = intAt(this.keyNext, k)
    }
    this.sortKeys(n)
    let members: i32 = 0
    let leader: i32 = JSON_RECOVER_NONE
    let holder: i32 = JSON_RECOVER_NONE
    for (let i: i32 = 0; i < n; i += 1) {
      const key: i32 = intAt(this.order, i)
      if (leader >= 0 && this.compareKeys(leader, key) === 0) {
        putInt(this.keyTwice, key, 1)
      } else {
        leader = key
        holder = JSON_RECOVER_NONE
      }
      const value: i32 = intAt(this.keyValue, key)
      if (value >= 0 && holder < 0) {
        holder = key
        members += 1
      } else if (value >= 0) {
        putInt(this.keyValue, holder, value)
        putInt(this.keyValue, key, JSON_RECOVER_NONE)
      }
    }
    return members
  }

  /** Sorts `order[0, n)` by the keys' bytes, equal keys staying in the order of the text: a merge sort. */
  private sortKeys(n: i32): void {
    let width: i32 = 1
    while (width > 0 && width < n) {
      let lo: i32 = 0
      while (lo < n) {
        const mid: i32 = stepOf(lo, width, n)
        const hi: i32 = stepOf(mid, width, n)
        this.mergeKeys(lo, mid, hi)
        lo = hi
      }
      const merged: i32[] = this.spare
      this.spare = this.order
      this.order = merged
      width = stepOf(width, width, n)
    }
  }

  /** Merges the sorted `order[lo, mid)` and `order[mid, hi)` into `spare[lo, hi)`. */
  private mergeKeys(lo: i32, mid: i32, hi: i32): void {
    let a: i32 = lo
    let b: i32 = mid
    for (let out: i32 = lo; out < hi; out += 1) {
      const left: i32 = intAt(this.order, a)
      const right: i32 = intAt(this.order, b)
      if (a < mid && (b >= hi || this.compareKeys(left, right) <= 0)) {
        putInt(this.spare, out, left)
        a += 1
      } else {
        putInt(this.spare, out, right)
        b = plusOf(b, 1)
      }
    }
  }

  /**
   * Compares keys `a` and `b` by their bytes: below, at or above zero. Not
   * `compareBytes`, whose `Result` is memory for each of a sort's comparisons.
   */
  private compareKeys(a: i32, b: i32): i32 {
    const bytes: u8[] = this.bytes
    const aLength: i32 = intAt(this.keyLength, a)
    const bLength: i32 = intAt(this.keyLength, b)
    const n: i32 = aLength < bLength ? aLength : bLength
    let p: i32 = intAt(this.keyAt, a)
    let q: i32 = intAt(this.keyAt, b)
    for (
      let i: i32 = 0;
      i < n && p >= 0 && p < toI32(bytes.length) && q >= 0 && q < toI32(bytes.length);
      i += 1
    ) {
      const x: i32 = toI32(bytes[p])
      const y: i32 = toI32(bytes[q])
      if (x !== y) {
        return x < y ? -1 : 1
      }
      p += 1
      q += 1
    }
    if (aLength === bLength) {
      return 0
    }
    return aLength < bLength ? -1 : 1
  }

  /** Moves to the next token that is not a comment or an unknown word, reporting what it passes. */
  private next(): void {
    this.scan()
    while (this.kind === JSON_RECOVER_SKIPPED) {
      this.scan()
    }
  }

  /** Reads one token, and reports the error inside it. */
  private scan(): void {
    let at: i32 = this.pos
    let gap: i32 = gapAt(this.text, at)
    while (gap > 0) {
      at = plusOf(at, gap)
      gap = gapAt(this.text, at)
    }
    const c: i32 = byteAt(this.text, at)
    const after: i32 = plusOf(at, 1)
    this.start = at
    this.inside = 0
    this.kind = c
    if (c === JSON_RECOVER_EOF) {
      this.end = at
    } else if (isMark(c)) {
      this.end = after
    } else if (c === JSON_RECOVER_QUOTE) {
      this.end = this.scanString(after)
    } else if (isDigitByte(c) || (c === JSON_RECOVER_MINUS && isDigitByte(byteAt(this.text, after)))) {
      this.kind = JSON_RECOVER_NUMBER
      this.end = this.scanNumber(c === JSON_RECOVER_MINUS ? after : at)
    } else if (c === JSON_RECOVER_SLASH && this.scanComment(after)) {
      this.kind = JSON_RECOVER_SKIPPED
      if (!this.comments) {
        this.inside = JSON_RECOVER_ERR_INVALID_COMMENT_TOKEN
      }
    } else {
      this.end = c === JSON_RECOVER_SLASH || c === JSON_RECOVER_MINUS ? after : this.scanWord(at)
      this.kind = this.word()
      if (this.kind === JSON_RECOVER_SKIPPED) {
        this.inside = JSON_RECOVER_ERR_INVALID_SYMBOL
      }
    }
    this.pos = this.end
    if (this.inside !== 0) {
      this.report(this.inside)
    }
  }

  /** The end of the word at `at`: the next blank, quote, slash or mark. */
  private scanWord(at: i32): i32 {
    let i: i32 = at
    let c: i32 = byteAt(this.text, i)
    while (
      c >= 0 &&
      c !== JSON_RECOVER_QUOTE &&
      c !== JSON_RECOVER_SLASH &&
      !isMark(c) &&
      gapAt(this.text, i) === 0
    ) {
      i = plusOf(i, 1)
      c = byteAt(this.text, i)
    }
    return i
  }

  /** The kind of the word that is the current token, `JSON_RECOVER_SKIPPED` for one JSON does not have. */
  private word(): i32 {
    if (lessOf(this.end, this.start) > 5) {
      return JSON_RECOVER_SKIPPED
    }
    const word: string = this.text.substring(this.start, this.end)
    if (word === "null") {
      return JSON_RECOVER_NULL
    }
    if (word === "true") {
      return JSON_RECOVER_TRUE
    }
    return word === "false" ? JSON_RECOVER_FALSE : JSON_RECOVER_SKIPPED
  }

  /** The first offset from `at` on that is not a digit. */
  private digitsEnd(at: i32): i32 {
    let i: i32 = at
    while (isDigitByte(byteAt(this.text, i))) {
      i = plusOf(i, 1)
    }
    return i
  }

  /**
   * The end of the number whose first digit is at `at`, setting `numberEnd`
   * and `numberBad`. A `0` is a whole number by itself, so `01` is two.
   */
  private scanNumber(at: i32): i32 {
    let i: i32 = byteAt(this.text, at) === JSON_RECOVER_ZERO ? plusOf(at, 1) : this.digitsEnd(at)
    this.numberBad = false
    this.numberEnd = i
    if (byteAt(this.text, i) === 46) {
      const fraction: i32 = plusOf(i, 1)
      i = this.digitsEnd(fraction)
      this.numberEnd = i
      if (i === fraction) {
        this.inside = JSON_RECOVER_ERR_UNEXPECTED_END_OF_NUMBER
        this.numberBad = true
        return i
      }
    }
    // `e` or `E`.
    if ((byteAt(this.text, i) | 32) === 101) {
      const sign: i32 = byteAt(this.text, plusOf(i, 1))
      const exponent: i32 = sign === 43 || sign === JSON_RECOVER_MINUS ? plusOf(i, 2) : plusOf(i, 1)
      i = this.digitsEnd(exponent)
      if (i === exponent) {
        this.inside = JSON_RECOVER_ERR_UNEXPECTED_END_OF_NUMBER
      } else {
        this.numberEnd = i
      }
    }
    return i
  }

  /** Reads the comment whose second character is at `at` into `end`; `false` when none starts there. */
  private scanComment(at: i32): boolean {
    const c: i32 = byteAt(this.text, at)
    const length: i32 = toI32(this.text.length)
    let i: i32 = plusOf(at, 1)
    if (c === JSON_RECOVER_SLASH) {
      while (i < length && breakAt(this.text, i) === 0) {
        i = plusOf(i, 1)
      }
      this.end = i
      return true
    }
    if (c !== JSON_RECOVER_STAR) {
      return false
    }
    while (i < length) {
      if (
        byteAt(this.text, i) === JSON_RECOVER_STAR &&
        byteAt(this.text, plusOf(i, 1)) === JSON_RECOVER_SLASH
      ) {
        this.end = plusOf(i, 2)
        return true
      }
      i = plusOf(i, 1)
    }
    this.end = i
    this.inside = JSON_RECOVER_ERR_UNEXPECTED_END_OF_COMMENT
    return true
  }

  /**
   * Decodes the string whose first character is at `at` into `bytes`, after
   * the keys, and answers its end: past the closing quote, or at the line
   * break or end of the text that cuts it short.
   */
  private scanString(at: i32): i32 {
    this.byteTop = this.keyBytes
    this.escaped = false
    this.high = -1
    let i: i32 = at
    let c: i32 = byteAt(this.text, i)
    while (c >= 0 && c !== JSON_RECOVER_QUOTE && c !== 10 && c !== 13) {
      if (c === JSON_RECOVER_BACKSLASH) {
        this.escaped = true
        i = this.scanEscape(plusOf(i, 1))
      } else {
        if (c < 32) {
          this.inside = JSON_RECOVER_ERR_INVALID_CHARACTER
        }
        this.putByte(c)
        this.high = -1
        i = plusOf(i, 1)
      }
      c = byteAt(this.text, i)
    }
    if (c === JSON_RECOVER_QUOTE) {
      return plusOf(i, 1)
    }
    this.inside = JSON_RECOVER_ERR_UNEXPECTED_END_OF_STRING
    return i
  }

  /** Decodes the escape whose character after the backslash is at `at`, and answers its end. */
  private scanEscape(at: i32): i32 {
    const c: i32 = byteAt(this.text, at)
    if (c < 0) {
      return at
    }
    if (c === 117) {
      return this.scanHex(plusOf(at, 1))
    }
    const plain: i32 = escapeOf(c)
    if (plain >= 0) {
      this.putUnit(plain)
      return plusOf(at, 1)
    }
    this.inside = JSON_RECOVER_ERR_INVALID_ESCAPE_CHARACTER
    // The whole character goes, however many bytes it is.
    let i: i32 = plusOf(at, 1)
    let more: i32 = 0
    if (c >= 240) {
      more = 3
    } else if (c >= 224) {
      more = 2
    } else if (c >= 192) {
      more = 1
    }
    let code: i32 = 0
    while (more > 0 && (byteAt(this.text, i) & 192) === 128) {
      code = ((code & 1023) << 6) | (byteAt(this.text, i) & 63)
      i = plusOf(i, 1)
      more -= 1
    }
    // All but one: jsonc-parser drops one UTF-16 unit, and a character of four
    // bytes is two, so its low surrogate is left in the string.
    if (c >= 240 && more === 0) {
      this.putUnit((code & 1023) | 56320)
    }
    return i
  }

  /** Decodes the four digits of a `\u` escape from `at` on, and answers their end; fewer leave nothing. */
  private scanHex(at: i32): i32 {
    let code: i32 = 0
    let i: i32 = at
    for (let n: i32 = 0; n < 4; n += 1) {
      const digit: i32 = hexOf(byteAt(this.text, i))
      if (digit < 0) {
        this.inside = JSON_RECOVER_ERR_INVALID_UNICODE
        return i
      }
      code = ((code & 4095) << 4) | digit
      i = plusOf(i, 1)
    }
    this.putUnit(code)
    return i
  }

  /**
   * Appends one UTF-16 unit as UTF-8. A low surrogate joins the high one an
   * escape left just before it into one character; a surrogate alone is its own
   * three bytes, as a compiled string holds it.
   */
  private putUnit(unit: i32): void {
    const kind: i32 = unit & 64512
    const high: i32 = this.high
    this.high = kind === 55296 ? unit : -1
    if (kind === 56320 && high >= 0 && this.byteTop >= 3) {
      this.byteTop = plusOf(this.byteTop, -3)
      // The 64 is the 65536 a pair counts from, before the shift.
      const code: i32 = (((high & 1023) + 64) << 10) | (unit & 1023)
      this.putByte((code >> 18) | 240)
      this.putByte(((code >> 12) & 63) | 128)
      this.putByte(((code >> 6) & 63) | 128)
      this.putByte((code & 63) | 128)
    } else if (unit < 128) {
      this.putByte(unit)
    } else {
      if (unit < 2048) {
        this.putByte((unit >> 6) | 192)
      } else {
        this.putByte((unit >> 12) | 224)
        this.putByte(((unit >> 6) & 63) | 128)
      }
      this.putByte((unit & 63) | 128)
    }
  }

  /** Appends one byte to `bytes`. */
  private putByte(b: i32): void {
    const { bytes, byteTop: at } = this
    if (at >= 0 && at < toI32(bytes.length)) {
      bytes[at] = toU8(b)
    } else {
      bytes.push(toU8(b))
    }
    this.byteTop = plusOf(at, 1)
  }
}

/** `a[i]`, or `-1` when there is no such element. */
const intAt = (a: i32[], i: i32): i32 => (i >= 0 && i < toI32(a.length) ? a[i] : -1)

/** Sets `a[i]`, adding it when `i` is the length; every array here is filled from its start. */
const putInt = (a: i32[], i: i32, x: i32): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = x
  } else if (i === toI32(a.length)) {
    a.push(x)
  }
}

/** `to - from`, or `0` when that is not a length. */
const lessOf = (to: i32, from: i32): i32 => (from < 0 || to < from ? 0 : to - from)

/** `at + n`, or the largest `i32` when that is nearer: past the end of every text and array. */
const plusOf = (at: i32, n: i32): i32 => stepOf(at, n, 2147483647)

/** `at + n`, or `most` when that is nearer. */
const stepOf = (at: i32, n: i32, most: i32): i32 => {
  const end: i64 = toI64(at) + toI64(n)
  return end < toI64(most) ? toI32(end) : most
}

/** Byte `i` of `text`, or `JSON_RECOVER_EOF` past its end. */
const byteAt = (text: string, i: i32): i32 =>
  i >= 0 && i < toI32(text.length) ? toI32(text.charCodeAt(i)) : JSON_RECOVER_EOF

/** Whether `c` is one of `{}[],:`. */
const isMark = (c: i32): boolean =>
  c === JSON_RECOVER_OPEN_OBJECT ||
  c === JSON_RECOVER_CLOSE_OBJECT ||
  c === JSON_RECOVER_OPEN_ARRAY ||
  c === JSON_RECOVER_CLOSE_ARRAY ||
  c === JSON_RECOVER_COMMA ||
  c === JSON_RECOVER_COLON

/** Whether `c` is `0` to `9`. */
const isDigitByte = (c: i32): boolean => c >= JSON_RECOVER_ZERO && c <= 57

/** The value of hexadecimal digit `c`, or `-1`. */
const hexOf = (c: i32): i32 => {
  if (isDigitByte(c)) {
    return c - 48
  }
  if (c >= 97 && c <= 102) {
    return c - 87
  }
  return c >= 65 && c <= 70 ? c - 55 : -1
}

/** What backslash and `c` stand for, or `-1` when it is no escape; `u` is the caller's. */
const escapeOf = (c: i32): i32 => {
  if (c === JSON_RECOVER_QUOTE || c === JSON_RECOVER_BACKSLASH || c === JSON_RECOVER_SLASH) {
    return c
  }
  if (c === 98) {
    return 8
  }
  if (c === 102) {
    return 12
  }
  if (c === 110) {
    return 10
  }
  if (c === 114) {
    return 13
  }
  return c === 116 ? 9 : -1
}

/** How many bytes the line break at `i` has, `0` for none there: LF, CR, U+2028 or U+2029. */
const breakAt = (text: string, i: i32): i32 => {
  const c: i32 = byteAt(text, i)
  if (c === 10 || c === 13) {
    return 1
  }
  if (c !== 226 || byteAt(text, plusOf(i, 1)) !== 128) {
    return 0
  }
  const last: i32 = byteAt(text, plusOf(i, 2))
  return last === 168 || last === 169 ? 3 : 0
}

/**
 * How many bytes the blank or line break at `i` has, `0` for none there.
 * jsonc-parser's blanks are more than JSON's: vertical tab, form feed, the
 * no-break space, U+1680, U+2000 to U+200B, U+202F, U+205F, U+3000 and U+FEFF.
 */
const gapAt = (text: string, i: i32): i32 => {
  const c: i32 = byteAt(text, i)
  if (c < 128) {
    return c === 32 || (c >= 9 && c <= 13) ? 1 : 0
  }
  const second: i32 = byteAt(text, plusOf(i, 1))
  if (c === 194) {
    return second === 160 ? 2 : 0
  }
  if (c !== 225 && c !== 226 && c !== 227 && c !== 239) {
    return 0
  }
  const last: i32 = byteAt(text, plusOf(i, 2))
  if (c === 225) {
    return second === 154 && last === 128 ? 3 : 0
  }
  if (c === 227) {
    return second === 128 && last === 128 ? 3 : 0
  }
  if (c === 239) {
    return second === 187 && last === 191 ? 3 : 0
  }
  if (second === 129) {
    return last === 159 ? 3 : 0
  }
  return second === 128 && ((last >= 128 && last <= 139) || last === 168 || last === 169 || last === 175)
    ? 3
    : 0
}
