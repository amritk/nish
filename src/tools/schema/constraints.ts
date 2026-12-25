// The validation keywords of a JSON Schema as WP61's `constraints` literal
// (docs/wp62-json-schema-classes.md §4.3, §4.4): which type an integer or a
// number narrows to, what the literal says about it, and which values meet
// it. A keyword the literal cannot say exactly is a refusal, never dropped.

import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NULL,
  JSON_VALUE_NUMBER,
  JSON_VALUE_STRING,
  JsonDocument,
} from "nish/json-value"
import { jsonFormatCheck, jsonFormatId } from "nish/json-format"
import { jsonNumberCompare, jsonNumberMultipleOf } from "nish/json-number"
import { jsonPointerEscape } from "nish/json-pointer"
import { regexCompile } from "nish/regex"
import { codePointLength } from "nish/text"
import { addJsonQuoted, repeatString, StringBuilder } from "../../support/strings"
import {
  addMultiplesNear,
  exactDouble,
  integerAbove,
  integerBelow,
  integerDivisor,
  schemaDecimal,
} from "./decimal"

/** The integer types an integer schema narrows to, with their ranges (§4.3). */
export const INT_TYPES = (): string[] => ["u32", "i32", "u64", "i64"]
const INT_MIN = (): string[] => ["0", "-2147483648", "0", "-9223372036854775808"]
const INT_MAX = (): string[] => ["4294967295", "2147483647", "18446744073709551615", "9223372036854775807"]

/** The highest magnitude a bound on an integer field may have: the literal is read as an `i64`. */
const LITERAL_MAX: string = "9223372036854775807"
const LITERAL_MIN: string = "-9223372036854775807"

/** The highest length or count the literal takes. */
const COUNT_MAX: string = "2147483647"

/** The longest string `minLength` is padded to; past it the schema has to give a value. */
const PAD_MAX: i32 = 1024

/** Every keyword this module reads, in the order the literal lists them. */
export const VALIDATION_KEYWORDS = (): string[] => [
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  "minLength",
  "maxLength",
  "pattern",
  "format",
  "enum",
  "const",
  "minItems",
  "maxItems",
  "uniqueItems",
  "minProperties",
  "maxProperties",
]

/** One keyword of a field's `constraints` entry. */
export class SchemaLimit {
  key: string
  /** The keyword's value, a string's decoded; an `enum`'s values are `SchemaConstraints.values`. */
  value: string
  /** The pointer of the schema keyword it came from. */
  at: string

  constructor(key: string, value: string, at: string) {
    this.key = key
    this.value = value
    this.at = at
  }
}

/** What a schema's validation keywords say about the type `base`. */
export class SchemaConstraints {
  /** The schema they were read from: a nullable number reads them again. */
  source: i32 = -1
  pointer: string = ""
  /** The JSON Schema type; "map" is an `object` read as a `Map`. */
  base: string = ""
  /** The Nish type a scalar has under them. */
  holds: string = ""
  limits: SchemaLimit[] = []
  /** An `enum`'s values, or a `const`'s one. */
  values: string[] = []
  /** The format `--formats-as-tags` keeps, or "". */
  format: string = ""
  /** The first refusal, or "". */
  problem: string = ""
  problemAt: string = ""

  refuse(at: string, message: string): void {
    if (this.problem.length === 0) {
      this.problem = message
      this.problemAt = at
    }
  }

  add(key: string, value: string, at: string): void {
    this.limits.push(new SchemaLimit(key, value, at))
  }
}

/** The type a schema without `type` takes from its `const` or `enum`. */
export class InferredType {
  name: string = ""
  nullable: boolean = false
  problem: string = ""
  problemAt: string = ""
}

/** The lowest value the integer type `type` holds, or the highest when `lowSide` is false; "" for any other type. */
const integerEnd = (type: string, lowSide: boolean): string => {
  const types = INT_TYPES()
  const ends = lowSide ? INT_MIN() : INT_MAX()
  for (let t = 0; t < types.length && t < ends.length; t++) {
    if (types[t] === type) {
      return ends[t]
    }
  }
  return ""
}

/** Whether the integer text `value` is one the integer type `type` holds. */
export const integerHolds = (type: string, value: string): boolean => {
  const low = integerEnd(type, true)
  return (
    low.length > 0 &&
    jsonNumberCompare(value, low) >= 0 &&
    jsonNumberCompare(value, integerEnd(type, false)) <= 0
  )
}

/** Whether `type` is one of the integer types. */
export const isIntegerType = (type: string): boolean =>
  type === "i64" || type === "u64" || type === "i32" || type === "u32"

/** Whether an array of `element` may be `uniqueItems`: WP61 compares these, and not an `f64`. */
const comparable = (element: string): boolean =>
  element === "string" || element === "boolean" || isIntegerType(element)

const pointerTo = (pointer: string, key: string): string => `${pointer}/${jsonPointerEscape(key)}`

/** The JSON type name of the value at `x`; a whole number is an `integer`. */
const valueType = (doc: JsonDocument, x: i32): string => {
  const kind = doc.kind(x)
  if (kind === JSON_VALUE_STRING) {
    return "string"
  }
  if (kind === JSON_VALUE_NUMBER) {
    return schemaDecimal(doc.numberText(x)).whole() ? "integer" : "number"
  }
  if (kind === JSON_VALUE_BOOLEAN) {
    return "boolean"
  }
  if (kind === JSON_VALUE_NULL) {
    return "null"
  }
  return kind === JSON_VALUE_ARRAY ? "array" : "object"
}

/** Whether a value list holds `null`; a list of `const`s is its one value. */
const listsNull = (doc: JsonDocument, v: i32, key: string): boolean => {
  const x = doc.get(v, key)
  if (x < 0 || key === "const" || doc.kind(x) !== JSON_VALUE_ARRAY) {
    return x >= 0 && doc.kind(x) === JSON_VALUE_NULL
  }
  for (let i = 0; i < doc.length(x); i++) {
    if (doc.kind(doc.at(x, i)) === JSON_VALUE_NULL) {
      return true
    }
  }
  return false
}

/**
 * Whether the `enum` and `const` at `v` leave `null` in: a nullable type
 * whose values do not list it takes no `null`.
 */
export const valuesTakeNull = (doc: JsonDocument, v: i32): boolean =>
  (doc.get(v, "enum") < 0 || listsNull(doc, v, "enum")) &&
  (doc.get(v, "const") < 0 || listsNull(doc, v, "const"))

/** The one type the values of the `const` or `enum` at `v` share. */
export const inferType = (doc: JsonDocument, v: i32, pointer: string): InferredType => {
  const out = new InferredType()
  const key = doc.get(v, "const") >= 0 ? "const" : "enum"
  const list = doc.get(v, key)
  if (list < 0) {
    out.problem = "a schema without `type` has no typed-JSON form"
    out.problemAt = pointer
    return out
  }
  const many = key === "enum"
  if (many && doc.kind(list) !== JSON_VALUE_ARRAY) {
    out.problem = "`enum` is not an array"
    out.problemAt = pointerTo(pointer, key)
    return out
  }
  const n = many ? doc.length(list) : 1
  for (let i = 0; i < n; i++) {
    const name = valueType(doc, many ? doc.at(list, i) : list)
    if (name === "null") {
      out.nullable = true
    } else if (out.name.length === 0 || (out.name === "integer" && name === "number")) {
      out.name = name
    } else if (out.name !== name && !(out.name === "number" && name === "integer")) {
      out.problem = `values of two types, \`${out.name}\` and \`${name}\`, are an untagged union, which has no typed-JSON form`
      out.problemAt = pointerTo(pointer, key)
      return out
    }
  }
  if (out.name.length === 0) {
    out.problem = n === 0 ? "`enum` is empty, which no value matches" : "`null` alone has no typed-JSON form"
    out.problemAt = pointerTo(pointer, key)
  }
  return out
}

/** Whether `base` is a schema type that holds numbers. */
export const isNumberBase = (base: string): boolean => base === "integer" || base === "number"

/** Whether the keyword `key` constrains a value of the type `base`. */
const fits = (key: string, base: string): boolean => {
  if (key === "enum" || key === "const") {
    return true
  }
  if (key === "minLength" || key === "maxLength" || key === "pattern" || key === "format") {
    return base === "string"
  }
  if (key === "minItems" || key === "maxItems" || key === "uniqueItems") {
    return base === "array"
  }
  if (key === "minProperties" || key === "maxProperties") {
    return base === "map"
  }
  return isNumberBase(base)
}

/** The first validation keyword at `v` that says nothing about `base`, or "". */
const firstUnfit = (doc: JsonDocument, v: i32, base: string, tags: boolean): string => {
  for (const key of VALIDATION_KEYWORDS()) {
    if (doc.get(v, key) >= 0 && !fits(key, base) && !(tags && key === "format")) {
      return key
    }
  }
  return ""
}

/** The number text of `key` at `v`, or "" when absent; any other kind is refused. */
const numberOf = (c: SchemaConstraints, doc: JsonDocument, key: string): string => {
  const x = doc.get(c.source, key)
  if (x < 0) {
    return ""
  }
  if (doc.kind(x) !== JSON_VALUE_NUMBER) {
    c.refuse(pointerTo(c.pointer, key), `\`${key}\` is not a number`)
    return ""
  }
  return doc.numberText(x)
}

/** The integer text of the count `key`, or "" when absent or refused. */
const readCount = (c: SchemaConstraints, doc: JsonDocument, key: string): string => {
  const text = numberOf(c, doc, key)
  if (text.length === 0) {
    return ""
  }
  const count = integerAbove(text, false)
  if (!schemaDecimal(text).whole() || count.startsWith("-") || jsonNumberCompare(count, COUNT_MAX) > 0) {
    c.refuse(pointerTo(c.pointer, key), `\`${key}\` is not an integer from 0 to ${COUNT_MAX}`)
    return ""
  }
  return count
}

/** Reads the count pair `low`, `high`; a zero `low` holds always and is not written. */
const readCounts = (c: SchemaConstraints, doc: JsonDocument, low: string, high: string): void => {
  const least = readCount(c, doc, low)
  const most = readCount(c, doc, high)
  if (least.length > 0 && most.length > 0 && jsonNumberCompare(least, most) > 0) {
    c.refuse(pointerTo(c.pointer, low), `\`${low}\` is above \`${high}\`, so no value is valid`)
    return
  }
  if (least.length > 0 && least !== "0") {
    c.add(low, least, pointerTo(c.pointer, low))
  }
  if (most.length > 0) {
    c.add(high, most, pointerTo(c.pointer, high))
  }
}

/** The higher of two bounds, or the lower when `high` is false; either may be "". */
const pickBound = (a: string, b: string, high: boolean): string => {
  if (a.length === 0 || b.length === 0) {
    return a.length === 0 ? b : a
  }
  const order = jsonNumberCompare(a, b)
  return (high ? order >= 0 : order <= 0) ? a : b
}

/** The four bounds of a number schema, as their text. */
class NumberBounds {
  minimum: string = ""
  maximum: string = ""
  above: string = ""
  below: string = ""
}

const readBounds = (c: SchemaConstraints, doc: JsonDocument): NumberBounds => {
  const b = new NumberBounds()
  b.minimum = numberOf(c, doc, "minimum")
  b.maximum = numberOf(c, doc, "maximum")
  b.above = numberOf(c, doc, "exclusiveMinimum")
  b.below = numberOf(c, doc, "exclusiveMaximum")
  return b
}

/** Refuses the bounds `low` and `high`, written under these keys, when no number is between them. */
const checkPair = (
  c: SchemaConstraints,
  low: string,
  lowKey: string,
  high: string,
  highKey: string
): void => {
  if (low.length === 0 || high.length === 0) {
    return
  }
  const order = jsonNumberCompare(low, high)
  const open = lowKey === "exclusiveMinimum" || highKey === "exclusiveMaximum"
  if (order > 0 || (order === 0 && open)) {
    const how = order > 0 ? "is above" : "leaves no value under"
    c.refuse(pointerTo(c.pointer, lowKey), `\`${lowKey}\` ${how} \`${highKey}\`, so no value is valid`)
  }
}

/** Refuses bounds no number is between; the first refusal is the one kept. */
const checkBounds = (c: SchemaConstraints, b: NumberBounds): void => {
  checkPair(c, b.minimum, "minimum", b.maximum, "maximum")
  checkPair(c, b.minimum, "minimum", b.below, "exclusiveMaximum")
  checkPair(c, b.above, "exclusiveMinimum", b.maximum, "maximum")
  checkPair(c, b.above, "exclusiveMinimum", b.below, "exclusiveMaximum")
}

/** `multipleOf`'s text, or "" when absent or refused. */
const readStep = (c: SchemaConstraints, doc: JsonDocument): string => {
  const text = numberOf(c, doc, "multipleOf")
  if (text.length > 0 && jsonNumberCompare(text, "0") <= 0) {
    c.refuse(pointerTo(c.pointer, "multipleOf"), "`multipleOf` is not above 0")
    return ""
  }
  return text
}

/** The JSON Schema type of `base` in code, after "a" or "an". */
const nounWithArticle = (base: string): string => {
  const what = base === "map" ? "object" : base
  const vowel = what === "object" || what === "array" || what === "integer"
  return `${vowel ? "an" : "a"} \`${what}\``
}

/** Writes the bounds of a field that keeps a number's exact text, as the schema gives them. */
const addRawBounds = (c: SchemaConstraints, b: NumberBounds, step: string): void => {
  const keys = ["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf"]
  const texts = [b.minimum, b.maximum, b.above, b.below, step]
  for (let k = 0; k < keys.length && k < texts.length; k++) {
    if (texts[k].length > 0) {
      c.add(keys[k], texts[k], pointerTo(c.pointer, keys[k]))
    }
  }
}

/** The first integer type that holds everything from `low` to `high`, either of which may be "", or "". */
export const narrowed = (low: string, high: string): string => {
  if (low.length > 0 && high.length > 0) {
    for (const type of INT_TYPES()) {
      if (integerHolds(type, low) && integerHolds(type, high)) {
        return type
      }
    }
    return ""
  }
  if (low.length > 0) {
    const type = low.startsWith("-") ? "i64" : "u64"
    return integerHolds(type, low) || low.startsWith("-") ? type : ""
  }
  return high.length === 0 || !high.startsWith("-") || integerHolds("i64", high) ? "i64" : ""
}

/** Whether a bound on an integer field may be written: the literal is read as an `i64`. */
const literalHolds = (value: string): boolean =>
  jsonNumberCompare(value, LITERAL_MIN) >= 0 && jsonNumberCompare(value, LITERAL_MAX) <= 0

/**
 * How the field of `c` is read as a number no integer type holds, after a
 * refusal: a `hint` overrides `--exact-numbers`, and no `JsonNumber` takes an `enum`.
 */
const exactAdvice = (c: SchemaConstraints, hint: string): string => {
  if (c.values.length > 0) {
    return ""
  }
  return hint.length > 0
    ? "; a `JsonNumber` hint reads the field's exact text"
    : "; --exact-numbers reads the field as a JsonNumber"
}

/** Whether `bound` is there and tighter than `end`, the type's own low or high end. */
const insideEnd = (bound: string, end: string, lowSide: boolean): boolean =>
  bound.length > 0 && (lowSide ? jsonNumberCompare(bound, end) > 0 : jsonNumberCompare(bound, end) < 0)

/**
 * Writes one side of an integer field's bounds: `inclusive` and `strict` are
 * the schema's texts under `keys`, and `end` the field type's own end on
 * that side, which its `RANGE` check already holds a value to. `hint` is the
 * field's `x-nish` `type`, or "".
 */
const addIntegerSide = (
  c: SchemaConstraints,
  inclusive: string,
  strict: string,
  lowSide: boolean,
  end: string,
  hint: string
): void => {
  const plainKey = lowSide ? "minimum" : "maximum"
  const strictKey = lowSide ? "exclusiveMinimum" : "exclusiveMaximum"
  let first = ""
  let second = ""
  if (inclusive.length > 0) {
    first = lowSide ? integerAbove(inclusive, false) : integerBelow(inclusive, false)
  }
  if (strict.length > 0) {
    second = lowSide ? integerAbove(strict, true) : integerBelow(strict, true)
  }
  const hasFirst = insideEnd(first, end, lowSide)
  const hasSecond = insideEnd(second, end, lowSide)
  if (!hasFirst && !hasSecond) {
    return
  }
  const strictText = integerAbove(strict, false)
  const asWritten =
    (!hasFirst || schemaDecimal(inclusive).whole()) &&
    (!hasSecond || (schemaDecimal(strict).whole() && literalHolds(strictText)))
  const value = pickBound(first, second, lowSide)
  const at = pointerTo(c.pointer, value === first ? plainKey : strictKey)
  if (!literalHolds(asWritten && hasFirst ? first : value)) {
    c.refuse(at, `${value} is past the 2^63 - 1 a bound on a \`${c.holds}\` may be${exactAdvice(c, hint)}`)
    return
  }
  if (!asWritten) {
    c.add(plainKey, value, at)
    return
  }
  if (hasFirst) {
    c.add(plainKey, first, pointerTo(c.pointer, plainKey))
  }
  if (hasSecond) {
    c.add(strictKey, strictText, pointerTo(c.pointer, strictKey))
  }
}

/**
 * The step of an integer field that keeps a number's exact text, which reads
 * a fraction too: `step` when it is whole, else the integer whose multiples
 * are the integers among its own. "" once refused.
 */
const exactIntegerStep = (c: SchemaConstraints, step: string): string => {
  if (schemaDecimal(step).whole()) {
    return step
  }
  const divisor = integerDivisor(step)
  if (divisor.length === 0) {
    c.refuse(
      pointerTo(c.pointer, "multipleOf"),
      `the integer multiples of ${step} are those of an integer past the digits nish schema reads`
    )
  }
  return divisor
}

/** Refuses the `x-nish` `type` of `c`, which `why` says does not fit its schema. */
const refuseHint = (c: SchemaConstraints, hint: string, why: string): void => {
  c.refuse(`${c.pointer}/x-nish/type`, `\`${hint}\` ${why}`)
}

/**
 * Whether the integer type `hint` holds every value the schema of `c` allows,
 * as far as `low`, `high` and its `enum` say; refuses it when it does not. A
 * side the schema leaves open is the hint's to choose.
 */
const hintHolds = (c: SchemaConstraints, hint: string, low: string, high: string): boolean => {
  const ends = [low, high]
  for (const value of c.values.length > 0 ? c.values : ends) {
    if (value.length > 0 && !integerHolds(hint, value)) {
      refuseHint(c, hint, `does not hold ${value}, which the schema allows`)
      return false
    }
  }
  return true
}

/** Narrows an `integer` schema, or takes its `hint`, and reads its bounds. */
const readInteger = (c: SchemaConstraints, doc: JsonDocument, exact: boolean, hint: string): void => {
  const b = readBounds(c, doc)
  const step = readStep(c, doc)
  checkBounds(c, b)
  const low = pickBound(
    b.minimum.length > 0 ? integerAbove(b.minimum, false) : "",
    b.above.length > 0 ? integerAbove(b.above, true) : "",
    true
  )
  const high = pickBound(
    b.maximum.length > 0 ? integerBelow(b.maximum, false) : "",
    b.below.length > 0 ? integerBelow(b.below, true) : "",
    false
  )
  const lowAt = pointerTo(c.pointer, b.minimum.length > 0 ? "minimum" : "exclusiveMinimum")
  const highAt = pointerTo(c.pointer, b.maximum.length > 0 ? "maximum" : "exclusiveMaximum")
  if (low.length > 0 && high.length > 0 && jsonNumberCompare(low, high) > 0) {
    c.refuse(lowAt, "no integer is between the bounds, so no value is valid")
    return
  }
  if (isIntegerType(hint)) {
    if (!hintHolds(c, hint, low, high)) {
      return
    }
    c.holds = hint
  } else if (c.values.length > 0) {
    c.holds = "i32"
    for (const value of c.values) {
      if (!integerHolds("i32", value)) {
        c.holds = "i64"
      }
    }
  } else if (exact) {
    c.holds = "JsonNumber"
    if (step.length === 0) {
      addRawBounds(c, b, "")
      c.add("multipleOf", "1", pointerTo(c.pointer, "type"))
    } else {
      addRawBounds(c, b, exactIntegerStep(c, step))
    }
    return
  } else {
    c.holds = narrowed(low, high)
    if (c.holds.length === 0) {
      c.refuse(
        low.length > 0 ? lowAt : highAt,
        "no integer type holds every value the bounds allow; --exact-numbers reads the field as a JsonNumber"
      )
      return
    }
  }
  addIntegerSide(c, b.minimum, b.above, true, integerEnd(c.holds, true), hint)
  addIntegerSide(c, b.maximum, b.below, false, integerEnd(c.holds, false), hint)
  if (step.length > 0) {
    const at = pointerTo(c.pointer, "multipleOf")
    const divisor = integerDivisor(step)
    if (divisor.length === 0 || !integerHolds(c.holds, divisor)) {
      c.refuse(at, `the integer multiples of ${step} are not those of any \`${c.holds}\``)
    } else if (!integerHolds("i64", divisor)) {
      c.refuse(
        at,
        `${divisor} is past the 2^63 - 1 a \`multipleOf\` on a \`${c.holds}\` may be${exactAdvice(c, hint)}`
      )
    } else if (divisor !== "1") {
      c.add("multipleOf", divisor, at)
    }
  }
}

/** Reads a `number` schema: an `f64` when it holds every bound exactly, unless `hint` asks for the text. */
const readNumber = (c: SchemaConstraints, doc: JsonDocument, exact: boolean, hint: string): void => {
  const b = readBounds(c, doc)
  const step = readStep(c, doc)
  checkBounds(c, b)
  let whole = !exact
  for (const text of [b.minimum, b.maximum, b.above, b.below, step]) {
    if (text.length > 0 && !exactDouble(text)) {
      whole = false
    }
  }
  if (hint === "f64" && !whole) {
    refuseHint(c, hint, "does not hold every bound of the schema exactly")
    return
  }
  c.holds = whole ? "f64" : "JsonNumber"
  addRawBounds(c, b, step)
}

/** Reads a `string` schema's `pattern` and `format`. */
const readText = (c: SchemaConstraints, doc: JsonDocument): void => {
  readCounts(c, doc, "minLength", "maxLength")
  const pattern = doc.get(c.source, "pattern")
  if (pattern >= 0) {
    const at = pointerTo(c.pointer, "pattern")
    if (doc.kind(pattern) !== JSON_VALUE_STRING) {
      c.refuse(at, "`pattern` is not a string")
      return
    }
    const text = doc.string(pattern)
    const compiled = regexCompile(text, "")
    if (compiled.isErr()) {
      c.refuse(at, `\`nish/regex\` refuses the pattern: ${compiled.error}`)
      return
    }
    c.add("pattern", text, at)
  }
  const format = doc.get(c.source, "format")
  if (format >= 0 && c.format.length === 0 && doc.kind(format) === JSON_VALUE_STRING) {
    const name = doc.string(format)
    const at = pointerTo(c.pointer, "format")
    if (jsonFormatId(name) < 0) {
      c.refuse(
        at,
        `no check for the format ${doc.stringify(format)}; --formats-as-tags keeps every format as a tag`
      )
      return
    }
    c.add("format", name, at)
  }
}

/** Reads the `enum` value at `x` into `values`, or refuses it at `at`. */
const readValue = (c: SchemaConstraints, doc: JsonDocument, x: i32, key: string, at: string): void => {
  const type = valueType(doc, x)
  // The caller takes `null` out of a nullable type's values before any other reader sees it.
  if (type === "null") {
    return
  }
  if (type !== c.base) {
    c.refuse(at, `\`${key}\` holds ${doc.stringify(x)}, which is not a \`${c.base}\``)
    return
  }
  const value = c.base === "string" ? doc.string(x) : integerAbove(doc.numberText(x), false)
  if (c.base === "integer" && (!integerHolds("i64", value) || !literalHolds(value))) {
    c.refuse(at, `\`${key}\` holds ${value}, which is past the 2^63 - 1 the constraint may be`)
    return
  }
  for (const had of c.values) {
    if (had === value) {
      return
    }
  }
  c.values.push(value)
}

/** Whether the `enum` at `x` is both booleans, which is the type itself. */
const everyBoolean = (doc: JsonDocument, x: i32): boolean => {
  let seen = 0
  for (let i = 0; i < doc.length(x); i++) {
    const value = doc.at(x, i)
    const kind = doc.kind(value)
    if (kind === JSON_VALUE_BOOLEAN) {
      seen = seen | (doc.boolean(value) ? 1 : 2)
    } else if (kind !== JSON_VALUE_NULL) {
      return false
    }
  }
  return seen === 3
}

const CONST_NOT_LISTED: string = "`const` is not one of `enum`, so no value is valid"

/** Reads `enum` and `const` as one list of values. */
const readValues = (c: SchemaConstraints, doc: JsonDocument, nullable: boolean): void => {
  const list = doc.get(c.source, "enum")
  const one = doc.get(c.source, "const")
  if (list < 0 && one < 0) {
    return
  }
  const listAt = pointerTo(c.pointer, "enum")
  const oneAt = pointerTo(c.pointer, "const")
  const key = one >= 0 ? "const" : "enum"
  const at = one >= 0 ? oneAt : listAt
  if (list >= 0 && doc.kind(list) !== JSON_VALUE_ARRAY) {
    c.refuse(listAt, "`enum` is not an array")
    return
  }
  if (list >= 0 && doc.length(list) === 0) {
    c.refuse(listAt, "`enum` is empty, which no value matches")
    return
  }
  if (c.base === "boolean" && one < 0 && everyBoolean(doc, list)) {
    return
  }
  if (c.base !== "string" && c.base !== "integer") {
    const hint = c.base === "number" ? "; write `type: integer` when every value is one" : ""
    c.refuse(at, `\`${key}\` on ${nounWithArticle(c.base)} schema has no typed-JSON form${hint}`)
    return
  }
  const listed = list >= 0 && listsNull(doc, c.source, "enum")
  const constNull = one >= 0 && doc.kind(one) === JSON_VALUE_NULL
  // Beside a `const` of another value, a `null` in `enum` is one no field value matches.
  if (!nullable && (constNull || (one < 0 && listed))) {
    c.refuse(
      at,
      constNull && list >= 0 && !listed
        ? CONST_NOT_LISTED
        : `\`${key}\` holds \`null\`, which the type does not`
    )
    return
  }
  if (nullable && c.base === "integer") {
    c.refuse(at, `\`${key}\` on a nullable integer has no typed-JSON form`)
    return
  }
  for (let i = 0; i < doc.length(list); i++) {
    readValue(c, doc, doc.at(list, i), "enum", `${listAt}/${i}`)
  }
  if (one >= 0) {
    const candidates = c.values
    c.values = []
    readValue(c, doc, one, "const", oneAt)
    // A `null` leaves nothing here, which the refusal below says.
    let found = list < 0 || c.values.length === 0
    for (const value of candidates) {
      if (c.values.length > 0 && value === c.values[0]) {
        found = true
      }
    }
    if (!found) {
      c.refuse(oneAt, CONST_NOT_LISTED)
    }
  }
  if (c.values.length === 0) {
    c.refuse(at, `\`${key}\` leaves no value but \`null\``)
  }
}

/**
 * Whether the `x-nish` `type` `hint` may type the schema of `c` at all; refuses
 * one that would accept a value the schema refuses.
 */
const hintFits = (c: SchemaConstraints, hint: string, nullable: boolean): boolean => {
  if (hint === "JsonNumber") {
    if (c.values.length > 0) {
      refuseHint(c, hint, "takes no `enum` or `const`, so the values would go unchecked")
    }
  } else if (nullable) {
    refuseHint(c, hint, "has no nullable form: typed JSON holds a nullable number only as a `JsonNumber`")
  } else if (c.base === "integer" && hint === "f64") {
    refuseHint(c, hint, "holds a fraction, which an `integer` schema refuses; use an integer type")
  } else if (c.base === "number" && hint !== "f64") {
    refuseHint(c, hint, "holds no fraction, which a `number` schema allows; use `f64` or `JsonNumber`")
  }
  return c.problem.length === 0
}

/**
 * The constraints of the schema at `v`, whose type is `base`. `element` is an
 * array's element type as text, `exact` whether a number keeps its text,
 * `tags` whether `format` is only a tag, and `hint` the `x-nish` `type` of an
 * `integer` or `number` schema, or "".
 */
export const readConstraints = (
  doc: JsonDocument,
  v: i32,
  pointer: string,
  base: string,
  element: string,
  nullable: boolean,
  exact: boolean,
  tags: boolean,
  hint: string
): SchemaConstraints => {
  const c = new SchemaConstraints()
  c.source = v
  c.pointer = pointer
  c.base = base
  c.holds = base
  const format = doc.get(v, "format")
  if (format >= 0 && doc.kind(format) !== JSON_VALUE_STRING) {
    c.refuse(pointerTo(pointer, "format"), "`format` is not a string")
    return c
  }
  if (format >= 0 && tags) {
    c.format = doc.string(format)
    if (c.format.length === 0) {
      c.refuse(pointerTo(pointer, "format"), "an empty `format` names no format to keep as a tag")
      return c
    }
  }
  const unfit = firstUnfit(doc, v, base, tags)
  if (unfit.length > 0) {
    const why = unfit.endsWith("Properties") && base === "object" ? " with named properties" : ""
    const advice =
      unfit === "format" && base !== "object" ? "; --formats-as-tags keeps a field's `format` as a tag" : ""
    c.refuse(
      pointerTo(pointer, unfit),
      `\`${unfit}\` on ${nounWithArticle(base)} schema${why} has no typed-JSON form${advice}`
    )
    return c
  }
  readValues(c, doc, nullable)
  if (hint.length > 0 && !hintFits(c, hint, nullable)) {
    return c
  }
  // A hint says which type a number has, so it overrides `--exact-numbers`.
  const asText = nullable || (hint.length > 0 ? hint === "JsonNumber" : exact)
  if (base === "integer") {
    readInteger(c, doc, asText, hint)
  } else if (base === "number") {
    readNumber(c, doc, asText, hint)
  } else if (base === "string") {
    readText(c, doc)
  } else if (base === "array") {
    readCounts(c, doc, "minItems", "maxItems")
    const unique = doc.get(v, "uniqueItems")
    const at = pointerTo(pointer, "uniqueItems")
    if (unique >= 0 && doc.kind(unique) !== JSON_VALUE_BOOLEAN) {
      c.refuse(at, "`uniqueItems` is not a boolean")
    } else if (unique >= 0 && doc.boolean(unique)) {
      if (comparable(element)) {
        c.add("uniqueItems", "true", at)
      } else {
        c.refuse(
          at,
          `\`uniqueItems\` on \`${element}[]\` has no typed-JSON form: its elements are not compared`
        )
      }
    }
  } else {
    readCounts(c, doc, "minProperties", "maxProperties")
  }
  if (c.values.length > 0) {
    const key = doc.get(v, "const") >= 0 ? "const" : "enum"
    let met = false
    for (const value of c.values) {
      met = met || brokenLimit(c, value) === null
    }
    if (!met) {
      c.refuse(pointerTo(pointer, key), `no value of \`${key}\` meets the other keywords`)
    }
    c.add("enum", "", pointerTo(pointer, key))
  }
  return c
}

/** Whether the limit `l` of `c` refuses `value`, or an array or map of `count`. */
const breaks = (c: SchemaConstraints, l: SchemaLimit, value: string, count: i32): boolean => {
  const key = l.key
  if (key === "enum") {
    for (const one of c.values) {
      if (one === value) {
        return false
      }
    }
    return true
  }
  if (key === "minimum") {
    return jsonNumberCompare(value, l.value) < 0
  }
  if (key === "maximum") {
    return jsonNumberCompare(value, l.value) > 0
  }
  if (key === "exclusiveMinimum") {
    return jsonNumberCompare(value, l.value) <= 0
  }
  if (key === "exclusiveMaximum") {
    return jsonNumberCompare(value, l.value) >= 0
  }
  if (key === "multipleOf") {
    return jsonNumberMultipleOf(value, l.value) !== 1
  }
  if (key === "minLength" || key === "minItems" || key === "minProperties") {
    return count < parseInt(l.value)
  }
  if (key === "maxLength" || key === "maxItems" || key === "maxProperties") {
    return count > parseInt(l.value)
  }
  if (key === "pattern") {
    const compiled = regexCompile(l.value, "")
    return compiled.isErr() || !compiled.value.test(value)
  }
  if (key === "format") {
    return jsonFormatCheck(jsonFormatId(l.value), value) !== 1
  }
  // `uniqueItems`: the only array the class writes is the empty one.
  return false
}

/**
 * The first limit `value` breaks, or null when it meets them all. `value` is
 * a string, or a number's text; an array or map is empty.
 */
export const brokenLimit = (c: SchemaConstraints, value: string): SchemaLimit | null => {
  const count = c.base === "string" ? codePointLength(value) : 0
  for (const l of c.limits) {
    if (breaks(c, l, value, count)) {
      return l
    }
  }
  return null
}

/** `limit` as the reason a value is not valid: `minLength 3`. */
export const limitText = (c: SchemaConstraints, limit: SchemaLimit): string => {
  const out = new StringBuilder()
  out.add(limit.key)
  out.addChar(32)
  addLimitValue(out, c, limit)
  return out.toText()
}

/** Whether the field type of `c` holds the number `value` exactly. */
const typeHolds = (c: SchemaConstraints, value: string): boolean => {
  if (c.holds === "f64") {
    return exactDouble(value)
  }
  // The class has no way to write a JsonNumber but its empty one, which is 0.
  return c.holds === "JsonNumber" ? value === "0" : integerHolds(c.holds, value)
}

/**
 * The type's zero moved to the nearest value `c` allows (§5.1), or null when
 * none of the moves lands on one.
 */
export const nudgedZero = (c: SchemaConstraints): string | null => {
  const tries: string[] = []
  const number = isNumberBase(c.base)
  if (c.base === "string") {
    tries.push("")
    for (const l of c.limits) {
      if (l.key === "minLength" && l.value.length <= 4) {
        const pad = Math.min(PAD_MAX, parseInt(l.value))
        tries.push(repeatString("a", pad))
      }
    }
  } else if (number) {
    let step = ""
    tries.push("0")
    for (const l of c.limits) {
      if (l.key === "minimum" || l.key === "maximum") {
        tries.push(l.value)
      } else if (l.key === "exclusiveMinimum") {
        tries.push(integerAbove(l.value, true))
      } else if (l.key === "exclusiveMaximum") {
        tries.push(integerBelow(l.value, true))
      } else if (l.key === "multipleOf") {
        step = l.value
      }
    }
    const given = tries.length
    for (let i = 0; i < given && i < tries.length; i++) {
      addMultiplesNear(tries, tries[i], step)
    }
  } else {
    tries.push("")
  }
  for (const value of tries) {
    if (brokenLimit(c, value) === null && (!number || typeHolds(c, value))) {
      return value
    }
  }
  return null
}

/** Writes the TypeScript literal of `limit`'s value. */
const addLimitValue = (out: StringBuilder, c: SchemaConstraints, limit: SchemaLimit): void => {
  if (limit.key === "enum") {
    out.add("[")
    for (let i = 0; i < c.values.length; i++) {
      if (i > 0) {
        out.add(", ")
      }
      if (c.base === "string") {
        addJsonQuoted(out, c.values[i])
      } else {
        out.add(c.values[i])
      }
    }
    out.add("]")
  } else if (limit.key === "pattern" || limit.key === "format") {
    addJsonQuoted(out, limit.value)
  } else {
    out.add(limit.value)
  }
}

/** Writes `c`'s entry in a `constraints` literal: `{ minLength: 1, maxLength: 9 }`. */
export const addLimits = (out: StringBuilder, c: SchemaConstraints): void => {
  out.add("{ ")
  for (let i = 0; i < c.limits.length; i++) {
    if (i > 0) {
      out.add(", ")
    }
    out.add(c.limits[i].key)
    out.add(": ")
    addLimitValue(out, c, c.limits[i])
  }
  out.add(" }")
}
