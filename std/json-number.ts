/**
 * `nish/json-number` — JSON number text compared and divided exactly, the
 * arithmetic JSON Schema's `minimum`, `maximum`, `exclusiveMinimum`,
 * `exclusiveMaximum`, `multipleOf`, `const` and `enum` ask for.
 *
 *     import { jsonNumberCompare, jsonNumberMultipleOf } from "nish/json-number"
 *
 *     jsonNumberCompare("1.0", "1e0")                  // 0: the same value
 *     jsonNumberCompare("0.1", "0.10000000000000001")  // -1, which f64 calls equal
 *     jsonNumberMultipleOf("0.3", "0.1")               // 1, which f64 calls 0
 *     jsonNumberMultipleOf("1e1000000000", "2")        // JSON_NUMBER_ERR_GAP
 *
 * **Never through `f64`.** A number is read from its text as a sign, its
 * significant digits (leading and trailing zeros dropped) and the decimal
 * exponent of its last digit, and every answer is computed on those, so
 * `9007199254740993` is not `9007199254740992`, `0.1 * 3` is not involved in
 * whether `0.3` is a multiple of `0.1`, and `1e400` is a number like any
 * other rather than an infinity. The text is a JSON number, RFC 8259's
 * grammar exactly (what `JsonDocument.numberText` answers); anything else is
 * `JSON_NUMBER_ERR_SYNTAX`.
 *
 * **What a call costs.** `jsonNumberCompare` reads each text once and allocates
 * two records of a few fields, nothing in proportion to the text: time is
 * linear in the texts' lengths. `jsonNumberCanonical` allocates the string it
 * answers, at most the text's length plus an exponent.
 *
 *  `jsonNumberMultipleOf` divides the value's digits, followed by as many zeros
 *  as its exponent is above the divisor's (the gap), by the divisor's digits:
 *  one step per digit of that dividend when the divisor has at most 18
 *  significant digits, and one per digit of the dividend per digit of the
 *  divisor otherwise, which then also allocates the remainder, one byte per
 *  divisor digit. A step of that long division is a shift, up to ten comparisons
 *  and up to nine subtractions of a byte each, so about twenty byte operations.
 *  `jsonNumberDivide` asks the same of numbers already read, which may stand
 *  inside a byte array (`JsonNumberBytes`) and are not copied out of it, and
 *  `jsonNumberDivideSteps` says how many steps that would take, for a caller
 *  that bounds many divisions together.
 *
 * **The bounds are stated.** An exponent is at most `JSON_NUMBER_MAX_EXPONENT`
 * in size, which keeps every exponent sum far inside `i64`, and past
 * it a text is `JSON_NUMBER_ERR_EXPONENT`, unless every digit is zero:
 * `0e9999999999999999` is zero. A division that would take more
 * than `JSON_NUMBER_MAX_STEPS` steps is `JSON_NUMBER_ERR_GAP` before it
 * starts: `1e1000000000` is 12 bytes, and whether it is a multiple of `3`
 * would otherwise be a billion steps, the cheap input and expensive answer an
 * attacker sends to a validator. A JSON Schema validator reports a refused
 * comparison as the instance failing, and says why.
 *
 * **YAML's three other numbers.** A document `nish/yaml-json` loads with its
 * `nonFinite` option holds `.inf`, `-.inf` and `.nan` as numbers, and
 * `jsonNumberCompare` alone reads those texts: `.inf` is above every other
 * number, `-.inf` below, each equals itself, and `.nan` is
 * `JSON_NUMBER_ERR_NAN` against anything, itself included. They are not JSON
 * numbers, so every other function here refuses them as it refuses any text.
 *
 * Every answer is an `i32`, so a program reads them the same under
 * `--number-mode f64`; a refusal is a `JSON_NUMBER_ERR_*` code, each below
 * `-1`, so that it is never one of `jsonNumberCompare`'s answers.
 */

/** The text is not a JSON number. */
export const JSON_NUMBER_ERR_SYNTAX: i32 = -10
/** The text's exponent is larger in size than `JSON_NUMBER_MAX_EXPONENT`. */
export const JSON_NUMBER_ERR_EXPONENT: i32 = -11
/** `jsonNumberMultipleOf` was asked about a divisor of zero. */
export const JSON_NUMBER_ERR_DIVISOR: i32 = -12
/** `jsonNumberMultipleOf` would take more than `JSON_NUMBER_MAX_STEPS` steps. */
export const JSON_NUMBER_ERR_GAP: i32 = -13
/** `jsonNumberCompare` was asked about `.nan`, which is not below, equal to or above any number. */
export const JSON_NUMBER_ERR_NAN: i32 = -14

/** The largest exponent, in size, a text may write: 10^15, so a sum of two stays far inside `i64`. */
export const JSON_NUMBER_MAX_EXPONENT: i64 = 1000000000000000
/** The most digit steps one `jsonNumberMultipleOf` may take, 2^20 (the module header says what a step costs). */
export const JSON_NUMBER_MAX_STEPS: i64 = 1048576

/** The most divisor digits the `u64` remainder holds: 10^18 times ten, plus nine, is below 2^64. */
const JSON_NUMBER_SMALL_DIVISOR: i32 = 18

const JSON_NUMBER_PLUS: i32 = 43
const JSON_NUMBER_MINUS: i32 = 45
const JSON_NUMBER_DOT: i32 = 46
const JSON_NUMBER_DIGIT_0: i32 = 48
const JSON_NUMBER_DIGIT_9: i32 = 57
const JSON_NUMBER_UPPER_E: i32 = 69
const JSON_NUMBER_LOWER_E: i32 = 101

/** A digit's value, with room for the low four bits of any byte. */
type JsonNumberDigit = integer<0, 15>

/** What one digit's subtraction takes from the next one up. */
type JsonNumberBorrow = integer<0, 1>

const jsonNumberIsDigit = (c: i32): boolean => c >= JSON_NUMBER_DIGIT_0 && c <= JSON_NUMBER_DIGIT_9

/** Where a number text is read from. */
interface JsonNumberSource {
  /** The text's length. */
  size(): i32
  /** The byte at `i` of the text, or `-1` outside it. */
  byte(i: i32): i32
}

/** A number text that is a string. */
export class JsonNumberString implements JsonNumberSource {
  private readonly text: string

  /**
   * Reads a string.
   *
   * @param text The number text.
   */
  constructor(text: string) {
    this.text = text
  }

  /**
   * The text's length.
   *
   * @returns The bytes in the text.
   */
  size(): i32 {
    return toI32(this.text.length)
  }

  /**
   * One unit of the text.
   *
   * @param i Its place in the text.
   * @returns The unit at `i`, or `-1` outside the text.
   */
  byte(i: i32): i32 {
    const s: string = this.text
    return i < 0 || i >= toI32(s.length) ? -1 : toI32(s.charCodeAt(i))
  }
}

/**
 * A number text that is the bytes `bytes[from, to)`, none of them copied. A
 * range that is not one inside `bytes` is an empty text, which is no number.
 */
export class JsonNumberBytes implements JsonNumberSource {
  private readonly bytes: u8[]
  private readonly from: i32
  private readonly count: i32

  /**
   * Reads the bytes `bytes[from, to)`.
   *
   * @param bytes The array the text stands in.
   * @param from Where the text starts.
   * @param to Where it ends, one past its last byte.
   */
  constructor(bytes: u8[], from: i32, to: i32) {
    this.bytes = bytes
    this.from = from
    this.count = from >= 0 && from <= to && to <= toI32(bytes.length) ? to - from : 0
  }

  /**
   * The text's length.
   *
   * @returns The bytes in the text.
   */
  size(): i32 {
    return this.count
  }

  /**
   * One byte of the text.
   *
   * @param i Its place in the text.
   * @returns The byte at `i`, or `-1` outside the text.
   */
  byte(i: i32): i32 {
    const bytes: u8[] = this.bytes
    // `i` is inside the text here, and the text inside the array, so the sum fits.
    const at: i32 = i >= 0 && i < this.count ? toI32(toI64(this.from) + toI64(i)) : -1
    return at >= 0 && at < toI32(bytes.length) ? toI32(bytes[at]) : -1
  }
}

/**
 * One number text read as a sign, significant digits and an exponent. The
 * digits are not copied: `digit(source, k)` reads the k-th of them from the
 * text, stepping over the point. The text is a string, or bytes of an array, so
 * that a caller holding a larger text need not copy each number out of it; `S`
 * says which, so that no byte read has to ask. The source is passed again
 * rather than kept, so that both stay on the stack of the function that reads
 * the number and a decode that checks many values keeps none of them.
 */
export class JsonNumberParts<S extends JsonNumberSource> {
  /**
   * `0` when the text is a number, else a `JSON_NUMBER_ERR_*` code.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  code: i32
  /**
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  negative: boolean
  /**
   * Whether every digit is zero, `-0` and `0.0e5` included.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  zero: boolean
  /** Where the integer part's digits start, and how many there are. */
  private intStart: i32
  private intLen: i32
  /** Where the fraction's digits start, after the point. */
  private fracStart: i32
  /** The first significant digit's place among the integer and fraction digits run together. */
  private first: i32
  /**
   * How many significant digits there are, from the first non-zero one to the
   * last.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  count: i32
  /**
   * The decimal exponent of the first significant digit: `3` for `1234`, `-2`
   * for `0.05`.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  lead: i64
  /**
   * The decimal exponent of the last significant digit: `0` for `1234`, `2` for
   * `1200`, `-2` for `0.05`.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  last: i64
  /**
   * `last` plus 2^62, which no exponent's size reaches, so that two of them
   * subtract in `u64` without a sign to carry.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  lastBiased: u64

  /**
   * Reads one number text. A text that is not a number leaves its reason in
   * `code`.
   *
   * @param source The text, passed again to every `digit`.
   */
  constructor(source: S) {
    this.code = 0
    this.negative = false
    this.zero = true
    this.intStart = 0
    this.intLen = 0
    this.fracStart = 0
    this.first = 0
    this.count = 0
    this.lead = toI64(0)
    this.last = toI64(0)
    this.lastBiased = toU64(0)
    this.code = this.read(source)
  }

  /**
   * The k-th significant digit, `0 <= k < count`, as `0` to `9`: the low four
   * bits of an ASCII digit are its value.
   *
   * @internal Read by the `jsonNumber*` free functions of this module.
   */
  digit(source: S, k: i32): JsonNumberDigit {
    // Places run over digits `read` found in the text, so the sum fits.
    const value: i32 = this.placeByte(source, toI32(toI64(this.first) + toI64(k))) & 15
    return value
  }

  /** The byte of the digit at place `p` of the integer and fraction digits run together. */
  private placeByte(source: S, p: i32): i32 {
    const intLen: i32 = this.intLen
    // Both positions are inside the text `read` measured them in, so they fit.
    const at: i32 =
      p < intLen
        ? toI32(toI64(this.intStart) + toI64(p))
        : toI32(toI64(this.fracStart) + toI64(p) - toI64(intLen))
    // Every place `read` counted is a digit of the text, so a place outside
    // it is never asked for: the `0` only keeps every answer a digit's byte.
    const c: i32 = source.byte(at)
    return c < 0 ? JSON_NUMBER_DIGIT_0 : c
  }

  /** Reads the text against RFC 8259's number grammar; answers `0` or a code. */
  private read(text: S): i32 {
    const n: i32 = text.size()
    const negative: boolean = text.byte(0) === JSON_NUMBER_MINUS
    let i: i32 = 0
    if (negative) {
      i = 1
    }
    const intStart: i32 = i
    const lead: i32 = text.byte(i)
    if (i >= n || !jsonNumberIsDigit(lead)) {
      return JSON_NUMBER_ERR_SYNTAX
    }
    i += 1
    if (lead !== JSON_NUMBER_DIGIT_0) {
      while (i < n && jsonNumberIsDigit(text.byte(i))) {
        i += 1
      }
    }
    const intLen: i32 = i - intStart
    let fracStart: i32 = 0
    let fracLen: i32 = 0
    if (i < n && text.byte(i) === JSON_NUMBER_DOT) {
      i += 1
      fracStart = i
      while (i < n && jsonNumberIsDigit(text.byte(i))) {
        i += 1
      }
      fracLen = i - fracStart
      if (fracLen === 0) {
        return JSON_NUMBER_ERR_SYNTAX
      }
    }
    // The exponent's size and sign apart, so that no step can overflow: the
    // size stops growing past the bound.
    let size: u64 = toU64(0)
    let minus: boolean = false
    // An exponent past the bound is refused only once the digits are known
    // not all to be zero: `0e9999999999` is zero, as any other zero is.
    let big: boolean = false
    const e: i32 = text.byte(i)
    if (i < n && (e === JSON_NUMBER_LOWER_E || e === JSON_NUMBER_UPPER_E)) {
      i += 1
      const sign: i32 = text.byte(i)
      if (i < n && (sign === JSON_NUMBER_PLUS || sign === JSON_NUMBER_MINUS)) {
        minus = sign === JSON_NUMBER_MINUS
        i += 1
      }
      if (!jsonNumberIsDigit(text.byte(i))) {
        return JSON_NUMBER_ERR_SYNTAX
      }
      while (i < n) {
        const c: i32 = text.byte(i)
        if (c < JSON_NUMBER_DIGIT_0 || c > JSON_NUMBER_DIGIT_9) {
          break
        }
        // Adding stops past the bound, so a thousand-digit exponent neither
        // overflows nor is mistaken for a small one.
        if (!big) {
          size = size * toU64(10) + toU64(c - JSON_NUMBER_DIGIT_0)
          big = size > toU64(JSON_NUMBER_MAX_EXPONENT)
        }
        i += 1
      }
    }
    if (i !== n) {
      return JSON_NUMBER_ERR_SYNTAX
    }
    // Kept only now: a store to `this` during the scan would have every byte
    // read load the text's address and length again.
    this.negative = negative
    this.intStart = intStart
    this.intLen = intLen
    this.fracStart = fracStart
    // Both counts are of digits in the text, so the sum fits.
    const places: i32 = toI32(toI64(intLen) + toI64(fracLen))
    let first: i32 = 0
    while (first < places && this.placeByte(text, first) === JSON_NUMBER_DIGIT_0) {
      first += 1
    }
    if (first >= places || places <= 0) {
      return 0
    }
    if (big) {
      return JSON_NUMBER_ERR_EXPONENT
    }
    let last: i32 = places - 1
    // The digit at `first` is not a zero, so the walk stops there at the latest.
    while (last > 0 && this.placeByte(text, last) === JSON_NUMBER_DIGIT_0) {
      last -= 1
    }
    this.zero = false
    this.first = first
    // Both are places, so the count fits.
    this.count = toI32(toI64(last) - toI64(first) + toI64(1))
    // A digit's exponent is the exponent plus `intLen - 1 - place`. The parts
    // that add and the parts that take away are summed apart, each below
    // 2^51 since `big` was refused above, and the larger side decides the sign.
    const up: u64 = toU64(intLen) + (minus ? toU64(0) : size)
    const down: u64 = minus ? size + toU64(1) : toU64(1)
    this.lead = jsonNumberDifference(up, down + toU64(first))
    this.last = jsonNumberDifference(up, down + toU64(last))
    this.lastBiased = up + (toU64(1) << toU64(62)) - (down + toU64(last))
    return 0
  }
}

/**
 * `up - down` as an `i64`, both below 2^63: the smaller is taken from the
 * larger, so no subtraction wraps, and a negative answer is `~(down - up - 1)`.
 */
const jsonNumberDifference = (up: u64, down: u64): i64 => {
  if (up >= down) {
    return toI64(up - down)
  }
  const less: u64 = down - up - toU64(1)
  return ~toI64(less)
}

/** `-1`, `0` or `1` as `a`'s size is below, equal to or above `b`'s, signs aside. */
const jsonNumberCompareSize = (
  aText: JsonNumberString,
  a: JsonNumberParts<JsonNumberString>,
  bText: JsonNumberString,
  b: JsonNumberParts<JsonNumberString>
): i32 => {
  if (a.lead !== b.lead) {
    return a.lead < b.lead ? -1 : 1
  }
  const n: i32 = a.count > b.count ? a.count : b.count
  for (let k: i32 = 0; k < n; k++) {
    const x: i32 = k < a.count ? a.digit(aText, k) : 0
    const y: i32 = k < b.count ? b.digit(bText, k) : 0
    if (x !== y) {
      return x < y ? -1 : 1
    }
  }
  return 0
}

/** The sign of `p`: `0` for zero, else `-1` or `1`. */
const jsonNumberSign = (p: JsonNumberParts<JsonNumberString>): i32 => {
  if (p.zero) {
    return 0
  }
  return p.negative ? -1 : 1
}

/** `1` for `.inf`, `-1` for `-.inf`, else `0`. */
const jsonNumberInfinity = (text: string): i32 => {
  if (text === ".inf") {
    return 1
  }
  return text === "-.inf" ? -1 : 0
}

/**
 * `jsonNumberCompare` of a pair at least one of which `JsonNumberParts`
 * refused with `code`: the answer when one is `.inf`, `-.inf` or `.nan` and the
 * other is a number, else the refusal.
 */
const jsonNumberCompareRefused = (a: string, b: string, code: i32): i32 => {
  const x: i32 = jsonNumberInfinity(a)
  const y: i32 = jsonNumberInfinity(b)
  const special: boolean = x !== 0 || y !== 0 || a === ".nan" || b === ".nan"
  if (!special) {
    return code
  }
  // The other text is still held to being a number, though one past the exponent bound has a place here.
  if (jsonNumberIsText(a) && jsonNumberIsText(b)) {
    if (a === ".nan" || b === ".nan") {
      return JSON_NUMBER_ERR_NAN
    }
    if (x === y) {
      return 0
    }
    return x < y ? -1 : 1
  }
  return JSON_NUMBER_ERR_SYNTAX
}

/** Whether `text` is a JSON number, of any exponent, or `.inf`, `-.inf` or `.nan`. */
const jsonNumberIsText = (text: string): boolean => {
  if (text === ".nan" || jsonNumberInfinity(text) !== 0) {
    return true
  }
  const source = new JsonNumberString(text)
  return new JsonNumberParts<JsonNumberString>(source).code !== JSON_NUMBER_ERR_SYNTAX
}

/**
 * `-1`, `0` or `1` as the value of the JSON number text `a` is below, equal
 * to or above that of `b`, exactly: `1`, `1.0`, `1e0` and `10e-1` are equal,
 * and `-0` equals `0`. A text that is not a number, or whose exponent is past
 * `JSON_NUMBER_MAX_EXPONENT`, is that `JSON_NUMBER_ERR_*` code, `a`'s first.
 * `.inf` is above and `-.inf` below every other number, whatever its exponent,
 * and `.nan` is `JSON_NUMBER_ERR_NAN` (the module header says where they come from).
 * Linear in the two lengths; allocates two small records.
 *
 * @param a - the first JSON number text.
 * @param b - the second JSON number text.
 * @returns `-1`, `0` or `1` as `a` is below, equal to or above `b`, or a
 *   negative `JSON_NUMBER_ERR_*` code.
 */
export const jsonNumberCompare = (a: string, b: string): i32 => {
  const aText = new JsonNumberString(a)
  const x = new JsonNumberParts<JsonNumberString>(aText)
  if (x.code !== 0) {
    return jsonNumberCompareRefused(a, b, x.code)
  }
  const bText = new JsonNumberString(b)
  const y = new JsonNumberParts<JsonNumberString>(bText)
  if (y.code !== 0) {
    return jsonNumberCompareRefused(a, b, y.code)
  }
  const sx: i32 = jsonNumberSign(x)
  const sy: i32 = jsonNumberSign(y)
  if (sx !== sy) {
    return sx < sy ? -1 : 1
  }
  if (sx === 0) {
    return 0
  }
  return sx > 0 ? jsonNumberCompareSize(aText, x, bText, y) : jsonNumberCompareSize(bText, y, aText, x)
}

/**
 * The one text every spelling of a number's value has: `0` for zero (`-0`
 * too), else an optional `-`, the significant digits, `e` and the exponent of
 * the last digit, so `1.50`, `15e-1` and `0.015e2` are all `15e-1`, and `100`
 * is `1e2`. Two texts have the same canonical text exactly when
 * `jsonNumberCompare` calls them equal, which makes it a key for a set or a
 * hash. `""` for a text that is not a JSON number (`.inf`, `-.inf` and `.nan`
 * included) or whose exponent is past
 * `JSON_NUMBER_MAX_EXPONENT`. Allocates the answer.
 *
 * @param text - a JSON number text.
 * @returns the canonical text of its value, or `""` when `text` is refused.
 */
export const jsonNumberCanonical = (text: string): string => {
  const source = new JsonNumberString(text)
  const p = new JsonNumberParts<JsonNumberString>(source)
  if (p.code !== 0) {
    return ""
  }
  if (p.zero) {
    return "0"
  }
  const bytes: u8[] = []
  if (p.negative) {
    bytes.push(toU8(JSON_NUMBER_MINUS))
  }
  for (let k: i32 = 0; k < p.count; k++) {
    const digit: JsonNumberDigit = p.digit(source, k)
    bytes.push(toU8(digit + JSON_NUMBER_DIGIT_0))
  }
  const digits: string = String.fromBytes(bytes, 0, toI32(bytes.length))
  return `${digits}e${p.last}`
}

/**
 * The divisor's digit under `rem[k]`: the remainder is one digit wider than
 * the divisor, so its top digit has a zero under it.
 */
const digitUnder = (by: JsonNumberString, d: JsonNumberParts<JsonNumberString>, k: i32): JsonNumberDigit =>
  k > 0 ? d.digit(by, k - 1) : 0

/** Whether the remainder, most significant digit first, is at least the divisor. */
const jsonNumberAtLeast = (
  rem: u8[],
  by: JsonNumberString,
  d: JsonNumberParts<JsonNumberString>
): boolean => {
  for (let k: i32 = 0; k < toI32(rem.length); k++) {
    const x: i32 = toI32(rem[k])
    const y: i32 = digitUnder(by, d, k)
    if (x !== y) {
      return x > y
    }
  }
  return true
}

/** Takes the divisor away from a remainder that is at least it. */
const takeAway = (rem: u8[], by: JsonNumberString, d: JsonNumberParts<JsonNumberString>): void => {
  let borrow: JsonNumberBorrow = 0
  for (let k: i32 = toI32(rem.length) - 1; k >= 0; k--) {
    const under: JsonNumberDigit = digitUnder(by, d, k)
    if (k >= toI32(rem.length)) {
      return
    }
    const x: i32 = toI32(rem[k]) - under - borrow
    borrow = x < 0 ? 1 : 0
    rem[k] = toU8(x < 0 ? x + 10 : x)
  }
}

/**
 * One step of the long division: shifts `next` into the remainder and takes
 * the divisor away at most nine times.
 */
const longStep = (rem: u8[], by: JsonNumberString, d: JsonNumberParts<JsonNumberString>, next: i32): void => {
  const width: i32 = toI32(rem.length)
  // The remainder is below the divisor, so its top digit is zero and the
  // shift loses nothing.
  for (let k: i32 = 0; k < width; k++) {
    rem[k] = k + 1 < width ? rem[k + 1] : toU8(next)
  }
  while (jsonNumberAtLeast(rem, by, d)) {
    takeAway(rem, by, d)
  }
}

/**
 * Whether the dividend (the value's digits, then zeros to `total` digits)
 * leaves no remainder divided by the divisor's digits, more than 18 of them.
 * The remainder is one decimal digit per byte, one byte more than the divisor
 * has.
 */
const jsonNumberDividesLong = <S extends JsonNumberSource>(
  value: S,
  v: JsonNumberParts<S>,
  by: JsonNumberString,
  d: JsonNumberParts<JsonNumberString>,
  total: i32
): boolean => {
  const rem: u8[] = [0]
  for (let k: i32 = 0; k < d.count; k++) {
    rem.push(0)
  }
  for (let step: i32 = 0; step < total; step++) {
    longStep(rem, by, d, step < v.count ? v.digit(value, step) : 0)
  }
  for (const x of rem) {
    if (x !== 0) {
      return false
    }
  }
  return true
}

/**
 * The same for a divisor of at most 18 digits, whose remainder fits a `u64`
 * with a digit shifted in: one multiply and one remainder per step.
 */
const jsonNumberDividesShort = <S extends JsonNumberSource>(
  value: S,
  v: JsonNumberParts<S>,
  by: JsonNumberString,
  d: JsonNumberParts<JsonNumberString>,
  total: i32
): boolean => {
  let divisor: u64 = toU64(0)
  for (let k: i32 = 0; k < d.count; k++) {
    divisor = divisor * toU64(10) + toU64(d.digit(by, k))
  }
  // The divisor's first digit is not a zero, so this never answers: it is
  // what lets the remainders below go unchecked.
  if (divisor === toU64(0)) {
    return false
  }
  let rem: u64 = toU64(0)
  for (let step: i32 = 0; step < total; step++) {
    const digit: u64 = step < v.count ? toU64(v.digit(value, step)) : toU64(0)
    rem = (rem * toU64(10) + digit) % divisor
  }
  return rem === toU64(0)
}

/**
 * The digits `jsonNumberMultipleOf` divides by `d`, `v`'s and the zeros after
 * them: `0` when it answers without dividing, for a zero or for a value whose
 * last digit is finer than the divisor's; or the `JSON_NUMBER_ERR_*` code it
 * refuses with.
 */
const dividendDigits = <S extends JsonNumberSource>(
  v: JsonNumberParts<S>,
  d: JsonNumberParts<JsonNumberString>
): i32 => {
  if (v.code !== 0) {
    return v.code
  }
  if (d.code !== 0) {
    return d.code
  }
  if (d.zero) {
    return JSON_NUMBER_ERR_DIVISOR
  }
  // value = V * 10^v.last and divisor = D * 10^d.last, neither V nor D ending
  // in a zero. A value whose last digit is finer than the divisor's would need
  // D * 10^k to divide V for some k above zero, and then ten would divide V.
  if (v.zero || v.lastBiased < d.lastBiased) {
    return 0
  }
  // Both exponents are below 2^52 either way, so neither sum wraps.
  const total: u64 = toU64(v.count) + (v.lastBiased - d.lastBiased)
  // Within the bound, 2^20, the count fits.
  return total > toU64(JSON_NUMBER_MAX_STEPS) ? JSON_NUMBER_ERR_GAP : toI32(total)
}

/**
 * The steps `jsonNumberDivide` takes on the same two numbers, without taking
 * them: `7` for `1e6` and a divisor of `7`, one digit and then six zeros. It
 * is the value's digits plus the gap between the two last digits' exponents,
 * times the divisor's digits when it has more than 18, so a caller can bound
 * the work of many divisions together. Constant time.
 *
 * @param v - the number to test.
 * @param d - the number it should be a multiple of.
 * @returns the steps, at most `JSON_NUMBER_MAX_STEPS`; `0` when no division is
 *   needed; or the negative `JSON_NUMBER_ERR_*` code `jsonNumberDivide` answers.
 */
export const jsonNumberDivideSteps = <S extends JsonNumberSource>(
  v: JsonNumberParts<S>,
  d: JsonNumberParts<JsonNumberString>
): i32 => {
  const total: i32 = dividendDigits(v, d)
  if (total <= 0 || d.count <= JSON_NUMBER_SMALL_DIVISOR) {
    return total
  }
  // `total` is within 2^20, so the product is far below 2^64.
  const steps: u64 = toU64(total) * toU64(d.count)
  return steps > toU64(JSON_NUMBER_MAX_STEPS) ? JSON_NUMBER_ERR_GAP : toI32(steps)
}

/**
 * `jsonNumberMultipleOf` on two numbers already read, for a caller that asks
 * `jsonNumberDivideSteps` first and reads each text once. `v` must have been read
 * from `value`, and `d` from `by`: with parts of another text the answer means
 * nothing, and the call may not return.
 *
 * @param value - the text of the number to test.
 * @param v - `value`, read.
 * @param by - the text of the number it should be a multiple of.
 * @param d - `by`, read.
 * @returns what `jsonNumberMultipleOf` answers for their texts.
 */
export const jsonNumberDivide = <S extends JsonNumberSource>(
  value: S,
  v: JsonNumberParts<S>,
  by: JsonNumberString,
  d: JsonNumberParts<JsonNumberString>
): i32 => {
  const steps: i32 = jsonNumberDivideSteps(v, d)
  if (steps < 0) {
    return steps
  }
  if (steps === 0) {
    return v.zero ? 1 : 0
  }
  const total: i32 = dividendDigits(v, d)
  const divides: boolean =
    d.count <= JSON_NUMBER_SMALL_DIVISOR
      ? jsonNumberDividesShort(value, v, by, d, total)
      : jsonNumberDividesLong(value, v, by, d, total)
  return divides ? 1 : 0
}

/**
 * `1` when the value of the JSON number text `value` is a whole multiple of
 * that of `divisor`, exactly, else `0`: `0.3` is a multiple of `0.1` and
 * `0.0075` of `0.0001`, `4.5` is not one of `2`, and zero is one of anything.
 * Signs are ignored. JSON Schema's `multipleOf` is `1` here.
 *
 * Refused, each with its `JSON_NUMBER_ERR_*` code: a text that is not a
 * number or whose exponent is past `JSON_NUMBER_MAX_EXPONENT` (`value`'s
 * first), a `divisor` of zero, and a division of more than
 * `JSON_NUMBER_MAX_STEPS` steps, which is `JSON_NUMBER_ERR_GAP`: the value's
 * digits plus the gap between the two last digits' exponents, times the
 * divisor's digits when it has more than 18.
 *
 * @param value - the JSON number text to test.
 * @param divisor - the JSON number text it should be a multiple of.
 * @returns `1` for a multiple, `0` for not one, or a negative
 *   `JSON_NUMBER_ERR_*` code when the question is refused.
 */
export const jsonNumberMultipleOf = (value: string, divisor: string): i32 => {
  const text = new JsonNumberString(value)
  const by = new JsonNumberString(divisor)
  return jsonNumberDivide(
    text,
    new JsonNumberParts<JsonNumberString>(text),
    by,
    new JsonNumberParts<JsonNumberString>(by)
  )
}
