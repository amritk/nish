// Exact arithmetic on JSON number text for the bounds `nish schema` reads
// (docs/wp62-json-schema-classes.md §4.3). A schema's `0.1`, `1e2` or
// `18446744073709551616` has no exact `i64` or `f64`, so every question here
// (is it an integer, is it exactly an f64, which integer comes next) is
// answered from the digits.

import { repeatString, StringBuilder } from "../../support/strings"

/** More digits than any integer type holds: a longer value only has to stay out of range. */
const DECIMAL_FAR: i32 = 40

/** The most decimal places the compiler reads in a bound on an `f64`: 10^22 is the last exact power of ten. */
const F64_PLACES: i32 = 22

/** The most digits an `i64` always holds, whatever they are. */
const I64_DIGITS: i32 = 18

/** 2^53: every integer up to it is exactly an `f64`. */
const F64_WHOLE: i64 = 9007199254740992

/**
 * A JSON number as `digits` times ten to `exponent`, with `digits` free of
 * leading and trailing zeros ("" for zero), so `1.0`, `1` and `10e-1` read alike.
 */
export class SchemaDecimal {
  digits: string = ""
  exponent: i32 = 0
  negative: boolean = false

  /** Whether the value is a whole number, however it was spelled. */
  whole(): boolean {
    return this.exponent >= 0
  }
}

/** `text`, a JSON number, as its decimal parts. */
export const schemaDecimal = (text: string): SchemaDecimal => {
  const out = new SchemaDecimal()
  const digits = new StringBuilder()
  let exponent = 0
  let fraction = false
  let i = 0
  if (text.startsWith("-")) {
    out.negative = true
    i = 1
  }
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    i++
    if (c === 46) {
      fraction = true
    } else if (c === 101 || c === 69) {
      break
    } else {
      digits.addChar(c)
      if (fraction) {
        exponent--
      }
    }
  }
  let down = false
  let e = 0
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    i++
    if (c === 45) {
      down = true
    } else if (c !== 43 && e < 100000) {
      // Read to a bound past any value a field holds, so a long exponent cannot overflow.
      e = e * 10 + (c - 48)
    }
  }
  exponent += down ? -e : e
  const all = digits.toText()
  let from = 0
  while (from >= 0 && from < all.length && all.charCodeAt(from) === 48) {
    from++
  }
  let to = all.length
  while (to > from && to >= 1 && to <= all.length && all.charCodeAt(to - 1) === 48) {
    to--
    exponent++
  }
  out.digits = all.slice(from, to)
  if (out.digits.length === 0) {
    out.exponent = 0
    out.negative = false
  } else {
    out.exponent = exponent
  }
  return out
}

/** `text`, at most `I64_DIGITS` decimal digits, as an `i64`. */
const smallInteger = (text: string): i64 => {
  let value: i64 = 0
  for (let i = 0; i < text.length && i < I64_DIGITS; i++) {
    value = value * 10 + toI64(text.charCodeAt(i) - 48)
  }
  return value
}

/**
 * Whether the compiler takes `text` as a bound on an `f64` field: an integer of
 * at most 2^53, or one divided by a power of two in at most 22 places. It is the rule of `exactF64`
 * in `src/features/json/typed.ts`, which also turns away the exact doubles past
 * 2^53, so a wider answer here would write a class that does not compile.
 */
export const exactDouble = (text: string): boolean => {
  const d = schemaDecimal(text)
  if (d.digits.length > I64_DIGITS) {
    return false
  }
  let value = smallInteger(d.digits)
  if (d.exponent >= 0) {
    for (let i = 0; i < d.exponent; i++) {
      if (value > F64_WHOLE / 10) {
        return false
      }
      value = value * 10
    }
    return value <= F64_WHOLE
  }
  if (d.exponent < -F64_PLACES) {
    return false
  }
  // d / 10^k is a dyadic fraction exactly when 5^k divides d.
  for (let i = d.exponent; i < 0; i++) {
    if (value % 5 !== 0) {
      return false
    }
    value = value / 5
  }
  return value <= F64_WHOLE
}

/** The digits of a whole number one above `digits`. */
const magnitudeUp = (digits: string): string => {
  let at = digits.length
  while (at >= 1 && at <= digits.length && digits.charCodeAt(at - 1) === 57) {
    at--
  }
  if (at < 1 || at > digits.length) {
    return `1${repeatString("0", digits.length)}`
  }
  return `${digits.slice(0, at - 1)}${digits.charCodeAt(at - 1) - 47}${repeatString("0", digits.length - at)}`
}

/** The digits of a whole number one below `digits`, which is above zero. */
const magnitudeDown = (digits: string): string => {
  let at = digits.length
  while (at >= 1 && at <= digits.length && digits.charCodeAt(at - 1) === 48) {
    at--
  }
  if (at < 1 || at > digits.length) {
    return "0"
  }
  const nines = new StringBuilder()
  for (let i = at; i < digits.length; i++) {
    nines.addChar(57)
  }
  const head = `${digits.slice(0, at - 1)}${digits.charCodeAt(at - 1) - 49}`
  const all = `${head}${nines.toText()}`
  return all.length > 1 && all.startsWith("0") ? all.slice(1, all.length) : all
}

const negatedText = (text: string): string => {
  if (text === "0") {
    return text
  }
  return text.startsWith("-") ? text.slice(1, text.length) : `-${text}`
}

/**
 * The lowest integer at or above `text`, or strictly above it when `strict`,
 * in plain digits. A value far past every integer type stays far past it.
 */
export const integerAbove = (text: string, strict: boolean): string => {
  const d = schemaDecimal(text)
  const places = d.digits.length + d.exponent
  let whole = "0"
  if (places > DECIMAL_FAR) {
    whole = `1${repeatString("0", DECIMAL_FAR)}`
  } else if (d.exponent >= 0) {
    whole = d.digits.length === 0 ? "0" : `${d.digits}${repeatString("0", d.exponent)}`
  } else if (places > 0) {
    whole = d.digits.slice(0, places)
  }
  if (d.whole() && !strict) {
    return d.negative ? negatedText(whole) : whole
  }
  // Truncating a negative fraction already moved it up; every other case steps one up.
  if (d.negative) {
    return d.whole() ? negatedText(magnitudeDown(whole)) : negatedText(whole)
  }
  return magnitudeUp(whole)
}

/** The highest integer at or below `text`, or strictly below it when `strict`. */
export const integerBelow = (text: string, strict: boolean): string =>
  negatedText(integerAbove(text.startsWith("-") ? text.slice(1, text.length) : `-${text}`, strict))

/**
 * The integer whose multiples are the integers among `text`'s multiples
 * (`2.5` gives `5`, `0.5` gives `1`), or "" when it has too many digits to
 * work out. `text` is above zero.
 */
export const integerDivisor = (text: string): string => {
  const d = schemaDecimal(text)
  if (d.exponent >= 0) {
    return d.digits.length + d.exponent > DECIMAL_FAR ? "" : `${d.digits}${repeatString("0", d.exponent)}`
  }
  if (d.digits.length > I64_DIGITS) {
    return ""
  }
  // D / 10^k: divide D by what it shares with 2^k * 5^k.
  let value = smallInteger(d.digits)
  for (let i = d.exponent; i < 0 && value % 2 === 0; i++) {
    value = value / 2
  }
  for (let i = d.exponent; i < 0 && value % 5 === 0; i++) {
    value = value / 5
  }
  return `${value}`
}

/** `d` as a whole number of 10^-places, or -1 when that leaves `I64_DIGITS` digits. */
const scaledDigits = (d: SchemaDecimal, places: i32): i64 => {
  if (d.digits.length === 0) {
    return 0
  }
  const pad = d.exponent + places
  if (pad < 0 || d.digits.length + pad > I64_DIGITS - 1) {
    return -1
  }
  return smallInteger(`${d.digits}${repeatString("0", pad)}`)
}

/** `value` times 10^-places as JSON number text. */
const scaledText = (value: i64, places: i32): string => {
  const negative = value < 0
  const digits = `${negative ? -value : value}`
  const sign = negative ? "-" : ""
  const wide = `${repeatString("0", places + 1 - digits.length)}${digits}`
  const point = wide.length - places
  let end = wide.length
  while (end > point && end >= 1 && end <= wide.length && wide.charCodeAt(end - 1) === 48) {
    end--
  }
  const whole = `${sign}${wide.slice(0, point)}`
  return end > point ? `${whole}.${wide.slice(point, end)}` : whole
}

/**
 * Add to `out` the multiples of `step` nearest `bound`: the one that dividing
 * `bound` truncates to, then the one after it and the one before. Adds nothing
 * when the digits do not fit an `i64`.
 */
export const addMultiplesNear = (out: string[], bound: string, step: string): void => {
  const b = schemaDecimal(bound)
  const s = schemaDecimal(step)
  const places = Math.max(0, Math.max(-b.exponent, -s.exponent))
  const size = scaledDigits(b, places)
  const by = scaledDigits(s, places)
  if (size < 0 || by <= 0) {
    return
  }
  const value = b.negative ? -size : size
  const at = value - (value % by)
  out.push(scaledText(at, places))
  out.push(scaledText(at + by, places))
  out.push(scaledText(at - by, places))
}
