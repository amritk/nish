/**
 * `nish/molecules/json-escape`: the escapes of a JSON string, and bytes written
 * as one. The standard library's modules share it; it is not an API of the
 * package, and `docs/reference/` has no page for it.
 *
 * JSON escapes `"`, `\` and the bytes below a space: the five of those with a
 * short form as `\n`, `\t`, `\r`, `\b` and `\f`, the rest as `\u00xx` in
 * lower-case hex. That is `JSON.stringify`'s rule on ASCII, and
 * `jsonQuote`'s in `src/support/strings.ts`. Every other byte goes in as
 * itself, one at or above `0x80` too.
 *
 * **Not for secrets.** How long a call takes depends on the bytes it reads.
 *
 * A module here imports builtins, `../atoms/` and `../bytes`, and no other
 * molecule (`.claude/linting.md` → "The library's tiers").
 *
 * @internal
 */

import { skipJsonPlain, tryCopyBytes } from "../bytes"

const JSON_BACKSPACE: i32 = 8
const JSON_TAB: i32 = 9
const JSON_NEWLINE: i32 = 10
const JSON_FORM_FEED: i32 = 12
const JSON_CARRIAGE_RETURN: i32 = 13
const JSON_SPACE: i32 = 32
const JSON_QUOTE: i32 = 34
const JSON_DIGIT_ZERO: i32 = 48
const JSON_BACKSLASH: i32 = 92
const JSON_LOWER_A: i32 = 97
const JSON_SLASH_B: i32 = 98
const JSON_SLASH_F: i32 = 102
const JSON_SLASH_N: i32 = 110
const JSON_SLASH_R: i32 = 114
const JSON_SLASH_T: i32 = 116
const JSON_LETTER_U: i32 = 117
const JSON_DECIMAL_BASE: i32 = 10

/**
 * The shortest window `putJsonBytes` hands to `skipJsonPlain` and
 * `tryCopyBytes`; a shorter one keeps the byte loop. Runs were slower at 8
 * bytes, within 5% at 13 and 1.8x faster at 16 with few escapes. Turning back
 * to single bytes where escapes are close together was slower than runs at 16,
 * 64 and 1024 bytes (docs/wp68-shared-libraries.md, section 16).
 */
const JSON_PLAIN_RUN_MIN: i32 = 16

/**
 * The letter of the short escape for `code`, or `0` when it has none.
 * `std/json.ts` keeps a copy of this, of `lowerHexDigit` and of `isPlainByte` for
 * `JsonWriter.string`, which an import slows down
 * (docs/wp68-shared-libraries.md, section 16).
 */
const shortEscape = (code: i32): i32 => {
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
 * `\u00xx`. Every caller's `code >> 4` or `code & 15` is four bits already;
 * taking them here is what lets the compiler prove the sum.
 */
const lowerHexDigit = (nibble: i32): i32 => {
  const digit = nibble & 15
  return digit < JSON_DECIMAL_BASE ? JSON_DIGIT_ZERO + digit : JSON_LOWER_A + digit - JSON_DECIMAL_BASE
}

/** Whether byte `code` of a string goes inside the quotes as itself: not `"`, `\` or a byte below a space. */
const isPlainByte = (code: i32): boolean =>
  code >= JSON_SPACE && code !== JSON_QUOTE && code !== JSON_BACKSLASH

/**
 * The escape of `"`, `\` or a byte below a space, written whole or not at all.
 * @internal
 * @param buf the buffer written into
 * @param at where the backslash goes
 * @param code the byte to escape
 * @returns the index after the escape, or -1 when it does not fit
 */
export const putJsonEscape = (buf: u8[], at: i32, code: i32): i32 => {
  const cap: i32 = toI32(buf.length)
  const letter: i32 = shortEscape(code)
  if (letter !== 0) {
    if (at < 0 || at >= cap - 1) {
      return -1
    }
    buf[at] = toU8(JSON_BACKSLASH)
    buf[at + 1] = toU8(letter)
    return at + 2
  }
  if (at < 0 || at >= cap - 5) {
    return -1
  }
  buf[at] = toU8(JSON_BACKSLASH)
  buf[at + 1] = toU8(JSON_LETTER_U)
  buf[at + 2] = toU8(JSON_DIGIT_ZERO)
  buf[at + 3] = toU8(JSON_DIGIT_ZERO)
  buf[at + 4] = toU8(lowerHexDigit(code >> 4))
  buf[at + 5] = toU8(lowerHexDigit(code & 15))
  return at + 6
}

/**
 * `bytes[off .. off + len)` as a JSON string with its quotes. A window of
 * `JSON_PLAIN_RUN_MIN` bytes or more is copied a run at a time and a shorter
 * one a byte at a time; both write the same bytes.
 * @internal
 * @param buf the buffer written into; it is never grown
 * @param at where the opening quote goes
 * @param bytes the bytes of the string
 * @param off the offset of its first byte
 * @param len how many bytes it is; the caller has checked that the window
 *   lies inside `bytes`, and one that does not is written as an empty string
 * @returns the index after the closing quote, or -1 when the string does not
 *   fit; then the bytes of `buf` from `at` may have been written
 */
export const putJsonBytes = (buf: u8[], at: i32, bytes: u8[], off: i32, len: i32): i32 => {
  if (len >= JSON_PLAIN_RUN_MIN) {
    return putJsonRuns(buf, at, bytes, off, len)
  }
  const cap: i32 = toI32(buf.length)
  if (at < 0 || at >= cap) {
    return -1
  }
  buf[at] = toU8(JSON_QUOTE)
  let o: i32 = at + 1
  const stop: i32 = spanEnd(toI32(bytes.length), off, len)
  for (let i: i32 = off; i >= 0 && i < stop && i < toI32(bytes.length); i += 1) {
    const code: i32 = toI32(bytes[i])
    if (isPlainByte(code)) {
      if (o >= cap) {
        return -1
      }
      buf[o] = toU8(code)
      o += 1
      continue
    }
    // `putJsonEscape`'s body, written out: a call here makes a window of 15
    // bytes 5 to 12% slower (docs/wp68-shared-libraries.md, section 16).
    const letter: i32 = shortEscape(code)
    if (letter !== 0) {
      if (o < 0 || o >= cap - 1) {
        return -1
      }
      buf[o] = toU8(JSON_BACKSLASH)
      buf[o + 1] = toU8(letter)
      o += 2
      continue
    }
    if (o < 0 || o >= cap - 5) {
      return -1
    }
    buf[o] = toU8(JSON_BACKSLASH)
    buf[o + 1] = toU8(JSON_LETTER_U)
    buf[o + 2] = toU8(JSON_DIGIT_ZERO)
    buf[o + 3] = toU8(JSON_DIGIT_ZERO)
    buf[o + 4] = toU8(lowerHexDigit(code >> 4))
    buf[o + 5] = toU8(lowerHexDigit(code & 15))
    o += 6
  }
  if (o < 0 || o >= cap) {
    return -1
  }
  buf[o] = toU8(JSON_QUOTE)
  return o + 1
}

/**
 * `putJsonBytes` a run at a time: `skipJsonPlain` finds where the bytes that
 * need no escape end, `tryCopyBytes` moves them in one copy, and only the byte
 * the walk stopped at is escaped.
 */
const putJsonRuns = (buf: u8[], at: i32, bytes: u8[], off: i32, len: i32): i32 => {
  const cap: i32 = toI32(buf.length)
  if (at < 0 || at >= cap) {
    return -1
  }
  buf[at] = toU8(JSON_QUOTE)
  let o: i32 = at + 1
  const stop: i32 = spanEnd(toI32(bytes.length), off, len)
  let i: i32 = off
  while (i >= 0 && i < stop && i < toI32(bytes.length)) {
    const run: i32 = skipJsonPlain(bytes, i, stop)
    // `skipJsonPlain` answers an index in `[i, stop]`, so the count is the
    // run's length; the test is the bound the difference is proved by.
    const count: i32 = run > i ? run - i : 0
    if (count > 0) {
      const end: i32 = spanEnd(cap, o, count)
      if (end < 0 || !tryCopyBytes(buf, o, bytes, i, count)) {
        return -1
      }
      o = end
      i = run
    }
    if (i < 0 || i >= stop || i >= toI32(bytes.length)) {
      break
    }
    o = putJsonEscape(buf, o, toI32(bytes[i]))
    if (o < 0) {
      return -1
    }
    i += 1
  }
  if (o < 0 || o >= cap) {
    return -1
  }
  buf[o] = toU8(JSON_QUOTE)
  return o + 1
}

/**
 * `at + count` when that is no more than `length`, and -1 when it is more or
 * any of the three is negative. Each step is a difference the compiler proves,
 * so no sum can overflow. A copy of `jsonSpanEnd` in `std/json.ts`
 * (docs/wp68-shared-libraries.md, section 16).
 */
const spanEnd = (length: i32, at: i32, count: i32): i32 => {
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
