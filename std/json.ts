/**
 * `std/json` — the value of a field, or of several, of one flat JSON object;
 * and `JsonWriter`, which writes any JSON value into a byte buffer.
 *
 * The reader exists because the compiler's own machine-readable surface is
 * JSON: under `--json` every diagnostic is one flat object on a line of
 * stdout, whose `code` is a stable rule identifier (`AGENTS.md`, and `docs/wp12-release.md` for the
 * exit-code bands). A Nish program that reads that surface — a wrapper, an
 * editor plug-in, or `tests/nish/cli.ts`, which pins the contract — needs the
 * value of a named field and nothing else, and the language has no `JSON.parse`
 * to give it.
 *
 * So the reading half is a **reader, not a parser**, and the difference is
 * worth stating:
 *
 *   - It answers **text**. A string field comes back with its escapes decoded
 *     and without its quotes; a number, a `true` or a `null` comes back as the
 *     bytes it was written with, for `parseInt` or `===` at the call site. A
 *     field whose value is `null` and one whose value is the *string* `"null"`
 *     therefore answer the same thing, which is the one ambiguity a program that
 *     needs to tell them apart cannot live with — and the sign that it wants a
 *     real parser rather than this.
 *   - It answers `null` for a field that is not there, so "absent" and "empty"
 *     stay apart the way they do in `getenv`.
 *   - It **does not validate**. A nested object or array is stepped over so that
 *     the fields after it are still reachable, and a truncated object still
 *     answers the fields that precede the truncation. A program that has to know
 *     whether the whole line was well-formed is asking a question this does not
 *     answer.
 *
 * The reader is two exported functions, and few on purpose. A `std/` module
 * is compiled into the program that imports it and the symbol namespace is
 * flat (`std/README.md`), so every name here is a name its importer cannot
 * use: every helper is `json`-prefixed or a method of `JsonWriter`. Splitting a
 * stream into lines and picking the ones that start with `{` is two calls the
 * caller already has — `splitLines` from `std/text` and `startsWith` — and
 * duplicating them here would cost more names than it saves.
 *
 *     import { jsonField } from "nish/json";
 *
 *     for (const line of splitLines(stdout)) {
 *       if (!line.startsWith("{")) {
 *         continue;
 *       }
 *       const code = jsonField(line, "code");
 *       if (code !== null && code === "NL0003") {
 *         panic("the compiler crashed");
 *       }
 *     }
 *
 * `jsonField` scans from the start of the line on every call, so a caller that
 * wants three fields of each line reads each line three times. `jsonFields`
 * reads it once: `jsonFields(line, ["code", "line", "message"])` answers an
 * array whose slot `k` is exactly what `jsonField(line, names[k])` answers —
 * absent, first-of-a-duplicate and malformed input included — because the two
 * share the step that reads one member (`jsonReadMember`) and stop at the same
 * one. Its array goes back to the caller with the values in it, so a loop that
 * calls it keeps its per-pass arena release, as one calling `jsonField` does;
 * `jsonFields`' own comment says when that holds.
 *
 * **The writer** is for the other direction: a server's response body
 * (WP34 N11, whose first caller is a TechEmpower `/json` entry writing
 * `{"message":"Hello, World!"}` on every request). `JsonWriter` writes into a
 * `u8[]` the caller owns and reuses, puts in every comma and colon itself,
 * and allocates nothing per call except an `f64`'s digits, which it gives back
 * before the call returns. What it writes is byte for byte what
 * `JSON.stringify` writes for the same value: the seven short escapes and
 * `\u00xx` below `0x20`, `/` and `0x7f` as themselves, integers as their
 * digits, an `f64` as `String(v)` spells it with `-0` as `0`, and NaN and the
 * infinities as `null`. `jsonStringifyString` is the same string rule
 * answered as a string.
 *
 * **Two modes**, both off by default and both kept across `reset`, so a server
 * sets them once. `setIndent(n)` and `setIndentTab()` write what
 * `JSON.stringify(v, null, n)` and `JSON.stringify(v, null, "\t")` write: one
 * member or element a line, `": "` after a key, an empty `{}` or `[]` on one
 * line, and `n` clamped to 10. The indent is one byte stored as many times as
 * the depth asks, so the indented text allocates no more than the minified one,
 * and a `raw` fragment is copied as it is, not re-indented.
 *
 *  `setStrict(true)` makes NaN and the infinities, which JSON cannot spell, the
 *  sticky `JSON_WRITE_NON_FINITE` instead of `null`: for a caller to whom a
 *  `null` where a number was due would be a silently corrupt record.
 *
 * **Misuse is a sticky code**, as in `nish/net/hpack`: never a panic, and no
 * `Result` to carry on the hot path. The first call that cannot be honoured
 * sets `failed` to a negative `JSON_WRITE_*` code — a value where a key is due,
 * a key where a value is due, an unbalanced or mismatched `end*`, nesting past
 * `JSON_WRITER_MAX_DEPTH`, a buffer with no room, a second top-level value, a
 * bad `raw` window or `start`, a non-finite `f64` in strict mode — and every
 * later call does nothing.
 *
 *  A call that fails writes nothing past `buf.length` (a full buffer is checked
 *  before the bytes go in, never by the bounds check), so the caller writes the
 *  whole value, reads `failed` once at the end, and grows the buffer and retries
 *  or answers a 500. `complete()` says whether one whole value was written with
 *  every container closed.
 *
 * **A string is its bytes** (WP33 class C, `docs/wp33-round-trip.md` §3.2,
 * the first row). The writer escapes by byte and copies every byte at or
 * above `0x80`, so UTF-8 text comes out as the UTF-8 that `JSON.stringify`'s
 * answer encodes to, and a string that is not UTF-8 — a lone `0xFF` — comes
 * out raw, where no Node string could hold it in the first place. Under Node
 * the same source reads UTF-16 units, which agree on ASCII and only there;
 * `tests/link/std_json_writer` pins both edges natively, and its `node.ts`
 * is the ASCII half that `tests/run.js` holds to `JSON.stringify` under Node.
 *
 * Every offset here is a **byte** offset and every width is spelled, with each
 * length and byte a builtin answers read through `toI32` — `.length` and
 * `charCodeAt` answer `number`, which is `f64` under `--number-mode f64`, so the
 * conversion is what makes this one module in both modes rather than two
 * (`docs/wp26-stdlib.md` §4).
 */

import { hexCodeValue } from "nish/atoms/hex"
import {
  putDecimalI32,
  putDecimalI64,
  skipJsonPlain,
  tryCopyBytes,
  trySetU32LE,
  trySetU64LE,
} from "nish/bytes"

const JSON_BACKSPACE: i32 = 8
const JSON_TAB: i32 = 9
const JSON_NEWLINE: i32 = 10
const JSON_FORM_FEED: i32 = 12
const JSON_CARRIAGE_RETURN: i32 = 13
const JSON_SPACE: i32 = 32
const JSON_QUOTE: i32 = 34
const JSON_COMMA: i32 = 44
const JSON_COLON: i32 = 58
const JSON_BACKSLASH: i32 = 92
const JSON_LETTER_U: i32 = 117
const JSON_OPEN_BRACKET: i32 = 91
const JSON_CLOSE_BRACKET: i32 = 93
const JSON_OPEN_BRACE: i32 = 123
const JSON_CLOSE_BRACE: i32 = 125
/**
 * The UTF-8 tags a `\u` escape is rebuilt out of: a two-byte lead is
 * `110xxxxx`, a three-byte lead `1110xxxx`, a continuation byte `10xxxxxx`, and
 * `LOW_SIX` is the six bits each continuation carries.
 *
 * They are named constants rather than the literals `192`, `224`, `128` and `63`
 * for a reason that is the module's rule and not a style preference: a bare
 * numeric literal is a `number`, which is an `f64` under `--number-mode f64`, so
 * `192 + (code >> 6)` adds an `f64` to an `i32` there and does not compile at all
 * (`docs/wp26-stdlib.md` §4, and `tests/link/std_text_f64` is what says so). A
 * constant declared `i32` means the same thing in both modes.
 */
const JSON_UTF8_TWO_BYTE_LEAD: i32 = 192
const JSON_UTF8_THREE_BYTE_LEAD: i32 = 224
const JSON_UTF8_CONTINUATION: i32 = 128
const JSON_UTF8_LOW_SIX: i32 = 63
/** The first code point that needs two UTF-8 bytes, and the first that needs three. */
const JSON_UTF8_TWO_BYTE_FLOOR: i32 = 128
const JSON_UTF8_THREE_BYTE_FLOOR: i32 = 2048

/** The four bytes JSON allows between tokens. */
const jsonIsBlankByte = (code: i32): boolean =>
  code === JSON_SPACE || code === JSON_TAB || code === JSON_NEWLINE || code === JSON_CARRIAGE_RETURN

/**
 * The first index at or after `from` that is not blank, or the length.
 *
 * Every caller hands in an index it has already found, so `from` is never
 * negative; the guard says so in a form the bounds proof reads, and is what
 * lets the loop below read `text` without a check.
 */
const jsonSkipBlank = (text: string, from: i32): i32 => {
  if (from < 0) {
    return from
  }
  const length: i32 = toI32(text.length)
  let i: i32 = from
  while (i < length && jsonIsBlankByte(toI32(text.charCodeAt(i)))) {
    i += 1
  }
  return i
}

/**
 * How many bytes of a string body the scanners read one at a time before they
 * hand the rest to `jsonClosingQuote`. A key or a short value ends inside
 * them, and for those a call into the runtime costs more than the bytes do.
 */
const JSON_INLINE_SCAN: i32 = 16

/**
 * The index of the closing quote of a string body that has run on past the
 * bytes the scanners read one at a time, searching from `start`, a byte no
 * backslash has taken; `-1` when no quote closes it.
 *
 * The body is not walked: `indexOf` jumps to the next quote, which is one
 * `memchr` in the runtime, and the run of backslashes just before that quote
 * says whether it is escaped. The byte before the run is not a backslash — at
 * the latest it is the opening quote — so the run starts where an escape can:
 * an odd run ends in a backslash that takes this quote, and an even one is
 * pairs of `\\` that leave it alone. The run may reach back past `start`, and
 * that changes nothing: what lies before `start` ends on a byte no escape took,
 * so any backslashes there are whole pairs. An escaped quote moves the search
 * one byte past it, and the next run's count stops at that quote, so every
 * backslash is counted once.
 *
 * The byte loops stay in the scanners rather than in here: most strings end
 * in them and never make this call.
 */
const jsonClosingQuote = (text: string, start: i32): i32 => {
  const length: i32 = toI32(text.length)
  if (start < 0) {
    return -1
  }
  let quote: i32 = toI32(text.indexOf('"', start))
  // `quote >= start` is false for the `-1` of a miss, and implies `quote >= 0`,
  // which is spelled out because the bounds proof does not chain the two.
  while (quote >= 0 && quote >= start && quote < length) {
    // The count stops at the opening quote at the latest, so `j >= 0` always
    // holds, and `j < length` does because `j` starts below `quote`; both are
    // spelled out because the bounds proof reads neither from a decrement of a
    // callee's answer.
    let j: i32 = quote - 1
    while (j >= 0 && j < length && toI32(text.charCodeAt(j)) === JSON_BACKSLASH) {
      j -= 1
    }
    // The run of backslashes is `quote - 1 - j` long, which is even exactly
    // when `quote` and `j` differ in their lowest bit.
    if (((quote ^ j) & 1) === 1) {
      return quote
    }
    quote = toI32(text.indexOf('"', quote + 1))
  }
  return -1
}

/**
 * Where the `count` bytes from `at` end, `at + count`, when they end by
 * `length`; `-1` when any of the three is negative or they run past it. Written
 * as differences, each of which `src/analysis/bounds.ts` proves, so the end needs no
 * overflow check and no cast through `u32`. A `-1` means only a span that
 * runs past `length` (a full writer); no sum of in-range values wraps to it.
 */
const jsonSpanEnd = (length: i32, at: i32, count: i32): i32 => {
  if (length < 0 || at < 0 || count < 0) {
    return -1
  }
  const room: i32 = length - at
  if (room < 0) {
    return -1
  }
  const gap: i32 = room - count
  return gap < 0 ? -1 : length - gap
}

/**
 * The index just past the string literal whose opening quote is at `at`, or `-1`
 * when the quote is never closed. A backslash takes the byte after it with it,
 * which is all a scanner needs to know about escapes: `\"` cannot end the
 * literal and `\\` cannot make the next quote an escape. The first
 * `JSON_INLINE_SCAN` bytes are read here and the rest searched by
 * `jsonClosingQuote`; the step over an escape can take the cursor one past
 * them, which is still a byte no backslash has taken.
 */
const jsonEndOfString = (text: string, at: i32): i32 => {
  const length: i32 = toI32(text.length)
  if (at < 0 || at >= length) {
    return -1
  }
  let i: i32 = at + 1
  // The first `JSON_INLINE_SCAN` bytes after the quote, or all of them when
  // fewer are left.
  const ahead: i32 = jsonSpanEnd(length, i, JSON_INLINE_SCAN)
  const stop: i32 = ahead < 0 ? length : ahead
  // `i < length` follows from `i < stop`, and is there for the bounds proof.
  while (i < stop && i < length) {
    const code: i32 = toI32(text.charCodeAt(i))
    if (code === JSON_BACKSLASH) {
      // A backslash in the last two bytes leaves no byte for a closing quote.
      if (i >= length - 2) {
        return -1
      }
      i += 2
      continue
    }
    if (code === JSON_QUOTE) {
      return i + 1
    }
    i += 1
  }
  if (i >= length) {
    return -1
  }
  const quote: i32 = jsonClosingQuote(text, i)
  // A quote found is an index of `text`, so the second test never holds; it
  // is the bound one past the quote is proved by.
  return quote < 0 || quote >= length ? -1 : quote + 1
}

/**
 * The index just past the value that starts at `at`, or `-1` when it does not
 * end.
 *
 * A string ends at its quote and an object or array at the closer that brings
 * the depth back to zero, with strings inside it skipped whole so that a `}` in
 * a message cannot close it. Anything else — a number, `true`, `false`, `null` —
 * ends at the first byte that cannot be part of it, which is the comma, the
 * closer or the blank that follows.
 *
 * A string value goes through the same loop as a string inside an object, and
 * ends where its closing quote leaves the loop at depth zero. Each string is
 * read as `jsonEndOfString` reads one, its first `JSON_INLINE_SCAN` bytes a
 * byte at a time and the rest searched by `jsonClosingQuote`, and the byte loop
 * is written out here rather than called: a call to `jsonEndOfString` from
 * a second site is one LLVM stops inlining into `jsonReadMember`, and a call
 * per string is what a line of short strings feels most.
 */
const jsonEndOfValue = (text: string, at: i32): i32 => {
  const length: i32 = toI32(text.length)
  if (at < 0 || at >= length) {
    return -1
  }
  const first: i32 = toI32(text.charCodeAt(at))
  if (first === JSON_QUOTE || first === JSON_OPEN_BRACE || first === JSON_OPEN_BRACKET) {
    // Unsigned, because it cannot wrap either way: each opener is a byte of
    // `text`, so the count stays below `length`, and a closer is only ever met
    // at depth 1 or more, since the value's first byte is the only one read at
    // depth 0 and is an opener or a quote.
    let depth: u32 = 0
    let i: i32 = at
    // `i >= 0` always holds — `i` starts at `at` and only moves forward — and
    // is in the test because a long string moves `i` to where
    // `jsonClosingQuote` answers, and a cursor assigned a callee's answer is
    // one the bounds proof stops following.
    while (i >= 0 && i < length) {
      const code: i32 = toI32(text.charCodeAt(i))
      if (code === JSON_QUOTE) {
        let j: i32 = i + 1
        // As `jsonEndOfString` bounds its inline scan.
        const ahead: i32 = jsonSpanEnd(length, j, JSON_INLINE_SCAN)
        const stop: i32 = ahead < 0 ? length : ahead
        let close: i32 = -1
        while (j < stop && j < length) {
          const inner: i32 = toI32(text.charCodeAt(j))
          if (inner === JSON_BACKSLASH) {
            // A backslash in the last two bytes leaves no byte for a closing quote.
            if (j >= length - 2) {
              return -1
            }
            j += 2
            continue
          }
          if (inner === JSON_QUOTE) {
            close = j
            break
          }
          j += 1
        }
        if (close < 0) {
          if (j >= length) {
            return -1
          }
          close = jsonClosingQuote(text, j)
          if (close < 0) {
            return -1
          }
        }
        // A quote found is an index of `text`, so this never returns; it is
        // the bound one past the quote is proved by.
        if (close >= length) {
          return -1
        }
        const after: i32 = close + 1
        if (depth === 0) {
          return after
        }
        i = after
        continue
      }
      if (code === JSON_OPEN_BRACE || code === JSON_OPEN_BRACKET) {
        depth += 1
      } else if (code === JSON_CLOSE_BRACE || code === JSON_CLOSE_BRACKET) {
        depth -= 1
        if (depth === 0) {
          return i + 1
        }
      }
      i += 1
    }
    return -1
  }
  let i: i32 = at
  while (i < length) {
    const code: i32 = toI32(text.charCodeAt(i))
    if (code === JSON_COMMA || code === JSON_CLOSE_BRACE || code === JSON_CLOSE_BRACKET) {
      return i
    }
    if (jsonIsBlankByte(code)) {
      return i
    }
    i += 1
  }
  return length
}

/** The four hex digits at `at` as one code point, or `-1` when they are not four hex digits. */
const jsonHex4 = (text: string, at: i32, end: i32): i32 => {
  // Fewer than four bytes before `end`; with `at >= 0`, every `end` below 4 is.
  // Both callers pass `at >= 0` and `end <= text.length`, and the guard says so
  // because it is what proves the four reads below in range.
  if (at < 0 || end < 4 || end > toI32(text.length) || at > end - 4) {
    return -1
  }
  const d0: i32 = hexCodeValue(toI32(text.charCodeAt(at)))
  const d1: i32 = hexCodeValue(toI32(text.charCodeAt(at + 1)))
  const d2: i32 = hexCodeValue(toI32(text.charCodeAt(at + 2)))
  const d3: i32 = hexCodeValue(toI32(text.charCodeAt(at + 3)))
  // A digit is 0 to 15 and a miss is `-1`, so the `or` is negative exactly
  // when one of them missed, and the shifts place four nibbles without overlap.
  if ((d0 | d1 | d2 | d3) < 0) {
    return -1
  }
  return (d0 << 12) | (d1 << 8) | (d2 << 4) | d3
}

/**
 * `code` as UTF-8, one to three bytes.
 *
 * A surrogate pair is **not** recombined: each half becomes its own three-byte
 * sequence, which is what `😀` reads as here. Nothing this module
 * exists to read produces one — `JSON.stringify`, and `jsonQuote` in
 * `src/support/strings.ts` which matches it byte for byte, escape only the seven short
 * forms and `\u00xx` below `0x20`, and pass every other byte through as itself —
 * so the alternative would be code with no caller to keep it honest.
 */
const jsonUtf8 = (code: i32): string => {
  if (code < JSON_UTF8_TWO_BYTE_FLOOR) {
    return String.fromCharCode(code)
  }
  if (code < JSON_UTF8_THREE_BYTE_FLOOR) {
    const lead: string = String.fromCharCode(JSON_UTF8_TWO_BYTE_LEAD + (code >> 6))
    return `${lead}${String.fromCharCode(JSON_UTF8_CONTINUATION + (code & JSON_UTF8_LOW_SIX))}`
  }
  const lead: string = String.fromCharCode(JSON_UTF8_THREE_BYTE_LEAD + (code >> 12))
  const middle: string = String.fromCharCode(JSON_UTF8_CONTINUATION + ((code >> 6) & JSON_UTF8_LOW_SIX))
  return `${lead}${middle}${String.fromCharCode(JSON_UTF8_CONTINUATION + (code & JSON_UTF8_LOW_SIX))}`
}

/** The number of bytes `jsonUtf8(code)` answers. */
const jsonUtf8Width = (code: i32): i32 => {
  if (code < JSON_UTF8_TWO_BYTE_FLOOR) {
    return 1
  }
  if (code < JSON_UTF8_THREE_BYTE_FLOOR) {
    return 2
  }
  return 3
}

/**
 * Byte `k` of the `width` bytes `jsonUtf8(code)` answers: its arithmetic, one
 * byte at a time, for a caller that compares the bytes rather than keeps them.
 */
const jsonUtf8Byte = (code: i32, width: i32, k: i32): i32 => {
  // `width` is 1, 2 or 3; `<= 1` reads the same and keeps `width - 1` below
  // from wrapping.
  if (width <= 1) {
    return code
  }
  if (k === 0) {
    if (width === 2) {
      return JSON_UTF8_TWO_BYTE_LEAD + (code >> 6)
    }
    return JSON_UTF8_THREE_BYTE_LEAD + (code >> 12)
  }
  if (k === width - 1) {
    return JSON_UTF8_CONTINUATION + (code & JSON_UTF8_LOW_SIX)
  }
  return JSON_UTF8_CONTINUATION + ((code >> 6) & JSON_UTF8_LOW_SIX)
}

/**
 * The bytes of `text[at..end)` with the JSON escapes decoded — the body of a
 * string literal, without its quotes.
 *
 * A literal with no backslash in it is answered as a substring, which is the
 * common case and the whole reason for the first loop: a diagnostic's `file` and
 * `code` never carry an escape, and building them out of parts would allocate an
 * array to copy a string that was already there. An unknown escape stands for
 * the byte it escapes, which is what `\"`, `\\` and `\/` want and is the lenient
 * reading of anything else.
 */
const jsonUnescape = (text: string, at: i32, end: i32): string => {
  // Both callers pass the inside of a literal the scanners found, so
  // `0 <= at <= end <= text.length` always holds. Saying so here (the proof
  // reads `end >= 0` from its own test, not from `at`) is what proves every
  // read and step below in range and drops the `substring` clamps.
  if (at < 0 || end < 0 || end > toI32(text.length)) {
    return ""
  }
  let i: i32 = at
  while (i < end && toI32(text.charCodeAt(i)) !== JSON_BACKSLASH) {
    i += 1
  }
  if (i >= end) {
    return text.substring(at, end)
  }
  const parts: string[] = []
  let start: i32 = at
  while (i < end) {
    if (toI32(text.charCodeAt(i)) !== JSON_BACKSLASH) {
      i += 1
      continue
    }
    // `start === i` is an escape straight after another, and the empty run
    // between them adds nothing to the join. The `start >= 0` half is always
    // true — `start` is `at` or a cursor that has only moved forward — and is
    // there because `start` is reassigned in the loop, which is where the
    // bounds proof stops following it.
    if (start >= 0 && start < i) {
      parts.push(text.substring(start, i))
    }
    // A trailing backslash has nothing after it, and stands for itself.
    if (i + 1 >= end) {
      parts.push("\\")
      i += 1
      start = i
      continue
    }
    const letter: i32 = toI32(text.charCodeAt(i + 1))
    if (letter === 110) {
      parts.push("\n")
      i += 2
    } else if (letter === 116) {
      parts.push("\t")
      i += 2
    } else if (letter === 114) {
      parts.push("\r")
      i += 2
    } else if (letter === 98) {
      parts.push(String.fromCharCode(8))
      i += 2
    } else if (letter === 102) {
      parts.push(String.fromCharCode(12))
      i += 2
    } else if (letter === 117) {
      // `jsonHex4` answers `-1` for fewer than four bytes after the `u`; the
      // room is tested here too because it is what proves the step past them.
      const code: i32 = i < end - 5 ? jsonHex4(text, i + 2, end) : -1
      if (code >= 0 && i < end - 5) {
        parts.push(jsonUtf8(code))
        i += 6
      } else {
        // Not four hex digits after the `u`: the escape is broken, and copying it
        // through unchanged is the reading that loses nothing.
        parts.push("\\u")
        i += 2
      }
    } else if (letter === 0) {
      // A NUL after the backslash: the backslash stands for itself, as a
      // trailing one does, and the NUL is read next as a byte of its own.
      parts.push("\\")
      i += 1
    } else {
      parts.push(String.fromCharCode(letter))
      i += 2
    }
    start = i
  }
  parts.push(text.substring(start, end))
  return parts.join("")
}

/** Whether byte `j` of `name` is `code`; an index past either end is not. */
const jsonNameHas = (name: string, j: i32, code: i32): boolean =>
  j >= 0 && j < toI32(name.length) && toI32(name.charCodeAt(j)) === code

/**
 * Whether `jsonUnescape(text, at, end)` would answer `name`, decided without
 * building it.
 *
 * `jsonField` and `jsonFields` ask this of every key they walk past, and almost
 * every answer is no, so the question is answered the way it is asked: the literal and `name`
 * are walked together, each escape decoded where it stands, and the first byte
 * that differs ends the walk. Every escape reads as `jsonUnescape` reads it —
 * the short forms, a `\u` as the bytes `jsonUtf8` would build, a broken `\u`
 * as the two bytes `\u`, a backslash with no letter after it as itself, and
 * any other escape as the byte it escapes — so a key matches here exactly when
 * its decoded text would.
 */
const jsonKeyEquals = (text: string, at: i32, end: i32, name: string): boolean => {
  // `jsonUnescape`'s guard, for the same reason: every caller passes the
  // inside of a key `jsonReadMember` found with `jsonEndOfString`.
  if (at < 0 || end < 0 || end > toI32(text.length)) {
    return false
  }
  const nameLength: i32 = toI32(name.length)
  let i: i32 = at
  let j: i32 = 0
  while (i < end) {
    // Every step below matches at least one more byte of `name`, so a `j`
    // already at its end is a mismatch whatever comes next. `j >= 0` always
    // holds and is spelled out for the bounds proof, as is the test, which
    // the `jsonNameHas` below would answer the same way.
    if (j < 0 || j >= nameLength) {
      return false
    }
    const code: i32 = toI32(text.charCodeAt(i))
    if (code !== JSON_BACKSLASH) {
      if (!jsonNameHas(name, j, code)) {
        return false
      }
      i += 1
      j += 1
      continue
    }
    // A backslash with no letter after it is one byte of the literal, and
    // stands for itself.
    if (i + 1 >= end) {
      if (!jsonNameHas(name, j, JSON_BACKSLASH)) {
        return false
      }
      i += 1
      j += 1
      continue
    }
    const letter: i32 = toI32(text.charCodeAt(i + 1))
    if (letter === JSON_LETTER_U) {
      // `jsonUnescape`'s reading of a `\u`, and its test of the room.
      const point: i32 = i < end - 5 ? jsonHex4(text, i + 2, end) : -1
      if (point < 0 || i >= end - 5) {
        if (
          j >= nameLength - 1 ||
          !jsonNameHas(name, j, JSON_BACKSLASH) ||
          !jsonNameHas(name, j + 1, JSON_LETTER_U)
        ) {
          return false
        }
        i += 2
        j += 2
        continue
      }
      const width: i32 = jsonUtf8Width(point)
      for (let k: i32 = 0; k < width; k += 1) {
        if (j >= nameLength || !jsonNameHas(name, j, jsonUtf8Byte(point, width, k))) {
          return false
        }
        j += 1
      }
      i += 6
      continue
    }
    // Every other escape decodes to one byte.
    let decoded: i32 = letter
    if (letter === 110) {
      decoded = JSON_NEWLINE
    } else if (letter === 116) {
      decoded = JSON_TAB
    } else if (letter === 114) {
      decoded = JSON_CARRIAGE_RETURN
    } else if (letter === 98) {
      decoded = JSON_BACKSPACE
    } else if (letter === 102) {
      decoded = JSON_FORM_FEED
    } else if (letter === 0) {
      decoded = JSON_BACKSLASH
    }
    if (!jsonNameHas(name, j, decoded)) {
      return false
    }
    // A NUL after the backslash leaves the backslash standing for itself and
    // is read next as a byte of its own, so that step is one byte and every
    // other escape's two. The steps are constants rather than a variable
    // because a cursor moved by a variable is one the bounds proof stops
    // following.
    if (letter === 0) {
      i += 1
    } else {
      i += 2
    }
    j += 1
  }
  return j === nameLength
}

/**
 * Where one member of an object lies, as `jsonReadMember` found it: the inside
 * of its key literal, its value, and the opening quote of the key after it.
 *
 * It is a class so that one step can answer the four offsets together, and
 * each reader allocates exactly one, which never leaves the reader: that is
 * what keeps it a stack slot rather than an arena allocation.
 */
class JsonMember {
  /** @internal Set by `jsonReadMember` and read by `jsonField` and `jsonFields`. */
  keyAt: i32 = 0
  /** @internal Set by `jsonReadMember` and read by `jsonField` and `jsonFields`. */
  keyEnd: i32 = 0
  /** @internal Set by `jsonReadMember` and read by `jsonField` and `jsonFields`. */
  valueAt: i32 = 0
  /** @internal Set by `jsonReadMember` and read by `jsonField` and `jsonFields`. */
  valueEnd: i32 = 0
  /**
   * The opening quote of the next key, or `-1` when no comma follows the value.
   *
   * @internal Set by `jsonReadMember` and read by `jsonField` and `jsonFields`.
   */
  next: i32 = -1
}

/**
 * The opening quote of the first key of `object`, or `-1` when `object` does
 * not start, past any blanks, with a `{`.
 */
const jsonFirstKey = (object: string): i32 => {
  const length: i32 = toI32(object.length)
  const i: i32 = jsonSkipBlank(object, 0)
  // `i < 0` never holds, and is tested for the bounds proof, which does not
  // look inside `jsonSkipBlank`.
  if (i < 0 || i >= length || toI32(object.charCodeAt(i)) !== JSON_OPEN_BRACE) {
    return -1
  }
  return jsonSkipBlank(object, i + 1)
}

/**
 * Reads the member whose key's opening quote is at `at` into `member`, and
 * answers whether there was one.
 *
 * This is the per-key step `jsonField` and `jsonFields` share, so they cannot
 * disagree about where a member ends: `false` for anything that is not a key,
 * a colon and a whole value in that order, which is the point at which both
 * stop. A value need not be followed by a comma — a truncated object still
 * answers the fields before the cut — so a missing one only sets `next` to
 * `-1`, and the read that follows answers `false`.
 */
const jsonReadMember = (object: string, at: i32, member: JsonMember): boolean => {
  const length: i32 = toI32(object.length)
  // `jsonSkipBlank` never answers a negative index for a non-negative one, but
  // the bounds proof does not look inside a callee, so every cursor it answers
  // is tested for `i < 0` beside `i >= length`: the pair is what lets each read
  // below go without a check.
  if (at < 0 || at >= length || toI32(object.charCodeAt(at)) !== JSON_QUOTE) {
    return false
  }
  const keyEnd: i32 = jsonEndOfString(object, at)
  if (keyEnd < 0) {
    return false
  }
  const colon: i32 = jsonSkipBlank(object, keyEnd)
  if (colon < 0 || colon >= length || toI32(object.charCodeAt(colon)) !== JSON_COLON) {
    return false
  }
  const valueAt: i32 = jsonSkipBlank(object, colon + 1)
  const valueEnd: i32 = jsonEndOfValue(object, valueAt)
  if (valueEnd < 0) {
    return false
  }
  member.keyAt = at + 1
  member.keyEnd = keyEnd - 1
  member.valueAt = valueAt
  member.valueEnd = valueEnd
  const comma: i32 = jsonSkipBlank(object, valueEnd)
  if (comma < 0 || comma >= length || toI32(object.charCodeAt(comma)) !== JSON_COMMA) {
    member.next = -1
  } else {
    member.next = jsonSkipBlank(object, comma + 1)
  }
  return true
}

/**
 * The text a member's value answers: a string unquoted and unescaped, anything
 * else as the bytes it was written with.
 */
const jsonValueText = (object: string, member: JsonMember): string => {
  const valueAt: i32 = member.valueAt
  const valueEnd: i32 = member.valueEnd
  // `jsonReadMember` only fills in a value `jsonEndOfValue` ended, which starts
  // inside the object and never ends past it, so this changes no answer: it is
  // the range the value's first byte and its `substring` are proved in. The
  // proof reads `valueAt < valueEnd` against the length only once the length
  // test has passed, hence the two `if`s.
  if (valueAt < 0 || valueEnd > toI32(object.length)) {
    return ""
  }
  if (valueEnd <= 0 || valueAt >= valueEnd) {
    return ""
  }
  if (toI32(object.charCodeAt(valueAt)) === JSON_QUOTE) {
    // `valueEnd > 0`, so one before it is a position in `object`.
    return jsonUnescape(object, valueAt + 1, valueEnd - 1)
  }
  return object.substring(valueAt, valueEnd)
}

/**
 * The value of `name` in `object`, or `null` when the object does not have that
 * field.
 *
 * A string value comes back unquoted and unescaped; any other value comes back
 * as the bytes it was written with, so `parseInt` reads a number and `=== "true"`
 * reads a boolean. The scan is left to right and answers the **first** field of
 * that name, which is what a duplicated key means to every JSON reader that does
 * not build a map.
 *
 * A nested value is stepped over rather than searched, so `name` is a field of
 * this object and not a path into it: that is the "flat" in the module header,
 * and it is the shape the compiler's `--json` line has.
 *
 * @param object - the text of one JSON object.
 * @param name - the field to look for, matched against each key's decoded text.
 * @returns the first such field's value, or `null` when there is none.
 */
export const jsonField = (object: string, name: string): string | null => {
  const member: JsonMember = new JsonMember()
  let at: i32 = jsonFirstKey(object)
  while (jsonReadMember(object, at, member)) {
    // The key is compared where it stands rather than unescaped into a string
    // first: every key before the one asked for is a no, and a no should not
    // cost an allocation.
    if (jsonKeyEquals(object, member.keyAt, member.keyEnd, name)) {
      return jsonValueText(object, member)
    }
    at = member.next
  }
  return null
}

/**
 * The value of every one of `names` in `object`, in the order of `names`: slot
 * `k` is exactly what `jsonField(object, names[k])` answers.
 *
 * It is for a caller that wants several fields of one line — a diagnostic's
 * `code`, `line` and `message` — and would otherwise scan the line once per
 * field. This scans it once, left to right, and stops as soon as every name has
 * answered: a speed path and nothing more, since a slot is filled only once
 * and reading on could change no answer. Each slot keeps the **first** field of its name, as `jsonField`
 * does; a name asked for twice answers in both slots; and a malformed object
 * answers in each slot what `jsonField` answers for that name, because both
 * stop at the same member.
 *
 * The answer is a fresh array and the only allocation besides the values. Each
 * value is stored into it by a plain `values[k] = text` statement, and the
 * array is only pushed and stored into, tested and returned, so the values
 * travel with the array: the call lets nothing else out (LANGUAGE.md, "Memory model", a value
 * stored into an array that is returned with it). A loop calling this keeps its
 * per-pass release on a line older than the pass, as `jsonField`'s does, and a
 * `using a = arena()` block may hold the call.
 *
 * On a line built in the pass neither reader keeps the release (LANGUAGE.md,
 * "Memory model"). Reading `values` back, passing it to a function, or storing
 * it anywhere before the return would undo this; `tests/link/std_json` pins the
 * flat arena and the `using` block.
 *
 * @param object - the text of one JSON object.
 * @param names - the fields to look for.
 * @returns one value per name, in the order of `names`, each `null` when that
 *   field is missing.
 */
export const jsonFields = (object: string, names: string[]): (string | null)[] => {
  // Filled by `push` rather than sized by `new Array(n)`, whose `i32` length
  // is checked for a negative count that `names.length` can never be.
  const values: (string | null)[] = []
  for (let k: i32 = 0; k < toI32(names.length); k += 1) {
    values.push(null)
  }
  const member: JsonMember = new JsonMember()
  // Unsigned because it cannot wrap: it is counted down once per slot, when
  // the slot goes from `null` to a value, which happens once at most.
  let missing: u32 = toU32(names.length)
  let at: i32 = jsonFirstKey(object)
  while (missing > 0 && jsonReadMember(object, at, member)) {
    // A value is built once per member however many names it answers, and
    // only when one of them does.
    let text: string | null = null
    let k: i32 = 0
    // Bounded by both lengths, which are the same, because the bounds proof
    // follows each array by its own length and not by `count`.
    while (k < toI32(values.length) && k < toI32(names.length)) {
      if (values[k] === null && jsonKeyEquals(object, member.keyAt, member.keyEnd, names[k])) {
        if (text === null) {
          text = jsonValueText(object, member)
        }
        // Always true: the loop's own test. A call stands between it and the
        // store, and a call is where the bounds proof forgets a length.
        if (k < toI32(values.length)) {
          values[k] = text
        }
        missing -= 1
      }
      k += 1
    }
    at = member.next
  }
  return values
}

// ---- The writer ---------------------------------------------------------------

/** `JsonWriter.failed` while every call so far has been a well-formed write that fitted. */
export const JSON_WRITE_OK: i32 = 0
/** A value, an opener or a `raw` fragment, written in an object where a key is due. */
export const JSON_WRITE_KEY_EXPECTED: i32 = -1
/** `key` outside an object or straight after another key, or `endObject` straight after a key. */
export const JSON_WRITE_VALUE_EXPECTED: i32 = -2
/** `endObject` or `endArray` with no container open, or closing the other kind. */
export const JSON_WRITE_UNBALANCED: i32 = -3
/** A `beginObject` or `beginArray` that would nest deeper than `JSON_WRITER_MAX_DEPTH`. */
export const JSON_WRITE_TOO_DEEP: i32 = -4
/** A write that does not fit between the cursor and `buf.length`; nothing past `buf.length` is touched. */
export const JSON_WRITE_FULL: i32 = -5
/** A second value at the top level, after the first was written whole. */
export const JSON_WRITE_DONE: i32 = -6
/** A `raw` window outside its array, or a `start` outside the writer's buffer. */
export const JSON_WRITE_BAD_WINDOW: i32 = -7
/** An `f64` that is NaN or an infinity, written by a writer `setStrict(true)` made strict. */
export const JSON_WRITE_NON_FINITE: i32 = -8

/**
 * How deep a writer nests objects and arrays. The kind of each open container
 * is one bit of two `i32` fields inside the writer, so a nesting past it is
 * `JSON_WRITE_TOO_DEEP` rather than a stack that grows.
 */
export const JSON_WRITER_MAX_DEPTH: i32 = 64
/** The lowest bit, spelled `i32` so that `<<` has an `i32` on its left under `--number-mode f64` too. */
const JSON_WRITER_BIT: i32 = 1
/** The shift that moves a word's lowest bit to its highest, and its highest to its lowest with `>>>`. */
const JSON_WRITER_TOP_BIT: i32 = 31
/**
 * The widest indent, in spaces: `JSON.stringify` clamps its `space` argument
 * to 10, so a wider one writes what 10 writes. At `JSON_WRITER_MAX_DEPTH` it
 * puts 640 bytes before a line's value, which is the most a line break costs.
 */
const JSON_WRITER_MAX_INDENT: i32 = 10

const JSON_SLASH_B: i32 = 98
const JSON_SLASH_F: i32 = 102
const JSON_SLASH_N: i32 = 110
const JSON_SLASH_R: i32 = 114
const JSON_SLASH_T: i32 = 116
const JSON_DIGIT_ZERO: i32 = 48
const JSON_DECIMAL_BASE: i32 = 10
const JSON_LOWER_A: i32 = 97

/**
 * The letter of the short escape for `code` — `"`, `\`, backspace, form feed,
 * newline, carriage return or tab — or `0` when it has none.
 */
const jsonShortEscape = (code: i32): i32 => {
  if (code === JSON_QUOTE || code === JSON_BACKSLASH) {
    return code
  }
  if (code === JSON_NEWLINE) {
    return JSON_SLASH_N
  }
  if (code === JSON_TAB) {
    return JSON_SLASH_T
  }
  if (code === JSON_CARRIAGE_RETURN) {
    return JSON_SLASH_R
  }
  if (code === JSON_BACKSPACE) {
    return JSON_SLASH_B
  }
  if (code === JSON_FORM_FEED) {
    return JSON_SLASH_F
  }
  return 0
}

/**
 * One lower-case hex digit, as `JSON.stringify` writes the last two of a
 * `\u00xx`: the digit of `nibble`'s low four bits, which every caller's
 * `code >> 4` or `code & 15` already is, and whose range lets the compiler
 * prove the sum.
 */
const jsonHexByte = (nibble: i32): i32 => {
  const digit = nibble & 15
  return digit < JSON_DECIMAL_BASE ? JSON_DIGIT_ZERO + digit : JSON_LOWER_A + digit - JSON_DECIMAL_BASE
}

/** Whether byte `code` of a string goes inside the quotes as itself: JSON escapes only `"`, `\` and the bytes below a space. */
const jsonIsPlainByte = (code: i32): boolean =>
  code >= JSON_SPACE && code !== JSON_QUOTE && code !== JSON_BACKSLASH

/**
 * A JSON text written into a byte buffer the caller owns: `buf[start ..)`,
 * up to `buf.length`, with `end` the cursor. Every comma and colon is the
 * writer's, so the caller says only what the value is:
 *
 *     const w = new JsonWriter(out, 0)
 *     w.beginObject()
 *     w.key("message")
 *     w.string("Hello, World!")
 *     w.endObject()
 *     if (w.complete()) {
 *       // out[0 .. w.end) is {"message":"Hello, World!"}
 *     }
 *
 * No call allocates except `f64` (whose digits are a string the call
 * releases before it returns) and `text`: a writer reset onto the same buffer
 * for each request keeps `Arena.used()` flat, which `tests/link/std_json_writer`
 * measures over 10,000 writes.
 *
 * Misuse is a sticky code, not a panic and not a `Result` (the module header
 * has the policy). Once `failed` is negative every later call does nothing, so
 * a caller writes the whole value and reads `failed` once at the end.
 */
export class JsonWriter {
  /** The caller's buffer the text is written into; the writer never grows it. */
  buf: u8[]
  private start: i32 = 0
  /** The cursor: the bytes written are `buf[start .. end)`. */
  end: i32 = 0
  /** `JSON_WRITE_OK`, or the first `JSON_WRITE_*` code a call hit. */
  failed: i32 = 0
  /** How many containers are open. */
  depth: i32 = 0
  /**
   * The kinds of the open containers, one bit each, 1 for an object, as a
   * stack 64 bits deep: the innermost is bit 0 of `objectsLow`, an opener
   * shifts the pair left by one and a closer shifts it back. So the check
   * before every value — is the innermost container an object? — is one
   * `and` of one word, and costs the minified text nothing a cached copy
   * would save. Two `i32` words rather than an `i64` or an array, so that a
   * writer allocates nothing and the module still runs under Node, where an
   * `i64` is a BigInt.
   *
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  objectsLow: i32 = 0
  /**
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  objectsHigh: i32 = 0
  /**
   * What goes before the next key or element of the innermost container,
   * one `JSON_WRITER_SEP_*`: nothing, a comma, and in an indented text a
   * line break or a comma and a line break. The minified text tests it only
   * where it would test a "comma due" flag, against 0 and 1, so the indented
   * states cost it nothing; bit 1 is the indent and every step keeps it.
   *
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  sep: i32 = 0
  /**
   * How many `indentByte`s each level of nesting puts at the start of a line,
   * or `0` for the minified text. A mode, not a part of the text: `reset`
   * keeps it, so a writer set up once writes every text the same way.
   */
  indentWidth: i32 = 0
  /**
   * The byte an indent is made of: a space, or a tab after `setIndentTab`.
   *
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  indentByte: i32 = 32
  /**
   * Whether a key has been written in the innermost object and its value is
   * due.
   *
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  afterKey: boolean = false
  /**
   * Whether the top-level value has been written whole.
   *
   * @internal Read and written by the `jsonWriter*` free functions of this
   *   module, which do the writer's work.
   */
  done: boolean = false
  /** Whether a NaN or infinite `f64` is `JSON_WRITE_NON_FINITE` rather than `null`. Kept by `reset`. */
  strict: boolean = false

  /**
   * A writer that starts its text at `buf[start ..)`, as `reset` does.
   *
   * @param buf - the buffer to write into, which the caller keeps.
   * @param start - the offset in `buf` the text starts at.
   */
  constructor(buf: u8[], start: i32) {
    this.buf = buf
    this.reset(buf, start)
  }

  /**
   * Starts a new text at `buf[start ..)`, forgetting everything the last one
   * wrote and every error it hit: what a server calls once per response, on
   * the buffer it reuses. A `start` outside `buf` is `JSON_WRITE_BAD_WINDOW`.
   *
   * @param buf - the buffer to write into, which the caller keeps.
   * @param start - the offset in `buf` the text starts at.
   */
  reset(buf: u8[], start: i32): void {
    this.buf = buf
    this.start = start
    this.end = start
    this.depth = 0
    this.objectsLow = 0
    this.objectsHigh = 0
    this.sep = this.indentWidth !== 0 ? JSON_WRITER_SEP_INDENTED : JSON_WRITER_SEP_NONE
    this.afterKey = false
    this.done = false
    this.failed = start < 0 || start > toI32(buf.length) ? JSON_WRITE_BAD_WINDOW : JSON_WRITE_OK
  }

  /**
   * Indents the text by `spaces` spaces a level, as `JSON.stringify(v, null,
   * spaces)` does: each member and element on a line of its own, one space
   * after a key's colon, and an empty `{}` or `[]` left on one line. `spaces`
   * is clamped to 10 as `JSON.stringify` clamps it, and below 1 is the
   * minified text, the default. A mode that `reset` keeps; set it before the
   * text, since a change in the middle of one applies from the next byte.
   *
   * @param spaces - the spaces per level, 1 to 10; anything less is minified.
   */
  setIndent(spaces: i32): void {
    let width: i32 = spaces
    if (width < 0) {
      width = 0
    } else if (width > JSON_WRITER_MAX_INDENT) {
      width = JSON_WRITER_MAX_INDENT
    }
    this.indentWidth = width
    this.indentByte = JSON_SPACE
    this.sep =
      (this.sep & JSON_WRITER_SEP_COMMA) | (width !== 0 ? JSON_WRITER_SEP_INDENTED : JSON_WRITER_SEP_NONE)
  }

  /** Indents the text by one tab a level, as `JSON.stringify(v, null, "\t")` does. */
  setIndentTab(): void {
    this.indentWidth = 1
    this.indentByte = JSON_TAB
    this.sep = this.sep | JSON_WRITER_SEP_INDENTED
  }

  /**
   * Whether an `f64` that is NaN or an infinity fails the text with
   * `JSON_WRITE_NON_FINITE`, writing nothing, rather than being written as
   * the `null` `JSON.stringify` writes. Off by default; a mode that `reset`
   * keeps. Strict is for a caller to whom a `null` where a number was due is
   * a corrupt record rather than a missing one.
   *
   * @param strict - true to fail on a NaN or an infinity, false to write
   *   `null`.
   */
  setStrict(strict: boolean): void {
    this.strict = strict
  }

  /**
   * How many bytes have been written since `reset`.
   *
   * @returns the byte count, `end - start`.
   */
  written(): i32 {
    // `end` never falls below `start`, nor `start` below 0, so the test never
    // holds; it is the bound the difference is proved by.
    const start: i32 = this.start
    const end: i32 = this.end
    return start < 0 || end < start ? 0 : end - start
  }

  /**
   * Whether one whole value has been written, every container closed, and
   * nothing failed.
   *
   * @returns true when the text is one whole JSON value.
   */
  complete(): boolean {
    return this.failed === JSON_WRITE_OK && this.done
  }

  /**
   * The bytes written so far, `buf[start .. end)`, as a string. A convenience
   * that allocates a byte at a time, for a caller that wants text rather than
   * bytes; a server sends `buf` itself.
   *
   * @returns a new string of the bytes written.
   */
  text(): string {
    const buf: u8[] = this.buf
    const parts: string[] = []
    for (let k: i32 = this.start; k >= 0 && k < this.end && k < toI32(buf.length); k += 1) {
      parts.push(String.fromCharCode(toI32(buf[k])))
    }
    return parts.join("")
  }

  /**
   * Opens an object where a value is due. `JSON_WRITE_KEY_EXPECTED` inside an
   * object before its key, `JSON_WRITE_TOO_DEEP` past `JSON_WRITER_MAX_DEPTH`
   * open containers, `JSON_WRITE_DONE` after the top-level value, and
   * `JSON_WRITE_FULL` when `buf` has no room.
   */
  beginObject(): void {
    jsonWriterOpen(this, true, JSON_OPEN_BRACE)
  }

  /**
   * Closes the innermost object. `JSON_WRITE_UNBALANCED` when that is not an
   * object, or nothing is open, and `JSON_WRITE_VALUE_EXPECTED` when a key is
   * still waiting for its value.
   */
  endObject(): void {
    if (this.sep === JSON_WRITER_SEP_COMMA_BREAK) {
      jsonWriterCloseIndented(this, true, JSON_CLOSE_BRACE)
    } else {
      jsonWriterClose(this, true, JSON_CLOSE_BRACE)
    }
  }

  /** Opens an array where a value is due, with the same errors as `beginObject`. */
  beginArray(): void {
    jsonWriterOpen(this, false, JSON_OPEN_BRACKET)
  }

  /**
   * Closes the innermost array. `JSON_WRITE_UNBALANCED` when that is not an
   * array, or nothing is open.
   */
  endArray(): void {
    if (this.sep === JSON_WRITER_SEP_COMMA_BREAK) {
      jsonWriterCloseIndented(this, false, JSON_CLOSE_BRACKET)
    } else {
      jsonWriterClose(this, false, JSON_CLOSE_BRACKET)
    }
  }

  /**
   * The next member's key, with the comma before it and the colon after it.
   *
   * @param name - the key, escaped as `string` escapes a value.
   */
  key(name: string): void {
    if (this.failed !== JSON_WRITE_OK) {
      return
    }
    if (this.depth === 0 && this.done) {
      this.failed = JSON_WRITE_DONE
      return
    }
    if (!jsonWriterInObject(this) || this.afterKey) {
      this.failed = JSON_WRITE_VALUE_EXPECTED
      return
    }
    const sep: i32 = this.sep
    if (sep !== JSON_WRITER_SEP_NONE && sep !== JSON_WRITER_SEP_COMMA) {
      jsonWriterIndented(this, this.depth, name)
      return
    }
    if (putPlain(this, name, sep === JSON_WRITER_SEP_COMMA ? JSON_COMMA : 0, JSON_COLON)) {
      this.afterKey = true
      return
    }
    if (sep === JSON_WRITER_SEP_COMMA && !jsonWriterPutByte(this, JSON_COMMA)) {
      return
    }
    if (putEscaped(this, name) && jsonWriterPutByte(this, JSON_COLON)) {
      this.afterKey = true
    }
  }

  /**
   * `key` for a name that is quoted and escaped already, its colon with it:
   * when the writer is minified, in an object, owes a key and has room for all
   * of it, `quoted` goes in as one copy after the comma's one byte. Every
   * other state is `writeQuotedKeySlow`'s, which leaves the bytes, the cursor
   * and the `failed` that `key` leaves.
   *
   * @internal Called by the code `jsonEncode` writes for a class
   * (src/features/json/emit.ts), and by the compiler in place of a `key` whose
   * name is a string literal (src/features/json/literal-key.ts).
   * @param quoted - the key, quoted and escaped as `key` escapes it, then a colon.
   */
  keyQuoted(quoted: string): void {
    const buf: u8[] = this.buf
    const cap: i32 = toI32(buf.length)
    const sep: i32 = this.sep
    const n: i32 = toI32(quoted.length)
    const at: i32 = this.end
    if (
      this.failed !== JSON_WRITE_OK ||
      this.afterKey ||
      !jsonWriterInObject(this) ||
      sep < JSON_WRITER_SEP_NONE ||
      sep > JSON_WRITER_SEP_COMMA ||
      at < 0 ||
      // In u32, which cannot wrap: `at` and `n` are at most `2^31 - 1` and
      // `sep`, by the tests before it, at most 1.
      toU32(at) + toU32(sep) + toU32(n) > toU32(cap)
    ) {
      writeQuotedKeySlow(this, quoted)
      return
    }
    // The test above leaves `at` at most `cap - sep - n`, so all of it fits.
    let j: i32 = at
    if (sep === JSON_WRITER_SEP_COMMA && j < cap) {
      buf[j] = toU8(JSON_COMMA)
      j += 1
    }
    this.end = copyText(buf, j, quoted)
    this.afterKey = true
  }

  /**
   * `s` quoted and escaped as `JSON.stringify` escapes it; every other byte
   * goes through as itself.
   *
   * @param s - the text to write.
   */
  string(s: string): void {
    if (jsonWriterValueDue(this) && jsonWriterPutString(this, s)) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `key` for a name held as bytes, `bytes[off .. off + len)`, escaped exactly
   * as `key` escapes a string of those bytes, and allocating nothing: what a
   * caller that keeps its text in a byte buffer, such as `nish/json-value`'s
   * `JsonDocument`, writes without making a string per key. A window outside
   * `bytes` is `JSON_WRITE_BAD_WINDOW`, checked once, before anything is
   * written.
   *
   * @param bytes - the array holding the text.
   * @param off - the offset in `bytes` of its first byte.
   * @param len - how many bytes it is.
   */
  keyBytes(bytes: u8[], off: i32, len: i32): void {
    if (this.failed !== JSON_WRITE_OK) {
      return
    }
    if (!jsonWriterWindowOk(this, bytes, off, len)) {
      return
    }
    if (this.depth === 0 && this.done) {
      this.failed = JSON_WRITE_DONE
      return
    }
    if (!jsonWriterInObject(this) || this.afterKey) {
      this.failed = JSON_WRITE_VALUE_EXPECTED
      return
    }
    const sep: i32 = this.sep
    const indented: boolean = sep !== JSON_WRITER_SEP_NONE && sep !== JSON_WRITER_SEP_COMMA
    if (indented) {
      if (!jsonWriterBreakBeforeKey(this)) {
        return
      }
    } else if (sep === JSON_WRITER_SEP_COMMA && !jsonWriterPutByte(this, JSON_COMMA)) {
      return
    }
    if (
      jsonWriterPutBytes(this, bytes, off, len) &&
      jsonWriterPutByte(this, JSON_COLON) &&
      (!indented || jsonWriterPutByte(this, JSON_SPACE))
    ) {
      this.afterKey = true
    }
  }

  /**
   * `string` for text held as bytes, `bytes[off .. off + len)`: the same
   * quotes and escapes, byte for byte, and no allocation. A window outside
   * `bytes` is `JSON_WRITE_BAD_WINDOW`, checked once, before anything is
   * written.
   *
   * @param bytes - the array holding the text.
   * @param off - the offset in `bytes` of its first byte.
   * @param len - how many bytes it is.
   */
  stringBytes(bytes: u8[], off: i32, len: i32): void {
    if (this.failed !== JSON_WRITE_OK) {
      return
    }
    if (!jsonWriterWindowOk(this, bytes, off, len)) {
      return
    }
    if (jsonWriterValueDue(this) && jsonWriterPutBytes(this, bytes, off, len)) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `v` in decimal, as `String(v)` spells it.
   *
   * @param v - the value to write.
   */
  i32(v: i32): void {
    if (jsonWriterValueDue(this) && jsonWriterDigitsEnd(this, putI32(this.buf, this.end, v))) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `v` in decimal, as `String(v)` spells it.
   *
   * @param v - the value to write.
   */
  u32(v: u32): void {
    if (!jsonWriterValueDue(this)) {
      return
    }
    // One an `i32` holds takes `putDecimalI32`; past that, ten digits, `putDecimalI64`.
    // A module constant cannot be a `u32`.
    const i32Max: u32 = 2147483647
    const end: i32 =
      v <= i32Max ? putI32(this.buf, this.end, toI32(v)) : putDecimalI64(this.buf, this.end, toI64(v))
    if (jsonWriterDigitsEnd(this, end)) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `v` in decimal, the minimum included, as `String(v)` spells it.
   *
   * @param v - the value to write.
   */
  i64(v: i64): void {
    if (!jsonWriterValueDue(this)) {
      return
    }
    const small: boolean = v >= toI64(0) && v < toI64(JSON_SMALL_LIMIT)
    const end: i32 = small ? putI32(this.buf, this.end, toI32(v)) : putDecimalI64(this.buf, this.end, v)
    if (jsonWriterDigitsEnd(this, end)) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `v` as `String(v)` spells it, which is `JSON.stringify`'s rule: the
   * shortest digits that read back as `v`, `-0` as `0`, and `null` for NaN
   * and both infinities, which JSON cannot spell — or, once `setStrict(true)`,
   * `JSON_WRITE_NON_FINITE` for those three, with nothing written.
   *
   * @param v - the value to write.
   */
  f64(v: f64): void {
    // `v - v` is `0` for every finite `v`, and NaN for NaN and both infinities.
    if (v - v !== toF64(0)) {
      if (!this.strict) {
        this.nullValue()
      } else if (jsonWriterValueAllowed(this)) {
        this.failed = JSON_WRITE_NON_FINITE
      }
    } else if (jsonWriterValueDue(this) && jsonWriterPutF64(this, v)) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `true` or `false`.
   *
   * @param v - the value to write.
   */
  boolean(v: boolean): void {
    if (jsonWriterValueDue(this) && jsonWriterPutText(this, v ? "true" : "false")) {
      jsonWriterValueDone(this)
    }
  }

  /** `null`. The method is not named `null`, which the parser refuses as a member name. */
  nullValue(): void {
    if (jsonWriterValueDue(this) && jsonWriterPutText(this, "null")) {
      jsonWriterValueDone(this)
    }
  }

  /**
   * `bytes[off .. off + len)`, copied as it is and counted as one value: a
   * fragment the caller encoded already, such as a cached object. Nothing in
   * it is checked, so a fragment that is not one whole JSON value makes a
   * text that is not JSON either. The bytes are copied in one move
   * (`tryCopyBytes`), as if all were read before any was written, so a window
   * of the writer's own buffer comes out as it was.
   * In an indented text the fragment goes in where a value would, after its
   * line break and indent, but its own bytes are not re-indented: an object
   * fragment stays on one line, where `JSON.stringify` would spread it out.
   *
   * @param bytes - the array holding the fragment.
   * @param off - the offset in `bytes` of its first byte.
   * @param len - how many bytes it is.
   */
  raw(bytes: u8[], off: i32, len: i32): void {
    if (this.failed !== JSON_WRITE_OK) {
      return
    }
    if (off < 0 || len < 0 || off > toI32(bytes.length) - len) {
      this.failed = JSON_WRITE_BAD_WINDOW
      return
    }
    if (!jsonWriterValueDue(this)) {
      return
    }
    const buf: u8[] = this.buf
    const at: i32 = this.end
    const end: i32 = jsonSpanEnd(toI32(buf.length), at, len)
    if (end < 0) {
      this.failed = JSON_WRITE_FULL
      return
    }
    // Both windows are checked above, so this copies; were one not, nothing
    // is written and the writer stops as full.
    if (!tryCopyBytes(buf, at, bytes, off, len)) {
      this.failed = JSON_WRITE_FULL
      return
    }
    this.end = end
    jsonWriterValueDone(this)
  }
}

/** Whether the innermost open container is an object; `false` at the top level. */
const jsonWriterInObject = (w: JsonWriter): boolean => (w.objectsLow & JSON_WRITER_BIT) !== 0

/**
 * Whether a value may be written now, with the comma before it written when
 * one is due; `false`, with `failed` set, when the writer has failed, a key
 * is due, or the top-level value is already whole.
 */
const jsonWriterValueDue = (w: JsonWriter): boolean => {
  if (w.failed !== JSON_WRITE_OK) {
    return false
  }
  if (w.depth === 0) {
    if (w.done) {
      w.failed = JSON_WRITE_DONE
      return false
    }
    return true
  }
  if (w.afterKey) {
    w.afterKey = false
    return true
  }
  if (jsonWriterInObject(w)) {
    w.failed = JSON_WRITE_KEY_EXPECTED
    return false
  }
  // A comma is the common case, every element but the first, so it is
  // tested first and costs the one compare a "comma due" flag would.
  const sep: i32 = w.sep
  if (sep === JSON_WRITER_SEP_COMMA) {
    return jsonWriterPutByte(w, JSON_COMMA)
  }
  return sep === JSON_WRITER_SEP_NONE || jsonWriterIndented(w, w.depth, "")
}

/**
 * `jsonWriterValueDue`'s checks without its writes: whether a value may be
 * written now, with `failed` set to the misuse when not. Strict `f64` asks
 * it before it fails a non-finite value, so a value where a key is due, or
 * after the top-level value, keeps the code it has for every other value:
 * the first misuse wins, and a non-finite value is reported only when it is
 * the first thing wrong.
 */
const jsonWriterValueAllowed = (w: JsonWriter): boolean => {
  if (w.failed !== JSON_WRITE_OK) {
    return false
  }
  if (w.depth === 0 && w.done) {
    w.failed = JSON_WRITE_DONE
    return false
  }
  if (w.depth !== 0 && jsonWriterInObject(w) && !w.afterKey) {
    w.failed = JSON_WRITE_KEY_EXPECTED
    return false
  }
  return true
}

/** After a whole value: the next element needs a comma, and at the top level the text is done. */
const jsonWriterValueDone = (w: JsonWriter): void => {
  w.sep = w.sep | JSON_WRITER_SEP_COMMA
  if (w.depth === 0) {
    w.done = true
  }
}

/** `beginObject` and `beginArray`: the opener, and a slot for the new container. */
const jsonWriterOpen = (w: JsonWriter, object: boolean, opener: i32): void => {
  // A writer that has already failed writes nothing, deep or not.
  const depth: i32 = w.depth
  if (depth >= JSON_WRITER_MAX_DEPTH) {
    if (w.failed === JSON_WRITE_OK) {
      w.failed = JSON_WRITE_TOO_DEEP
    }
    return
  }
  if (!jsonWriterValueDue(w) || !jsonWriterPutByte(w, opener)) {
    return
  }
  const low: i32 = w.objectsLow
  w.objectsHigh = (w.objectsHigh << JSON_WRITER_BIT) | (low >>> JSON_WRITER_TOP_BIT)
  w.objectsLow = (low << JSON_WRITER_BIT) | (object ? JSON_WRITER_BIT : 0)
  w.depth = depth + 1
  w.sep = w.sep & JSON_WRITER_SEP_INDENTED
}

/** `endObject` and `endArray`: the closer, when the innermost container is of that kind and not waiting on a value. */
const jsonWriterClose = (w: JsonWriter, object: boolean, closer: i32): void => {
  if (w.failed !== JSON_WRITE_OK) {
    return
  }
  // `depth` is never negative; `<= 0` is `=== 0` in the form that bounds the step down.
  const depth: i32 = w.depth
  if (depth <= 0 || jsonWriterInObject(w) !== object) {
    w.failed = JSON_WRITE_UNBALANCED
    return
  }
  if (w.afterKey) {
    w.failed = JSON_WRITE_VALUE_EXPECTED
    return
  }
  if (jsonWriterPutByte(w, closer)) {
    w.depth = depth - 1
    const high: i32 = w.objectsHigh
    w.objectsLow = (w.objectsLow >>> JSON_WRITER_BIT) | ((high & JSON_WRITER_BIT) << JSON_WRITER_TOP_BIT)
    w.objectsHigh = high >>> JSON_WRITER_BIT
    jsonWriterValueDone(w)
  }
}

/**
 * `endObject` and `endArray` for an indented container that holds anything,
 * the one state whose closer goes on a line of its own: the line break one
 * level out, after the checks `jsonWriterClose` makes, which it then makes
 * again before it writes the closer. A separate entry, chosen by the `sep`
 * test `end*` makes, rather than a branch inside `jsonWriterClose`, which
 * stays `main`'s code and small enough for LLVM to inline into every `end*`.
 */
const jsonWriterCloseIndented = (w: JsonWriter, object: boolean, closer: i32): void => {
  const depth: i32 = w.depth
  if (
    w.failed === JSON_WRITE_OK &&
    depth > 0 &&
    jsonWriterInObject(w) === object &&
    !w.afterKey &&
    !jsonWriterIndented(w, depth - 1, "")
  ) {
    return
  }
  jsonWriterClose(w, object, closer)
}

/** One byte at the cursor, or `JSON_WRITE_FULL` when the buffer has no room for it. */
const jsonWriterPutByte = (w: JsonWriter, code: i32): boolean => {
  const buf: u8[] = w.buf
  const at: i32 = w.end
  if (at < 0 || at >= toI32(buf.length)) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(code)
  w.end = at + 1
  return true
}

/** `JsonWriter.sep` when nothing goes before the next key or element: the first in a minified container. */
const JSON_WRITER_SEP_NONE: i32 = 0
/** A comma goes first: the minified text after a key's value or an element. */
const JSON_WRITER_SEP_COMMA: i32 = 1
/** The indent bit, set in every state of an indented text; alone, a line break goes first. */
const JSON_WRITER_SEP_INDENTED: i32 = 2
/**
 * A comma and a line break go first: an indented container after it holds
 * anything, which is also when its closer goes on a line of its own, since
 * an empty `{}` or `[]` closes on the line it opened on.
 */
const JSON_WRITER_SEP_COMMA_BREAK: i32 = 3

/**
 * Everything the indented text writes that the minified one does not: at
 * `level` — the container's own depth before an element or a key, one less
 * before its closer — the comma when one is due (never before a closer), a
 * line break and the indent, then, before a key, the key `name` and `": "`.
 * It answers whether the caller goes on to write its own bytes: yes for an
 * element or a closer, no for a key, whose bytes are all written here.
 *
 * It is one function, reached only from the indented `JsonWriter.sep`
 * states, and the minified text never calls it: `key`, `jsonWriterValueDue`
 * and `jsonWriterClose` test `sep` where they tested a "comma due" flag.
 * Whether it is placing a closer or a key is read from `level` and the
 * innermost container rather than passed as a constant, so LLVM cannot fold
 * the other cases away at a call and inline what is left there, which would
 * grow those callers past what LLVM inlines into theirs and slow every
 * minified write.
 *
 * The line break and its indent go in whole or, with `JSON_WRITE_FULL`, not
 * at all; a comma before them may already be written when they do not fit,
 * as a comma before a minified key may, so a full buffer always leaves a
 * prefix of the text. The indent is `indentByte` stored `indentWidth *
 * level` times with one `fill`, so a break allocates nothing however deep it
 * is.
 */
const jsonWriterIndented = (w: JsonWriter, level: i32, name: string): boolean => {
  const closing: boolean = level !== w.depth
  if (!closing && w.sep === JSON_WRITER_SEP_COMMA_BREAK && !jsonWriterPutByte(w, JSON_COMMA)) {
    return false
  }
  const buf: u8[] = w.buf
  const at: i32 = w.end
  // In u32, which cannot wrap here: `at` is below the buffer's length, and
  // `setIndent` and `JSON_WRITER_MAX_DEPTH` keep width and level small.
  const end: u32 = toU32(at) + 1 + toU32(w.indentWidth) * toU32(level)
  if (at < 0 || at >= toI32(buf.length) || end > toU32(buf.length)) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  const stop: i32 = toI32(end)
  buf[at] = toU8(JSON_NEWLINE)
  buf.fill(toU8(w.indentByte), at + 1, stop)
  w.end = stop
  // A key is the one step that is neither a closer nor an array's element.
  if (closing || !jsonWriterInObject(w)) {
    return true
  }
  if (jsonWriterPutString(w, name) && jsonWriterPutByte(w, JSON_COLON) && jsonWriterPutByte(w, JSON_SPACE)) {
    w.afterKey = true
  }
  return false
}

/** Whether `bytes[off .. off + len)` lies inside `bytes`, for `keyBytes` and `stringBytes`; `JSON_WRITE_BAD_WINDOW` when not. */
const jsonWriterWindowOk = (w: JsonWriter, bytes: u8[], off: i32, len: i32): boolean => {
  if (off < 0 || len < 0 || off > toI32(bytes.length) - len) {
    w.failed = JSON_WRITE_BAD_WINDOW
    return false
  }
  return true
}

/**
 * The comma when one is due, a line break and the indent before a key of an
 * indented object: `jsonWriterIndented`'s first half, for `keyBytes`, whose
 * name is bytes rather than the string that function writes, and for
 * `keyQuoted`, whose name needs no scan. It is a
 * function of its own rather than a parameter of that one so that the
 * string path, which every `key` takes, is left exactly as it was. Answers
 * whether the key may follow; all of it or, with `JSON_WRITE_FULL`, none of
 * the break.
 */
const jsonWriterBreakBeforeKey = (w: JsonWriter): boolean => {
  if (w.sep === JSON_WRITER_SEP_COMMA_BREAK && !jsonWriterPutByte(w, JSON_COMMA)) {
    return false
  }
  const buf: u8[] = w.buf
  const at: i32 = w.end
  // In u32, which cannot wrap here: `at` is below the buffer's length, and
  // `setIndent` and `JSON_WRITER_MAX_DEPTH` keep width and level small.
  const end: u32 = toU32(at) + 1 + toU32(w.indentWidth) * toU32(w.depth)
  if (at < 0 || at >= toI32(buf.length) || end > toU32(buf.length)) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  const stop: i32 = toI32(end)
  buf[at] = toU8(JSON_NEWLINE)
  buf.fill(toU8(w.indentByte), at + 1, stop)
  w.end = stop
  return true
}

/**
 * `JsonWriter.keyQuoted` in every state its one copy is not for: an error, a
 * misplaced key, an indented text and a buffer about to fill. It answers each
 * of them as `key` does, in the same order. `key` writes its name and then its
 * colon, so a buffer one byte short keeps the name and fails on the colon,
 * and so does this.
 */
const writeQuotedKeySlow = (w: JsonWriter, quoted: string): void => {
  if (w.failed !== JSON_WRITE_OK) {
    return
  }
  if (w.depth === 0 && w.done) {
    w.failed = JSON_WRITE_DONE
    return
  }
  if (!jsonWriterInObject(w) || w.afterKey) {
    w.failed = JSON_WRITE_VALUE_EXPECTED
    return
  }
  const sep: i32 = w.sep
  const indented: boolean = sep !== JSON_WRITER_SEP_NONE && sep !== JSON_WRITER_SEP_COMMA
  if (indented) {
    if (!jsonWriterBreakBeforeKey(w)) {
      return
    }
  } else if (sep === JSON_WRITER_SEP_COMMA && !jsonWriterPutByte(w, JSON_COMMA)) {
    return
  }
  const buf: u8[] = w.buf
  const cap: i32 = toI32(buf.length)
  const n: i32 = toI32(quoted.length)
  const at: i32 = w.end
  if (at < 0 || at > cap) {
    w.failed = JSON_WRITE_FULL
    return
  }
  const room: i32 = cap - at
  if (room < n - 1) {
    fillQuotedKey(buf, at, quoted)
    w.failed = JSON_WRITE_FULL
    return
  }
  // `copyText` stops at the end of `buf`, which leaves out the colon when the
  // name alone fits.
  w.end = copyText(buf, at, quoted)
  if (room < n) {
    w.failed = JSON_WRITE_FULL
    return
  }
  if (!indented || jsonWriterPutByte(w, JSON_SPACE)) {
    w.afterKey = true
  }
}

/**
 * As much of a quoted key as `buf` has room for from `at`, with no part of an
 * escape that does not fit whole. The cursor stays before these bytes; they
 * are what `putEscaped` leaves there when it runs out of room.
 */
const fillQuotedKey = (buf: u8[], at: i32, quoted: string): void => {
  const n: i32 = toI32(quoted.length)
  const cap: i32 = toI32(buf.length)
  let j: i32 = at
  // How many bytes of the escape `i` is in are left, this one included.
  let rest: i32 = 0
  for (let i: i32 = 0; i < n && j >= 0 && j < cap; i += 1) {
    const code: i32 = toI32(quoted.charCodeAt(i))
    if (rest > 0) {
      rest -= 1
    } else if (code === JSON_BACKSLASH) {
      const width: i32 = i < n - 1 && toI32(quoted.charCodeAt(i + 1)) === JSON_LETTER_U ? 6 : 2
      if (width > cap - j) {
        return
      }
      rest = width - 1
    }
    buf[j] = toU8(code)
    j += 1
  }
}

/**
 * The bytes of `text`, which needs no escaping, at the cursor; all of them or,
 * with `JSON_WRITE_FULL`, none.
 */
const jsonWriterPutText = (w: JsonWriter, text: string): boolean => {
  const buf: u8[] = w.buf
  const n: i32 = toI32(text.length)
  const at: i32 = w.end
  if (at < 0 || at > toI32(buf.length) - n) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  w.end = copyText(buf, at, text)
  return true
}

/**
 * Copies `text` to `buf` from `at`, a word at a time while four bytes are left,
 * and answers the index one past it. The caller has tested the room; a copy
 * that would run past `buf` stops there.
 */
const copyText = (buf: u8[], at: i32, text: string): i32 => {
  const n: i32 = toI32(text.length)
  const cap: i32 = toI32(buf.length)
  let j: i32 = at
  let k: i32 = 0
  while (k < n - 3 && j < cap - 3 && trySetU32LE(buf, j, wordAt(text, k))) {
    j += 4
    k += 4
  }
  while (k < n && j < cap) {
    buf[j] = toU8(text.charCodeAt(k))
    j += 1
    k += 1
  }
  return j
}

/**
 * Four bytes of `s` from `k` as one word, or 0, which `wordEscapes`
 * finds, when they are not all inside `s`. Each goes through `toU8`, because
 * under Node a `charCodeAt` may be wider than a byte, and the byte loops clamp
 * one that is. LLVM reads the four with one load.
 */
const wordAt = (s: string, k: i32): u32 => {
  if (k < 0 || k >= toI32(s.length) - 3) {
    return 0
  }
  const b0: u32 = toU32(toU8(s.charCodeAt(k)))
  const b1: u32 = toU32(toU8(s.charCodeAt(k + 1)))
  const b2: u32 = toU32(toU8(s.charCodeAt(k + 2)))
  const b3: u32 = toU32(toU8(s.charCodeAt(k + 3)))
  return b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)
}

/** `wordAt` of eight bytes: 0, which `longEscapes` finds, when they are not all inside `s`. */
const longAt = (s: string, k: i32): u64 => {
  if (k < 0 || k >= toI32(s.length) - 7) {
    return toU64(0)
  }
  const b0: u64 = toU64(toU8(s.charCodeAt(k)))
  const b1: u64 = toU64(toU8(s.charCodeAt(k + 1)))
  const b2: u64 = toU64(toU8(s.charCodeAt(k + 2)))
  const b3: u64 = toU64(toU8(s.charCodeAt(k + 3)))
  const b4: u64 = toU64(toU8(s.charCodeAt(k + 4)))
  const b5: u64 = toU64(toU8(s.charCodeAt(k + 5)))
  const b6: u64 = toU64(toU8(s.charCodeAt(k + 6)))
  const b7: u64 = toU64(toU8(s.charCodeAt(k + 7)))
  return (
    b0 |
    (b1 << toU64(8)) |
    (b2 << toU64(16)) |
    (b3 << toU64(24)) |
    (b4 << toU64(32)) |
    (b5 << toU64(40)) |
    (b6 << toU64(48)) |
    (b7 << toU64(56))
  )
}

/** The byte of `s` at `k`, or 0, which `wordEscapes` finds, past either end. */
const byteAt = (s: string, k: i32): u32 => (k >= 0 && k < toI32(s.length) ? toU32(toU8(s.charCodeAt(k))) : 0)

/**
 * Nonzero when one of the four bytes of `x` needs an escape, so 0 is
 * `jsonIsPlainByte` of all four at once. Taking a byte's lower
 * bound from it sets its top bit when it was below the bound; one that had its
 * top bit set already is 0x80 or more, which is plain, so `~x` drops it.
 */
const wordEscapes = (x: u32): u32 => {
  const quote: u32 = x ^ 0x22222222
  const backslash: u32 = x ^ 0x5c5c5c5c
  return ((x - 0x20202020) | (quote - 0x01010101) | (backslash - 0x01010101)) & ~x & 0x80808080
}

/** `x` in both halves of a `u64`. Under Node a literal of more than 53 bits would be rounded. */
const twice = (x: u32): u64 => toU64(x) | (toU64(x) << toU64(32))

/** `wordEscapes` of eight bytes, with each of its constants twice as wide. */
const longEscapes = (x: u64): u64 => {
  const ones: u64 = twice(0x01010101)
  const quote: u64 = x ^ twice(0x22222222)
  const backslash: u64 = x ^ twice(0x5c5c5c5c)
  return ((x - twice(0x20202020)) | (quote - ones) | (backslash - ones)) & ~x & twice(0x80808080)
}

/**
 * `s` quoted at the cursor in one step, for a string with nothing to escape:
 * `lead` before the opening quote and `tail` after the closing one, each left
 * out when it is 0, which is how a key takes its comma and its colon along.
 * One test finds the room for all of it, and the cursor is stored once.
 *
 * `false` leaves the cursor and `failed` alone, for a string that needs an
 * escape or a buffer within a few bytes of full: the caller then writes it a
 * byte at a time, over the same bytes this wrote, and says what went wrong.
 */
const putPlain = (w: JsonWriter, s: string, lead: i32, tail: i32): boolean => {
  const buf: u8[] = w.buf
  const cap: i32 = toI32(buf.length)
  const n: i32 = toI32(s.length)
  let at: i32 = w.end
  if (at < 0 || at >= cap - 3) {
    return false
  }
  // The room for the text beside four bytes more: the two quotes, `lead` and
  // `tail`.
  const room: i32 = cap - 4 - at
  if (n > room) {
    return false
  }
  // Never outside these bounds; the test is what proves `stop` below.
  const rest: i32 = room - n
  if (rest < 0) {
    return false
  }
  // One past the text, where the closing quote goes, counted back from the end
  // of `buf` because the compiler can prove that and not `at + n`.
  const stop: i32 = lead === 0 ? cap - 3 - rest : cap - 2 - rest
  if (lead !== 0) {
    buf[at] = toU8(lead)
    at += 1
  }
  if (at < 0 || at >= cap) {
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  at += 1
  if (n >= 4) {
    // The first four bytes and the last four, which overlap in a string of
    // less than eight, and the words between them in a longer one.
    const first: u32 = wordAt(s, 0)
    const last: u32 = wordAt(s, n - 4)
    if ((wordEscapes(first) | wordEscapes(last)) !== 0 || !trySetU32LE(buf, at, first)) {
      return false
    }
    let k: i32 = 4
    // Eight at a time, which leaves one word at most.
    while (k < n - 7) {
      const x: u64 = longAt(s, k)
      if (at >= cap - 8 || longEscapes(x) !== toU64(0) || !trySetU64LE(buf, at + 4, x)) {
        return false
      }
      at += 8
      k += 8
    }
    if (k < n - 4) {
      const x: u32 = wordAt(s, k)
      if (at >= cap - 4 || wordEscapes(x) !== 0 || !trySetU32LE(buf, at + 4, x)) {
        return false
      }
    }
    if (stop < 4 || !trySetU32LE(buf, stop - 4, last)) {
      return false
    }
  } else if (n > 0) {
    // The first, the middle and the last of one to three bytes are all of
    // them, tested as a word whose fourth byte is a space.
    const half: i32 = n >> 1
    const x: u32 = byteAt(s, 0) | (byteAt(s, half) << 8) | (byteAt(s, n - 1) << 16) | 0x20000000
    if (wordEscapes(x) !== 0 || at < 0 || at >= cap - 2) {
      return false
    }
    const mask: u32 = 255
    buf[at] = toU8(x & mask)
    if (n > 1) {
      buf[at + 1] = toU8((x >>> 8) & mask)
    }
    if (n > 2) {
      buf[at + 2] = toU8((x >>> 16) & mask)
    }
  }
  if (stop < 0 || stop >= cap - 1) {
    return false
  }
  buf[stop] = toU8(JSON_QUOTE)
  if (tail === 0) {
    w.end = stop + 1
    return true
  }
  buf[stop + 1] = toU8(tail)
  w.end = stop + 2
  return true
}

/**
 * `s` as a JSON string at the cursor: the quotes, the seven short escapes,
 * `\u00xx` for the other bytes below `0x20`, and every other byte as itself.
 * That is `jsonQuote`'s rule in `src/support/strings.ts`, and `JSON.stringify`'s on a
 * string that is ASCII. A byte at or above `0x80` is copied, so UTF-8 comes
 * out as the UTF-8 `JSON.stringify` makes once it is encoded, and a byte that
 * is not UTF-8 at all comes out raw (the module header says why).
 *
 * The cursor is a local and is stored back only when the whole string fits,
 * so a `JSON_WRITE_FULL` moves nothing.
 */
const jsonWriterPutString = (w: JsonWriter, s: string): boolean => putPlain(w, s, 0, 0) || putEscaped(w, s)

/**
 * `jsonWriterPutString` for a string `putPlain` has turned down: a step for
 * each byte that needs an escape, and `JSON_WRITE_FULL` when it does not fit.
 */
const putEscaped = (w: JsonWriter, s: string): boolean => {
  const buf: u8[] = w.buf
  const cap: i32 = toI32(buf.length)
  const n: i32 = toI32(s.length)
  let at: i32 = w.end
  if (at < 0 || at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  at += 1
  let i: i32 = 0
  let next: i32 = 0
  while (i < n) {
    // Four plain bytes at once, so the text around an escape costs a word a
    // step. A word that holds an escape is written a byte at a time, and the
    // next one is not looked at until all four are, so a string of escapes
    // does not pay for a word at each of them.
    if (i >= next && i < n - 3 && at < cap - 3) {
      const x: u32 = wordAt(s, i)
      if (wordEscapes(x) === 0 && trySetU32LE(buf, at, x)) {
        at += 4
        i += 4
        continue
      }
      next = i + 4
    }
    const code: i32 = toI32(s.charCodeAt(i))
    i += 1
    // A plain byte is almost every byte, and costs one test of the room.
    // Each branch moves the cursor by a constant, which is what lets the
    // bounds proof keep `at >= 0` from one byte to the next.
    if (jsonIsPlainByte(code)) {
      if (at >= cap) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      buf[at] = toU8(code)
      at += 1
      continue
    }
    const letter: i32 = jsonShortEscape(code)
    if (letter !== 0) {
      if (at < 0 || at >= cap - 1) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      buf[at] = toU8(JSON_BACKSLASH)
      buf[at + 1] = toU8(letter)
      at += 2
      continue
    }
    if (at < 0 || at >= cap - 5) {
      w.failed = JSON_WRITE_FULL
      return false
    }
    buf[at] = toU8(JSON_BACKSLASH)
    buf[at + 1] = toU8(JSON_LETTER_U)
    buf[at + 2] = toU8(JSON_DIGIT_ZERO)
    buf[at + 3] = toU8(JSON_DIGIT_ZERO)
    buf[at + 4] = toU8(jsonHexByte(code >> 4))
    buf[at + 5] = toU8(jsonHexByte(code & 15))
    at += 6
  }
  if (at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  w.end = at + 1
  return true
}

/**
 * The shortest window `jsonWriterPutBytes` hands to `skipJsonPlain` and
 * `copyBytes`; a shorter one keeps the byte loop, where the two calls cost
 * more than the bytes they would save (docs/wp38-simd.md, "JsonWriter's byte
 * writers").
 */
const JSON_PLAIN_RUN_MIN: i32 = 16

/**
 * `jsonWriterPutString` over `bytes[off .. off + len)`, a window the caller
 * has checked: the same quotes and escapes, from the same three helpers, so
 * the two write the same bytes for the same text. The loop is its own because
 * one reads a `u8[]` and the other a `string`. A window of `JSON_PLAIN_RUN_MIN` bytes or more goes to
 * `jsonWriterPutRuns` instead.
 */
const jsonWriterPutBytes = (w: JsonWriter, bytes: u8[], off: i32, len: i32): boolean => {
  if (len >= JSON_PLAIN_RUN_MIN) {
    return jsonWriterPutRuns(w, bytes, off, len)
  }
  const buf: u8[] = w.buf
  const cap: i32 = toI32(buf.length)
  let at: i32 = w.end
  if (at < 0 || at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  at += 1
  // The caller checked the window lies inside `bytes`; were it not, `stop` is
  // -1 and nothing is read.
  const stop: i32 = jsonSpanEnd(toI32(bytes.length), off, len)
  for (let i: i32 = off; i >= 0 && i < stop && i < toI32(bytes.length); i += 1) {
    const code: i32 = toI32(bytes[i])
    if (jsonIsPlainByte(code)) {
      if (at >= cap) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      buf[at] = toU8(code)
      at += 1
      continue
    }
    const letter: i32 = jsonShortEscape(code)
    if (letter !== 0) {
      if (at < 0 || at >= cap - 1) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      buf[at] = toU8(JSON_BACKSLASH)
      buf[at + 1] = toU8(letter)
      at += 2
      continue
    }
    if (at < 0 || at >= cap - 5) {
      w.failed = JSON_WRITE_FULL
      return false
    }
    buf[at] = toU8(JSON_BACKSLASH)
    buf[at + 1] = toU8(JSON_LETTER_U)
    buf[at + 2] = toU8(JSON_DIGIT_ZERO)
    buf[at + 3] = toU8(JSON_DIGIT_ZERO)
    buf[at + 4] = toU8(jsonHexByte(code >> 4))
    buf[at + 5] = toU8(jsonHexByte(code & 15))
    at += 6
  }
  if (at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  w.end = at + 1
  return true
}

/**
 * `jsonWriterPutBytes` a run at a time: `skipJsonPlain` finds where the bytes
 * that need no escape end, `copyBytes` moves them in one copy, and only the
 * byte the walk stopped at is escaped. The same bytes as the byte loop, the
 * same all-or-nothing on a full buffer. Variable-time, as the loop is: this
 * writes text, never key material.
 */
const jsonWriterPutRuns = (w: JsonWriter, bytes: u8[], off: i32, len: i32): boolean => {
  const buf: u8[] = w.buf
  const cap: i32 = toI32(buf.length)
  let at: i32 = w.end
  if (at < 0 || at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  at += 1
  // The caller checked the window lies inside `bytes`; were it not, `stop` is
  // -1 and nothing is read.
  const stop: i32 = jsonSpanEnd(toI32(bytes.length), off, len)
  let i: i32 = off
  while (i >= 0 && i < stop && i < toI32(bytes.length)) {
    const run: i32 = skipJsonPlain(bytes, i, stop)
    // `skipJsonPlain` answers an index in `[i, stop]`, so the count is the
    // run's length; the test is the bound the difference is proved by.
    const count: i32 = run > i ? run - i : 0
    if (count > 0) {
      const end: i32 = jsonSpanEnd(cap, at, count)
      if (end < 0) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      if (!tryCopyBytes(buf, at, bytes, i, count)) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      at = end
      i = run
    }
    if (i < 0 || i >= stop || i >= toI32(bytes.length)) {
      break
    }
    const code: i32 = toI32(bytes[i])
    i += 1
    const letter: i32 = jsonShortEscape(code)
    if (letter !== 0) {
      if (at < 0 || at >= cap - 1) {
        w.failed = JSON_WRITE_FULL
        return false
      }
      buf[at] = toU8(JSON_BACKSLASH)
      buf[at + 1] = toU8(letter)
      at += 2
      continue
    }
    if (at < 0 || at >= cap - 5) {
      w.failed = JSON_WRITE_FULL
      return false
    }
    buf[at] = toU8(JSON_BACKSLASH)
    buf[at + 1] = toU8(JSON_LETTER_U)
    buf[at + 2] = toU8(JSON_DIGIT_ZERO)
    buf[at + 3] = toU8(JSON_DIGIT_ZERO)
    buf[at + 4] = toU8(jsonHexByte(code >> 4))
    buf[at + 5] = toU8(jsonHexByte(code & 15))
    at += 6
  }
  // `at < 0` never holds — the cursor only moves forward from `w.end` — and
  // is tested because a cursor moved by a run's length is one the bounds
  // proof stops following.
  if (at < 0 || at >= cap) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  buf[at] = toU8(JSON_QUOTE)
  w.end = at + 1
  return true
}

/** One past the largest value `putI32` writes without a call: three digits. */
const JSON_SMALL_LIMIT: i32 = 1000

/**
 * `putDecimalI32`, with the values of one to three digits stored here. Most
 * integers in a JSON body are that short, and for them the digit count, the
 * room and the pair table cost more than the digits do. Near the end of the
 * buffer it leaves the answer, and the exact room test, to `putDecimalI32`.
 */
const putI32 = (buf: u8[], at: i32, v: i32): i32 => {
  if (v < 0 || v >= JSON_SMALL_LIMIT || at < 0 || at >= toI32(buf.length) - 2) {
    return putDecimalI32(buf, at, v)
  }
  // `u32` throughout, so the digits divide without a sign to correct for.
  const m: u32 = toU32(v)
  const ten: u32 = 10
  const hundred: u32 = 100
  const zero: u32 = toU32(JSON_DIGIT_ZERO)
  if (m < ten) {
    buf[at] = toU8(zero + m)
    return at + 1
  }
  const tens: u32 = m / ten
  if (tens < ten) {
    buf[at] = toU8(zero + tens)
    buf[at + 1] = toU8(zero + (m % ten))
    return at + 2
  }
  buf[at] = toU8(zero + m / hundred)
  buf[at + 1] = toU8(zero + (tens % ten))
  buf[at + 2] = toU8(zero + (m % ten))
  return at + 3
}

/**
 * Moves the cursor to `end`, the answer of `putDecimalI32` or `putDecimalI64`
 * at the cursor, or, for their -1, nothing written, fails with
 * `JSON_WRITE_FULL`.
 */
const jsonWriterDigitsEnd = (w: JsonWriter, end: i32): boolean => {
  if (end < 0) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  w.end = end
  return true
}

/**
 * The digits `${v}` spells for a finite `v`, in `buf` from `at`: the new end,
 * or -1, with nothing written, when `at` is negative or they do not fit —
 * `jsonWriterPutText`'s rule. Natively the compiler replaces the one call to
 * it with the runtime's `nish_json_put_f64` (`src/features/simd/kernels.ts`), which formats
 * into the stack and copies, so no string is built at all; that is why the
 * walk takes the array and the cursor rather than the writer.
 *
 * As written, which is what Node and `--emit-ts` run, the digits are a string
 * the runtime builds, and nothing holds it once its bytes are copied, so the
 * function's automatic arena scope (LANGUAGE.md, "Memory model", item 2)
 * gives it back before the call returns: a loop of `f64` writes keeps
 * `Arena.used()` flat like every other write either way, and
 * `tests/link/std_json_writer` measures it. The scope is the compiler's rather
 * than a `using a = arena()` block because this module also runs under Node,
 * which `tests/run.js` holds to `JSON.stringify`, and Node 22 does not parse
 * `using`.
 */
const jsonPutF64Walk = (buf: u8[], at: i32, v: f64): i32 => {
  const text: string = `${v}`
  const n: i32 = toI32(text.length)
  if (at < 0 || at > toI32(buf.length) - n) {
    return -1
  }
  // The test above leaves room for all `n` bytes, so `j` ends at `at + n`.
  let j: i32 = at
  for (let k: i32 = 0; k < n && j < toI32(buf.length); k += 1) {
    buf[j] = toU8(text.charCodeAt(k))
    j += 1
  }
  return j
}

/**
 * `src[from .. to)` as a JSON string, quotes included, in `dst` from `at`:
 * the new end, or -1 when `at` is negative or the text does not fit before
 * `dst.length`, when the bytes from `at` may have been written. The caller
 * has checked `0 <= from <= to <= src.length`. Natively the compiler
 * replaces the one call to it with the runtime's `nish_json_put_string`
 * (`src/features/simd/kernels.ts`), which copies sixteen bytes a block; as written, which
 * is what Node and `--emit-ts` run, it is `jsonWriterPutBytes`'s loop.
 */
const jsonPutStringWalk = (dst: u8[], at: i32, src: readonly u8[], from: i32, to: i32): i32 => {
  const cap: i32 = toI32(dst.length)
  let o: i32 = at
  if (o < 0 || o >= cap) {
    return -1
  }
  dst[o] = toU8(JSON_QUOTE)
  o += 1
  for (let i: i32 = from; i >= 0 && i < to && i < toI32(src.length); i += 1) {
    const code: i32 = toI32(src[i])
    if (jsonIsPlainByte(code)) {
      if (o < 0 || o >= cap) {
        return -1
      }
      dst[o] = toU8(code)
      o += 1
      continue
    }
    const letter: i32 = jsonShortEscape(code)
    if (letter !== 0) {
      if (o < 0 || o >= cap - 1) {
        return -1
      }
      dst[o] = toU8(JSON_BACKSLASH)
      dst[o + 1] = toU8(letter)
      o += 2
      continue
    }
    if (o < 0 || o >= cap - 5) {
      return -1
    }
    dst[o] = toU8(JSON_BACKSLASH)
    dst[o + 1] = toU8(JSON_LETTER_U)
    dst[o + 2] = toU8(JSON_DIGIT_ZERO)
    dst[o + 3] = toU8(JSON_DIGIT_ZERO)
    dst[o + 4] = toU8(jsonHexByte(code >> 4))
    dst[o + 5] = toU8(jsonHexByte(code & 15))
    o += 6
  }
  if (o < 0 || o >= cap) {
    return -1
  }
  dst[o] = toU8(JSON_QUOTE)
  return o + 1
}

/**
 * `src[from .. from + len)`, UTF-8 or any bytes, as a JSON string with its
 * quotes, written into `dst` from `at`, as `JsonWriter.stringBytes` writes a
 * string value: `"`, `\` and the bytes below a space are escaped, the five
 * with a short form as `\n`, `\t`, `\r`, `\b` and `\f` and the rest as
 * `\u00XX`, and every other byte is copied as it is. It writes no comma or
 * key, so a program that builds its JSON from pre-encoded pieces writes its
 * strings with it. Natively the copy is the runtime's
 * `nish_json_put_string`, sixteen bytes a block, and allocates nothing.
 *
 * @param dst - the buffer written into; it is never grown.
 * @param at - where the opening quote goes.
 * @param src - the bytes of the string.
 * @param from - the offset in `src` of its first byte.
 * @param len - how many bytes it is.
 * @returns The index after the closing quote, or -1 when a window lies
 *   outside its array or the string does not fit in `dst`: then the bytes
 *   of `dst` from `at` may have been written, and the caller grows `dst` and
 *   writes again from `at`.
 */
export const jsonPutString = (dst: u8[], at: i32, src: readonly u8[], from: i32, len: i32): i32 => {
  const to: i32 = jsonSpanEnd(toI32(src.length), from, len)
  return to < 0 ? -1 : jsonPutStringWalk(dst, at, src, from, to)
}

/** The digits `${v}` spells for a finite `v`, at the cursor; all of them or, with `JSON_WRITE_FULL`, none. */
const jsonWriterPutF64 = (w: JsonWriter, v: f64): boolean => {
  const stop: i32 = jsonPutF64Walk(w.buf, w.end, v)
  if (stop < 0) {
    w.failed = JSON_WRITE_FULL
    return false
  }
  w.end = stop
  return true
}

/**
 * `s` as `JSON.stringify(s)` writes it — quoted, with the escapes
 * `JsonWriter.string` writes — as a string. A string with nothing to escape
 * is only quoted; otherwise the runs between escapes are copied out whole and
 * joined with the escapes.
 *
 * @param s - the text to quote.
 * @returns the quoted, escaped text.
 */
export const jsonStringifyString = (s: string): string => {
  const n: i32 = toI32(s.length)
  const parts: string[] = ['"']
  // The first byte of the plain run not yet copied into `parts`.
  let run: i32 = 0
  for (let i: i32 = 0; i < n; i += 1) {
    const code: i32 = toI32(s.charCodeAt(i))
    if (jsonIsPlainByte(code)) {
      continue
    }
    // `run === i` is an escape straight after another, and the empty run adds
    // nothing. `run >= 0` always holds and is spelled out because `run` is
    // reassigned in the loop, where the bounds proof stops following it.
    if (run >= 0 && run < i) {
      parts.push(s.substring(run, i))
    }
    const letter: i32 = jsonShortEscape(code)
    if (letter !== 0) {
      parts.push(`\\${String.fromCharCode(letter)}`)
    } else {
      const high: string = String.fromCharCode(jsonHexByte(code >> 4))
      const low: string = String.fromCharCode(jsonHexByte(code & 15))
      parts.push(`\\u00${high}${low}`)
    }
    run = i + 1
  }
  if (run === 0) {
    return `"${s}"`
  }
  if (run >= 0 && run < n) {
    parts.push(s.substring(run, n))
  }
  parts.push('"')
  return parts.join("")
}
