/**
 * `nish/json-constraints` — the checks behind a class's `static json`
 * `constraints`, which the decoder `jsonDecode` writes calls after each value
 * it reads.
 *
 *     class User {
 *       static json = { constraints: { name: { minLength: 1, pattern: "^[a-z]+$" } } }
 *       name: string = ""
 *     }
 *
 * **Linked only when a class declares `constraints`.** The compiler imports
 * this module into a module whose class names `constraints` in its
 * `static json`, and calls these functions from the decoder it writes there;
 * a program whose classes declare none never links it, nor the `nish/regex`,
 * `nish/json-format` and `nish/json-number` it reaches. A program does not
 * import it by hand.
 *
 * **What a check does.** Each takes the decoder first, reads the value just
 * decoded and, when the value breaks its keyword, records
 * `JSON_DECODE_CONSTRAINT` at the value with the keyword's `JSON_KEYWORD_*`
 * constant in `failedKeyword` (`JsonDecoder.constraintFailed`); the decoder
 * keeps only its first failure.
 *
 * **What a decoder keeps.** A `pattern` is compiled the first time a decoder
 * checks it and kept on that decoder (`JsonPatternCache`), over `reset`, so
 * how many strings a body holds does not decide how often one is compiled.
 * The divisions `multipleOf` does on `f64` and `JsonNumber` fields share
 * `JsonLimits.maxMultipleOfSteps` over one input, since `1e1000000` is nine
 * bytes and a million steps; past it a value fails its `multipleOf`. Both
 * hang off one `JsonCheckState`, which a decoder has only once a check asks
 * for it.
 *
 * **What a check allocates.** A `uniqueItems` check sorts a copy of the
 * array, and a decoder's first check of a `pattern` compiles it. A
 * `multipleOf` check reads the number where it stands in the input.
 */
import { jsonFormatCheck } from "nish/json-format"
import {
  JsonNumberBytes,
  JsonNumberParts,
  JsonNumberString,
  jsonNumberCompare,
  jsonNumberDivide,
  jsonNumberDivideSteps,
} from "nish/json-number"
import { JSON_TOK_STRING } from "nish/json-tokenizer"
import {
  JSON_KEYWORD_EXCLUSIVE_MINIMUM,
  JSON_KEYWORD_FORMAT,
  JSON_KEYWORD_MAX_ITEMS,
  JSON_KEYWORD_MAX_LENGTH,
  JSON_KEYWORD_MAX_PROPERTIES,
  JSON_KEYWORD_MAXIMUM,
  JSON_KEYWORD_MIN_ITEMS,
  JSON_KEYWORD_MIN_LENGTH,
  JSON_KEYWORD_MINIMUM,
  JSON_KEYWORD_MULTIPLE_OF,
  JSON_KEYWORD_PATTERN,
  JSON_KEYWORD_UNIQUE_ITEMS,
  JsonDecoder,
  JsonNumber,
} from "nish/json-typed"
import { Regex, regexCompile } from "nish/regex"

/**
 * Any total order on strings, for `jsonUniqueString`'s sort: shorter first,
 * then by UTF-16 unit. Equal strings compare 0, which is all the check needs.
 */
const jsonOrderStrings = (a: string, b: string): number => {
  if (a.length !== b.length) {
    return a.length - b.length
  }
  for (let i = 0; i < a.length && i < b.length; i++) {
    const d = a.charCodeAt(i) - b.charCodeAt(i)
    if (d !== 0) {
      return d
    }
  }
  return 0
}

/**
 * `minLength` and `maxLength` on the string just read: its length in code
 * points, the bytes that are not UTF-8 continuation bytes, as JSON Schema
 * counts it.
 *
 * @param d The decoder that read the string.
 * @param s The decoded string.
 * @param min The `minLength`, or `-1` for none.
 * @param max The `maxLength`, or `-1` for none.
 */
export const jsonCheckLength = (d: JsonDecoder, s: string, min: i32, max: i32): void => {
  let points: i32 = 0
  const n: i32 = toI32(s.length)
  for (let i: i32 = 0; i < n; i += 1) {
    if ((toI32(s.charCodeAt(i)) & 0xc0) !== 0x80) {
      points += 1
    }
  }
  if (min >= 0 && points < min) {
    d.constraintFailed(JSON_KEYWORD_MIN_LENGTH, d.tokenAt())
  } else if (max >= 0 && points > max) {
    d.constraintFailed(JSON_KEYWORD_MAX_LENGTH, d.tokenAt())
  }
}

/**
 * One `pattern` a decoder has compiled, and the ones it compiled before. The
 * list is as long as the patterns of the class being decoded, which the
 * program wrote, so a walk of it is not a length the input chooses.
 *
 * @internal Named by src/features/json/emit.ts.
 */
export class JsonPatternCache {
  /** The `pattern`'s text. */
  readonly pattern: string
  /** The pattern compiled, with the buffers its searches reuse. */
  readonly regex: Regex
  /** The pattern compiled before this one, or `null` for the first. */
  readonly next: JsonPatternCache | null

  /** `regex`, compiled from `pattern`, in front of `next`. */
  constructor(pattern: string, regex: Regex, next: JsonPatternCache | null) {
    this.pattern = pattern
    this.regex = regex
    this.next = next
  }
}

/**
 * `pattern` on the string just read: a match anywhere in it, as JSON Schema's
 * unanchored `pattern` asks. The compiler checked the pattern compiles; one
 * that does not fails the check. It is compiled only when `held` lacks it.
 *
 * @param d The decoder that read the string.
 * @param s The decoded string.
 * @param pattern The `pattern`'s text.
 * @param held The patterns `d` has compiled, or `null` for none.
 * @returns The patterns `d` has compiled now, which the caller gives back to it.
 */
export const jsonCheckPattern = (
  d: JsonDecoder,
  s: string,
  pattern: string,
  held: JsonPatternCache | null
): JsonPatternCache | null => {
  let at: JsonPatternCache | null = held
  while (at !== null && at.pattern !== pattern) {
    at = at.next
  }
  let all: JsonPatternCache | null = held
  if (at === null) {
    const compiled = regexCompile(pattern, "")
    if (compiled.isOk()) {
      at = new JsonPatternCache(pattern, compiled.value, held)
      all = at
    }
  }
  if (at === null || !at.regex.test(s)) {
    d.constraintFailed(JSON_KEYWORD_PATTERN, d.tokenAt())
  }
  return all
}

/**
 * `format` on the string just read.
 *
 * @param d The decoder that read the string.
 * @param s The decoded string.
 * @param id The format's `JSON_FORMAT_*` id, which the compiler resolved.
 */
export const jsonCheckFormat = (d: JsonDecoder, s: string, id: i32): void => {
  if (jsonFormatCheck(id, s) !== 1) {
    d.constraintFailed(JSON_KEYWORD_FORMAT, d.tokenAt())
  }
}

/**
 * A bound on the `JsonNumber` just read, compared exactly on its text; a
 * number `jsonNumberCompare` cannot compare fails the bound.
 *
 * @param d The decoder that read the number.
 * @param n The decoded number.
 * @param bound The bound's JSON number text.
 * @param keyword `JSON_KEYWORD_MINIMUM`, `_MAXIMUM`, `_EXCLUSIVE_MINIMUM` or `_EXCLUSIVE_MAXIMUM`.
 */
export const jsonCheckNumber = (d: JsonDecoder, n: JsonNumber, bound: string, keyword: i32): void => {
  const c: i32 = jsonNumberCompare(n.text(), bound)
  let pass: boolean = false
  if (c >= -1) {
    if (keyword === JSON_KEYWORD_MINIMUM) {
      pass = c >= 0
    } else if (keyword === JSON_KEYWORD_MAXIMUM) {
      pass = c <= 0
    } else if (keyword === JSON_KEYWORD_EXCLUSIVE_MINIMUM) {
      pass = c > 0
    } else {
      pass = c < 0
    }
  }
  if (!pass) {
    d.constraintFailed(keyword, d.tokenAt())
  }
}

/**
 * `multipleOf` on the number just read, `JsonNumber` or `f64`, exactly on
 * the token's text; a number `jsonNumberMultipleOf` cannot decide fails, as does
 * one past what the input has left of `JsonLimits.maxMultipleOfSteps`.
 *
 * @param d The decoder that read the number.
 * @param divisor The `multipleOf`'s JSON number text.
 */
export const jsonCheckMultipleOf = (d: JsonDecoder, divisor: string): void => {
  const { src, kind, tokStart, tokEnd } = d.tok
  // `coerce` reads a number out of a string: its text is between the quotes.
  const quoted: boolean = kind === JSON_TOK_STRING && tokStart >= 0 && tokStart < tokEnd
  const from: i32 = quoted ? tokStart + 1 : tokStart
  const to: i32 = quoted ? tokEnd - 1 : tokEnd
  const value = new JsonNumberBytes(src, from, to)
  const valueParts = new JsonNumberParts<JsonNumberBytes>(value)
  const by = new JsonNumberString(divisor)
  const byParts = new JsonNumberParts<JsonNumberString>(by)
  const steps: i32 = jsonNumberDivideSteps(valueParts, byParts)
  if (!d.takeMultipleOfSteps(steps) || jsonNumberDivide(value, valueParts, by, byParts) !== 1) {
    d.constraintFailed(JSON_KEYWORD_MULTIPLE_OF, d.tokenAt())
  }
}

/**
 * `minItems` and `maxItems` on an array just read, or `minProperties` and
 * `maxProperties` on a map.
 *
 * @param d The decoder that read the array or the map.
 * @param count The array's length or the map's size.
 * @param min The minimum, or `-1` for none.
 * @param max The maximum, or `-1` for none.
 * @param at The array's `[` or the map's `{`.
 * @param minKeyword `JSON_KEYWORD_MIN_ITEMS` or `JSON_KEYWORD_MIN_PROPERTIES`; the maximum's is the next.
 */
export const jsonCheckCount = (
  d: JsonDecoder,
  count: i32,
  min: i32,
  max: i32,
  at: i32,
  minKeyword: i32
): void => {
  if (min >= 0 && count < min) {
    d.constraintFailed(minKeyword, at)
  } else if (max >= 0 && count > max) {
    d.constraintFailed(
      minKeyword === JSON_KEYWORD_MIN_ITEMS ? JSON_KEYWORD_MAX_ITEMS : JSON_KEYWORD_MAX_PROPERTIES,
      at
    )
  }
}

/**
 * `uniqueItems` on a `i32[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueI32 = (d: JsonDecoder, xs: i32[], at: i32): void => {
  const ys: i32[] = xs.slice()
  ys.sort((a, b) => (a < b ? -1 : 1))
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] === ys[i - 1]) {
      d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
      return
    }
  }
}

/**
 * `uniqueItems` on a `u32[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueU32 = (d: JsonDecoder, xs: u32[], at: i32): void => {
  const ys: u32[] = xs.slice()
  ys.sort((a, b) => (a < b ? -1 : 1))
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] === ys[i - 1]) {
      d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
      return
    }
  }
}

/**
 * `uniqueItems` on a `i64[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueI64 = (d: JsonDecoder, xs: i64[], at: i32): void => {
  const ys: i64[] = xs.slice()
  ys.sort((a, b) => (a < b ? -1 : 1))
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] === ys[i - 1]) {
      d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
      return
    }
  }
}

/**
 * `uniqueItems` on a `u64[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueU64 = (d: JsonDecoder, xs: u64[], at: i32): void => {
  const ys: u64[] = xs.slice()
  ys.sort((a, b) => (a < b ? -1 : 1))
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] === ys[i - 1]) {
      d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
      return
    }
  }
}

/**
 * `uniqueItems` on a `boolean[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueBoolean = (d: JsonDecoder, xs: boolean[], at: i32): void => {
  // Two booleans at most can differ.
  if (xs.length > 2 || (xs.length === 2 && xs[0] === xs[1])) {
    d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
  }
}

/**
 * `uniqueItems` on a `string[]` just read.
 *
 * @param d The decoder that read the array.
 * @param xs The decoded array.
 * @param at The array's `[`.
 */
export const jsonUniqueString = (d: JsonDecoder, xs: string[], at: i32): void => {
  // A sorted copy, not a `Set`: a hashed key needs the runtime's seeded
  // hash key, which a `wasm-host` link lacks; so do the other `jsonUnique*`.
  const ys: string[] = xs.slice()
  ys.sort(jsonOrderStrings)
  for (let i = 1; i < ys.length; i++) {
    if (ys[i] === ys[i - 1]) {
      d.constraintFailed(JSON_KEYWORD_UNIQUE_ITEMS, at)
      return
    }
  }
}
