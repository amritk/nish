/**
 * `nish/json-schema` — JSON Schema draft-04, draft-06, draft-07, 2019-09 and
 * 2020-12, for a schema that is only known when the program runs: compile a
 * schema held in a `JsonDocument`, then check any value of any `JsonDocument`
 * against it.
 *
 *     import { SCHEMA_VALID, SchemaCompiler } from "nish/json-schema"
 *
 *     const doc = new JsonDocument(new JsonLimits())
 *     const compiled = new SchemaCompiler().compile(doc, doc.parseText('{"type":"object","required":["id"]}'))
 *     if (compiled.isErr()) {
 *       return 1                                  // the schema itself is wrong: compiled.error says where
 *     }
 *     const value = new JsonDocument(new JsonLimits())
 *     const r = compiled.value.validate(value, value.parseText("{}"))
 *     r.state === SCHEMA_VALID                    // false
 *     r.errors[0].keyword                         // "required"
 *     r.errors[0].params                          // {"missingProperty":"id"}
 *
 * For a shape known when the program is written, a class and `JSON.parse<T>`
 * read it in one pass and need no schema.
 *
 * **Three answers.** A value is valid, or invalid with its errors, or the
 * question could not be answered (`SCHEMA_UNUSABLE`, with `reason`): a limit
 * below was reached, or a number is too large to compare exactly. The third is
 * neither a pass nor a fail, so a caller that only tests for
 * `SCHEMA_INVALID` lets it through: test for `SCHEMA_VALID`.
 *
 * **Dialects.** A schema is read under one dialect from its root to its last
 * subschema: the one `setDialect` names, or else the one the root's `$schema`
 * names, or else draft-07. Unless `setDialect` named one, a `$schema` this
 * module does not know is an error of `compile`. A resource `addResource` gave
 * is read under the dialect its own root's `$schema` names, and under the
 * schema's where it names none. A `$schema` below a root is not read, and
 * neither is `$vocabulary`.
 *
 * The dialect decides which keywords there are, and what a few of them mean:
 * before 2019-09 a `$ref` hides the keywords beside it; before 2020-12
 * `items` may be an array, with `additionalItems` behind it; and draft-04 has
 * `id` for `$id`, a boolean `exclusiveMaximum` and `exclusiveMinimum`, and an
 * `integer` that `1.0` is not. Three things are read in every dialect, the
 * drafts without them included: a schema that is `true` or `false`,
 * `dependencies` and `definitions`.
 *
 * **What is read.** Every applicator and assertion keyword of the dialect.
 * `format` is an annotation until `setAssertFormats(true)`; a format
 * `nish/json-format` does not know is ignored, and so is an unknown keyword.
 *
 * **Other documents.** Nothing here opens a file or a connection. A reference
 * to a document the compiler does not hold is an error of `compile`, and
 * `missing()` then lists the absolute URI of each one. Load them by any means,
 * give each to `addResource`, and compile again, because what was added may
 * name more. The compiler keeps the documents, so each needs one of its own:
 *
 *     let compiled = compiler.compile(doc, root)
 *     while (compiled.isErr() && compiler.missing().length > 0) {
 *       for (const uri of compiler.missing()) {
 *         const other = new JsonDocument(new JsonLimits())
 *         if (!compiler.addResource(uri, other, load(uri, other))) {   // `load` is yours
 *           return 1                            // it could not be loaded, so the schema cannot be used
 *         }
 *       }
 *       compiled = compiler.compile(doc, root)
 *     }
 *
 * `nish/json-schema-file` is that loop for schemas in files.
 *
 * **Patterns.** `pattern` and the keys of `patternProperties` are read by
 * `nish/regex`, which has no lookaround and no backreference: a schema that
 * uses one does not compile, and the error has the pattern's pointer.
 * `setPatternSource` gives a function that rewrites each pattern first, for
 * schemas written for another engine.
 *
 * **Errors.** `validate` stops at the first failure unless the compiler was
 * told `setAllErrors(true)`. Even then `anyOf`, `oneOf` and `propertyNames`
 * add their own error after the errors of the subschemas that caused it, and so
 * do an `if` and a `contains` below one of them, so `errors` can hold more than
 * one.
 *
 * **Limits.** Neither a schema nor a value can make a call run without end.
 * A `$ref` cycle that never reaches a smaller value is refused by `compile`.
 * `validate` gives up at `JSON_SCHEMA_MAX_DEPTH` nested subschemas, and when
 * the work `setMaxWork` allows is spent: a step is one keyword, member or
 * item, and text, numbers, patterns and comparisons are charged by their
 * size. It also gives up where `propertyNames` meets a member name of more
 * than `JSON_SCHEMA_MAX_NAME_BYTES` bytes. `compile` refuses a schema past
 * `JSON_SCHEMA_MAX_NODES`, `JSON_SCHEMA_MAX_RESOURCES`, `JSON_SCHEMA_MAX_PATTERN_BYTES`,
 * `JSON_SCHEMA_MAX_DISTINCT_PATTERNS`, `JSON_SCHEMA_MAX_ROUNDS` or
 * `JSON_SCHEMA_COMPILE_WORK`. Nothing recurses.
 */

import { isDigitCode } from "nish/atoms/ascii"
import { jsonEqual, jsonEqualCanonical, jsonEqualFirstDuplicate } from "nish/json-equal"
import { JSON_FORMAT_INVALID, JSON_FORMAT_REGEX, jsonFormatCheck, jsonFormatId } from "nish/json-format"
import {
  JsonNumberParts,
  JsonNumberString,
  jsonNumberCompare,
  jsonNumberDivide,
  jsonNumberDivideSteps,
} from "nish/json-number"
import { isJsonPointer, isRelativeJsonPointer, jsonPointerEscape, jsonPointerParse } from "nish/json-pointer"
import { JSON_DEFAULT_MAX_STRING_BYTES, JsonLimits } from "nish/json-tokenizer"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NONE,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
  JsonValue,
} from "nish/json-value"
import { JSON_WRITE_FULL, JSON_WRITE_OK, JsonWriter, jsonStringifyString } from "nish/json"
import { URL_DECODE_ALLOW_NUL, Url, urlDecode, urlParse, urlResolve, urlSerialize } from "nish/net/url"
import { Regex, regexCompile } from "nish/regex"
import { codePointLength, split } from "nish/text"

/** `SchemaResult.state`: the value satisfies the schema. */
export const SCHEMA_VALID: i32 = 1
/** `SchemaResult.state`: the value does not satisfy the schema; `errors` says why. */
export const SCHEMA_INVALID: i32 = 0
/** `SchemaResult.state`: the question was not answered; `reason` says why. */
export const SCHEMA_UNUSABLE: i32 = -1

/** `setDialect`: the root's `$schema` names the dialect, and a root without one is read as draft-07. */
export const SCHEMA_DIALECT_AUTO: i32 = 0
/** `setDialect`: draft-04. */
export const SCHEMA_DRAFT_04: i32 = 4
/** `setDialect`: draft-06. */
export const SCHEMA_DRAFT_06: i32 = 6
/** `setDialect`: draft-07. */
export const SCHEMA_DRAFT_07: i32 = 7
/** `setDialect`: draft 2019-09. */
export const SCHEMA_DRAFT_2019_09: i32 = 2019
/** `setDialect`: draft 2020-12. */
export const SCHEMA_DRAFT_2020_12: i32 = 2020

/** The most subschemas `validate` holds open at once. */
export const JSON_SCHEMA_MAX_DEPTH: i32 = 4096
/** The steps one `validate` may take, unless `setMaxWork` says otherwise. */
export const JSON_SCHEMA_MAX_WORK: i64 = 16777216
/** The longest member name `propertyNames` checks, 1,048,576 bytes: the longest a `JsonDocument` parses under the default `JsonLimits`. */
export const JSON_SCHEMA_MAX_NAME_BYTES: i32 = JSON_DEFAULT_MAX_STRING_BYTES
/** The most subschemas one schema may hold. */
export const JSON_SCHEMA_MAX_NODES: i32 = 100000
/** The most schema resources (a root, or a subschema with an `$id`) in one schema. */
export const JSON_SCHEMA_MAX_RESOURCES: i32 = 4096
/**
 * The most memory in bytes, by an estimate made from their text, that the
 * distinct patterns of one schema may take together: what each compiles to, and
 * the table its searches build as they meet new text. It is an estimate, and it
 * covers the patterns only, so a process that compiles schemas from strangers
 * should have a memory limit of its own.
 */
export const JSON_SCHEMA_MAX_PATTERN_BYTES: i32 = 475000000
/** The most distinct patterns one schema may hold. */
export const JSON_SCHEMA_MAX_DISTINCT_PATTERNS: i32 = 128
/**
 * The longest chain of references each found only through the one before,
 * outside the places a keyword puts a subschema or in another resource that
 * `addResource` gave.
 */
export const JSON_SCHEMA_MAX_ROUNDS: i32 = 1024
/**
 * The steps one `compile` may take over what can cost more than one reading
 * of the schema: `$id`s and references, whose cost can be the number of them
 * times the length of a base URI or of an object, the values of `const` and
 * `enum`, and the `\p{…}` of patterns.
 */
export const JSON_SCHEMA_COMPILE_WORK: i64 = 16777216

/**
 * The keywords, in the order their numbers below count; a number is also the
 * kind of the operation the keyword compiles to, and `advance` tells by its
 * range what kind of value an operation reads. The order the operations run in
 * is that of `read`, which is ajv's.
 */
const JSON_SCHEMA_KEYWORDS: string =
  "false schema,type,maximum,minimum,exclusiveMaximum,exclusiveMinimum,multipleOf,maxLength,minLength,pattern,format,$dynamicRef,$recursiveRef,$ref,const,enum,not,anyOf,oneOf,allOf,if,maxItems,minItems,prefixItems,additionalItems,items,contains,uniqueItems,unevaluatedItems,maxProperties,minProperties,required,propertyNames,additionalProperties,properties,patternProperties,dependencies,dependentRequired,dependentSchemas,unevaluatedProperties,then,else,minContains,maxContains,$defs,definitions,contentSchema,$id,id,$anchor,$dynamicAnchor,$recursiveAnchor"

const JSON_SCHEMA_FALSE: i32 = 0
const JSON_SCHEMA_TYPE: i32 = 1
const JSON_SCHEMA_MAXIMUM: i32 = 2
const JSON_SCHEMA_MINIMUM: i32 = 3
const JSON_SCHEMA_EXCLUSIVE_MAXIMUM: i32 = 4
const JSON_SCHEMA_EXCLUSIVE_MINIMUM: i32 = 5
const JSON_SCHEMA_MULTIPLE_OF: i32 = 6
const JSON_SCHEMA_MAX_LENGTH: i32 = 7
const JSON_SCHEMA_MIN_LENGTH: i32 = 8
const JSON_SCHEMA_PATTERN: i32 = 9
const JSON_SCHEMA_FORMAT: i32 = 10
const JSON_SCHEMA_DYNAMIC_REF: i32 = 11
const JSON_SCHEMA_RECURSIVE_REF: i32 = 12
const JSON_SCHEMA_REF: i32 = 13
const JSON_SCHEMA_CONST: i32 = 14
const JSON_SCHEMA_ENUM: i32 = 15
const JSON_SCHEMA_NOT: i32 = 16
const JSON_SCHEMA_ANY_OF: i32 = 17
const JSON_SCHEMA_ONE_OF: i32 = 18
const JSON_SCHEMA_ALL_OF: i32 = 19
const JSON_SCHEMA_IF: i32 = 20
const JSON_SCHEMA_MAX_ITEMS: i32 = 21
const JSON_SCHEMA_MIN_ITEMS: i32 = 22
const JSON_SCHEMA_PREFIX_ITEMS: i32 = 23
const JSON_SCHEMA_ADDITIONAL_ITEMS: i32 = 24
const JSON_SCHEMA_ITEMS: i32 = 25
const JSON_SCHEMA_CONTAINS: i32 = 26
const JSON_SCHEMA_UNIQUE_ITEMS: i32 = 27
const JSON_SCHEMA_UNEVALUATED_ITEMS: i32 = 28
const JSON_SCHEMA_MAX_PROPERTIES: i32 = 29
const JSON_SCHEMA_MIN_PROPERTIES: i32 = 30
const JSON_SCHEMA_REQUIRED: i32 = 31
const JSON_SCHEMA_PROPERTY_NAMES: i32 = 32
const JSON_SCHEMA_ADDITIONAL_PROPERTIES: i32 = 33
const JSON_SCHEMA_PROPERTIES: i32 = 34
const JSON_SCHEMA_PATTERN_PROPERTIES: i32 = 35
const JSON_SCHEMA_DEPENDENCIES: i32 = 36
const JSON_SCHEMA_DEPENDENT_REQUIRED: i32 = 37
const JSON_SCHEMA_DEPENDENT_SCHEMAS: i32 = 38
const JSON_SCHEMA_UNEVALUATED_PROPERTIES: i32 = 39
const JSON_SCHEMA_THEN: i32 = 40
const JSON_SCHEMA_ELSE: i32 = 41
const JSON_SCHEMA_MIN_CONTAINS: i32 = 42
const JSON_SCHEMA_MAX_CONTAINS: i32 = 43
const JSON_SCHEMA_DEFS: i32 = 44
const JSON_SCHEMA_DEFINITIONS: i32 = 45
const JSON_SCHEMA_CONTENT_SCHEMA: i32 = 46
const JSON_SCHEMA_ID: i32 = 47
const JSON_SCHEMA_OLD_ID: i32 = 48
const JSON_SCHEMA_ANCHOR: i32 = 49
const JSON_SCHEMA_DYNAMIC_ANCHOR: i32 = 50
const JSON_SCHEMA_RECURSIVE_ANCHOR: i32 = 51
const JSON_SCHEMA_KEYWORD_COUNT: i32 = 52

/** The names `type` takes, in the order of the bits of its mask: a value's kind less one, then `integer`. */
const JSON_SCHEMA_TYPES: string = "null,boolean,number,string,array,object,integer"
/** The bit of `integer` in a type mask. */
const JSON_SCHEMA_INTEGER: i32 = 64

/** The most steps a limit may name, so that adding to a count never wraps. */
const JSON_SCHEMA_WORK_CEILING: i64 = 1152921504606846976

/** The largest `i32`, which every size here saturates at. */
const JSON_SCHEMA_MOST: i32 = 2147483647

/** The base URI of a schema that gives none, so a relative `$id` or `$ref` has one to resolve against. */
const JSON_SCHEMA_BASE: string = "json-schema:///"

/** A frame's reach: its value is its parent's own value. */
const JSON_SCHEMA_IN_PLACE: i32 = -1
/** A frame's reach: its value is the name of a member of its parent's value. */
const JSON_SCHEMA_BY_NAME: i32 = -2

/** Frame flag: a failure here is a branch taken, so no error is recorded and the first one ends the frame. */
const JSON_SCHEMA_QUIET: i32 = 1
/** Frame flag: an `unevaluated*` keyword will ask which children were evaluated. */
const JSON_SCHEMA_TRACK: i32 = 2
/** Frame flag: the subschema has failed. */
const JSON_SCHEMA_FAILED: i32 = 4
/** Frame flag: the subschema is one of the choices of `anyOf`, `oneOf`, `contains` or `propertyNames`, or below one. */
const JSON_SCHEMA_CHOICE: i32 = 8
/** Frame flag: `type` failed, and the frame ends after the keywords for a value of any kind. */
const JSON_SCHEMA_ENDING: i32 = 16

/** The numbers a suspended frame takes on the stack. */
const JSON_SCHEMA_FRAME: i32 = 9

/** `a[i]`, and `-1` outside the array, which no caller asks for. */
const cell = (a: i32[], i: i32): i32 => (i >= 0 && i < toI32(a.length) ? a[i] : -1)

/** `a[i]`, and `""` outside the array. */
const textAt = (a: string[], i: i32): string => (i >= 0 && i < toI32(a.length) ? a[i] : "")

/** Set `a[i]`, which must be inside the array. */
const putCell = (a: i32[], i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = v
  }
}

/** Take the last number off `a`. */
const popCell = (a: i32[]): i32 => {
  const last: i32 = toI32(a.length) - 1
  if (last < 0) {
    return -1
  }
  const v: i32 = a[last]
  cutTo(a, last)
  return v
}

/** Whether `kind` is one of the two `unevaluated*` keywords. */
const isUnevaluated = (kind: i32): boolean =>
  kind === JSON_SCHEMA_UNEVALUATED_ITEMS || kind === JSON_SCHEMA_UNEVALUATED_PROPERTIES

/** Whether `kind` is a keyword for a value of any kind, `type` apart. */
const isGeneral = (kind: i32): boolean => kind >= JSON_SCHEMA_DYNAMIC_REF && kind <= JSON_SCHEMA_IF

/** Whether `kind` applies a run of subschemas, to the value or to its members or items, each of which has to pass. */
const eachPasses = (kind: i32): boolean =>
  isUnevaluated(kind) ||
  kind === JSON_SCHEMA_ALL_OF ||
  kind === JSON_SCHEMA_ADDITIONAL_ITEMS ||
  kind === JSON_SCHEMA_DEPENDENT_SCHEMAS ||
  kind === JSON_SCHEMA_PREFIX_ITEMS ||
  kind === JSON_SCHEMA_ITEMS ||
  (kind >= JSON_SCHEMA_ADDITIONAL_PROPERTIES && kind <= JSON_SCHEMA_PATTERN_PROPERTIES)

/** One less than `n`, and `0` for `0`: the index of the step before step `n`. */
const below = (n: i32): i32 => (n > 0 ? n - 1 : 0)

/** The `reach` that says label `n`, and the label a `reach` says: `-3 - n` is its own inverse. */
const reachLabel = (n: i32): i32 => (n > 1000000000 || n < -1000000000 ? 0 : -3 - n)

/** Drop what `a` holds past its first `n`. */
const cutTo = <T>(a: T[], n: i32): void => {
  while (toI32(a.length) > n && a.length > 0) {
    a.pop()
  }
}

/** `n` as a size: `0` below zero, and held at the largest `i32`. */
const heldSize = (n: i64): i32 => {
  if (n < 0) {
    return 0
  }
  return n > toI64(JSON_SCHEMA_MOST) ? JSON_SCHEMA_MOST : toI32(n)
}

/** `a + b` for two sizes, held at the largest `i32`. */
const addSizes = (a: i32, b: i32): i32 => heldSize(toI64(a) + toI64(b))

/** `work` and `n` steps more. A count stops soon after a limit of at most 2^60, so it never wraps. */
const spend = (work: u64, n: i32): u64 => (n > 0 ? work + toU64(n) : work)

/** `a * b` for two sizes, held at the largest `i32`. */
const timesSizes = (a: i32, b: i32): i32 => heldSize(toI64(a) * toI64(b))

/** What reading `n` units of text, or looking through `n` members, is charged. */
const readingCost = (n: i32): i32 => (n > 0 ? n / 8 + 1 : 1)

/** What looking for `name` in `n` members is charged: each of them, and the text each can share with it. */
const searchCost = (n: i32, name: string): i32 => readingCost(timesSizes(n, readingCost(toI32(name.length))))

/** The bit of kind `kind` of `nish/json-value`, from `1` up, in a `type` mask. */
const kindBit = (kind: i32): i32 => (kind > 0 ? toI32(1) << (kind - 1) : 0)

/** Two numbers as one key: `hi` above, `lo` in the low half. */
const pairKey = (hi: i32, lo: i32): i64 => (toI64(hi) << 32) | toI64(lo)

/** The unit at `i`, or `-1` past the end. */
const unitAt = (s: string, i: i32): i32 => (i >= 0 && i < toI32(s.length) ? toI32(s.charCodeAt(i)) : -1)

/** `s` from `from` up to `to`, with both held inside it. */
const sliceOf = (s: string, from: i32, to: i32): string => {
  const n: i32 = toI32(s.length)
  const end: i32 = to < n ? to : n
  return from >= 0 && from <= end ? s.substring(from, end) : ""
}

/** The fragment of the reference `text`, whose `#` is at `hash` or nowhere with `-1`, decoded; `null` when it cannot be. */
const fragmentOf = (text: string, hash: i32): string | null =>
  urlDecode(hash < 0 ? "" : sliceOf(text, addSizes(hash, 1), toI32(text.length)), URL_DECODE_ALLOW_NUL)

/** Whether `c` is an ASCII letter. */
const isLetter = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

/**
 * The reference `ref`, which has no fragment, resolved against the absolute
 * URI `base`, or `null` when it is not a URI reference.
 */
const resolveUri = (base: string, ref: string): string | null => {
  const from: Url | null = urlParse(base)
  const to: Url | null = from === null ? null : urlResolve(from, ref)
  return to === null ? null : urlSerialize(to)
}

/**
 * `uri` as a resource is known by it: absolute, and without the empty fragment
 * it may end in. `null` when it is not a URI or has another fragment.
 */
const resourceUri = (uri: string): string | null => {
  const n: i32 = toI32(uri.length)
  const hash: i32 = toI32(uri.indexOf("#"))
  if (hash >= 0 && hash < n - 1) {
    return null
  }
  return resolveUri(JSON_SCHEMA_BASE, hash < 0 ? uri : sliceOf(uri, 0, hash))
}

/** The first dialect that has keyword `kind`. */
const firstDialect = (kind: i32): i32 => {
  switch (kind) {
    case JSON_SCHEMA_CONST:
    case JSON_SCHEMA_CONTAINS:
    case JSON_SCHEMA_PROPERTY_NAMES:
    case JSON_SCHEMA_ID:
      return SCHEMA_DRAFT_06
    case JSON_SCHEMA_IF:
    case JSON_SCHEMA_THEN:
    case JSON_SCHEMA_ELSE:
      return SCHEMA_DRAFT_07
    case JSON_SCHEMA_RECURSIVE_REF:
    case JSON_SCHEMA_RECURSIVE_ANCHOR:
    case JSON_SCHEMA_DEFS:
    case JSON_SCHEMA_ANCHOR:
    case JSON_SCHEMA_DEPENDENT_REQUIRED:
    case JSON_SCHEMA_DEPENDENT_SCHEMAS:
    case JSON_SCHEMA_UNEVALUATED_ITEMS:
    case JSON_SCHEMA_UNEVALUATED_PROPERTIES:
    case JSON_SCHEMA_MIN_CONTAINS:
    case JSON_SCHEMA_MAX_CONTAINS:
    case JSON_SCHEMA_CONTENT_SCHEMA:
      return SCHEMA_DRAFT_2019_09
    case JSON_SCHEMA_PREFIX_ITEMS:
    case JSON_SCHEMA_DYNAMIC_REF:
    case JSON_SCHEMA_DYNAMIC_ANCHOR:
      return SCHEMA_DRAFT_2020_12
    default:
      return SCHEMA_DRAFT_04
  }
}

/** The last dialect that has keyword `kind`. */
const lastDialect = (kind: i32): i32 => {
  switch (kind) {
    case JSON_SCHEMA_OLD_ID:
      return SCHEMA_DRAFT_04
    case JSON_SCHEMA_RECURSIVE_REF:
    case JSON_SCHEMA_RECURSIVE_ANCHOR:
    case JSON_SCHEMA_ADDITIONAL_ITEMS:
      return SCHEMA_DRAFT_2019_09
    default:
      return SCHEMA_DRAFT_2020_12
  }
}

/**
 * The dialect a `$schema` names, or `-1` for one this module does not know. An
 * empty fragment at its end, and `http` against `https`, make no difference.
 */
const dialectNamed = (uri: string): i32 => {
  const n: i32 = toI32(uri.length)
  const bare: string = unitAt(uri, n - 1) === 35 ? sliceOf(uri, 0, n - 1) : uri
  const name: string = bare.startsWith("https:") ? `http:${sliceOf(bare, 6, toI32(bare.length))}` : bare
  if (name === "http://json-schema.org/draft-04/schema") {
    return SCHEMA_DRAFT_04
  }
  if (name === "http://json-schema.org/draft-06/schema") {
    return SCHEMA_DRAFT_06
  }
  if (name === "http://json-schema.org/draft-07/schema") {
    return SCHEMA_DRAFT_07
  }
  if (name === "http://json-schema.org/draft/2019-09/schema") {
    return SCHEMA_DRAFT_2019_09
  }
  if (name === "http://json-schema.org/draft/2020-12/schema") {
    return SCHEMA_DRAFT_2020_12
  }
  return -1
}

/**
 * The dialect the schema `root` names in its `$schema`, `otherwise` without
 * one, or why `compile` refuses it. `path` is the root's schema path.
 */
const dialectOf = (doc: JsonDocument, root: JsonValue, path: string, otherwise: i32): Result<i32, string> => {
  const named: i32 = doc.get(root, "$schema")
  if (named < 0) {
    return Ok(otherwise)
  }
  if (doc.kind(named) !== JSON_VALUE_STRING) {
    return Err(`${path}/$schema: must be a string`)
  }
  const uri: string = doc.string(named)
  const dialect: i32 = dialectNamed(uri)
  return dialect < 0
    ? Err(`${path}/$schema: ${jsonStringifyString(uri)} is not a dialect this module knows`)
    : Ok(dialect)
}

/** Whether `dialect` is one of the five this module reads. */
const isDialect = (dialect: i32): boolean =>
  dialect === SCHEMA_DRAFT_04 ||
  dialect === SCHEMA_DRAFT_06 ||
  dialect === SCHEMA_DRAFT_07 ||
  dialect === SCHEMA_DRAFT_2019_09 ||
  dialect === SCHEMA_DRAFT_2020_12

/** Whether a number is written as draft-04's `integer` has to be: without a fraction or an exponent. */
const isWholeText = (text: string): boolean => {
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    const c: i32 = unitAt(text, i)
    if (c === 46 || c === 69 || c === 101) {
      return false
    }
  }
  return true
}

/** What turns a pattern as a schema writes it into the one to compile: a top-level function or an arrow. */
export type PatternSource = (source: string) => string

/**
 * Whether `name` is an anchor: a letter or `_`, then letters, digits, `-`, `_`
 * and `.`. Before 2020-12 a `:` may follow the first too.
 */
const isAnchor = (name: string, colon: boolean): boolean => {
  const first: i32 = unitAt(name, 0)
  if (!isLetter(first) && first !== 95) {
    return false
  }
  for (let i: i32 = 1; i < toI32(name.length); i++) {
    const c: i32 = unitAt(name, i)
    if (!isLetter(c) && !isDigitCode(c) && c !== 45 && c !== 95 && c !== 46 && !(colon && c === 58)) {
      return false
    }
  }
  return true
}

/** The array index a pointer's token spells, or `-1`: decimal digits (`c & 15` is one's value) with no leading zero. */
const tokenIndex = (token: string): i32 => {
  const n: i32 = toI32(token.length)
  if (n === 0 || n > 9 || (n > 1 && unitAt(token, 0) === 48)) {
    return -1
  }
  let value: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    const c: i32 = unitAt(token, i)
    if (!isDigitCode(c)) {
      return -1
    }
    value = addSizes(timesSizes(value, 10), c & 15)
  }
  return value
}

/**
 * About how many instructions `nish/regex` compiles `p` to, from its text
 * alone: a counted repeat multiplies what it repeats, and a class is one, with
 * one more for each 16 units of its text, which its ranges cost to search. It
 * is what a pattern is charged by, before it is compiled and each time it runs,
 * and errs high. A count's digit is its code's low four bits.
 */
const patternSize = (p: string): i32 => {
  const n: i32 = toI32(p.length)
  const outer: i32[] = []
  let total: i32 = 1
  let last: i32 = 0
  let i: i32 = 0
  while (i < n) {
    const c: i32 = unitAt(p, i)
    i++
    if (c === 40) {
      outer.push(total)
      total = 2
      last = 0
    } else if (c === 41) {
      last = total
      total = addSizes(outer.length > 0 ? popCell(outer) : 0, last)
    } else if (c === 42 || c === 43 || c === 63) {
      // A repeat may copy its body once, for the pass that must match.
      total = addSizes(total, addSizes(last, 2))
      last = addSizes(timesSizes(last, 2), 2)
    } else if (c === 124) {
      total = addSizes(total, 2)
      last = 0
    } else if (c === 123) {
      let count: i32 = 0
      let most: i32 = 1
      while (i < n && unitAt(p, i) !== 125) {
        const d: i32 = unitAt(p, i)
        count = isDigitCode(d) ? addSizes(timesSizes(count, 10), d & 15) : 0
        most = count > most ? count : most
        i++
      }
      i = addSizes(i, 1)
      const repeated: i32 = timesSizes(addSizes(last, 1), addSizes(most, 1))
      total = addSizes(total, repeated)
      last = repeated
    } else if (c === 91) {
      const from: i32 = i
      while (i < n && unitAt(p, i) !== 93) {
        i = addSizes(i, unitAt(p, i) === 92 ? 2 : 1)
      }
      const width: i32 = from >= 0 && i > from ? i - from : 0
      last = addSizes(1, width / 16)
      total = addSizes(total, last)
      i = addSizes(i, 1)
    } else {
      last = 1
      if (c === 92) {
        const e: i32 = unitAt(p, i)
        i = addSizes(i, 1)
        if ((e === 112 || e === 80 || e === 117) && unitAt(p, i) === 123) {
          last = 8
          while (i < n && unitAt(p, i) !== 125) {
            i++
          }
          i = addSizes(i, 1)
        }
      }
      total = addSizes(total, last)
    }
  }
  return total
}

/**
 * The capture slots of `p` at each of its instructions, from its text alone: two
 * for the match, two for each group that captures, and one for a repeat of a
 * group, which may match nothing.
 */
const patternSlots = (p: string): i32 => {
  let slots: i32 = 2
  let i: i32 = 0
  let inClass: boolean = false
  while (i < toI32(p.length)) {
    const c: i32 = unitAt(p, i)
    const next: i32 = unitAt(p, addSizes(i, 1))
    if (c === 92) {
      i = addSizes(i, 1)
    } else if (inClass) {
      inClass = c !== 93
    } else if (c === 91) {
      inClass = true
    } else if (c === 40) {
      const after: i32 = unitAt(p, addSizes(i, 3))
      const named: boolean = unitAt(p, addSizes(i, 2)) === 60 && after !== 61 && after !== 33
      slots = next !== 63 || named ? addSizes(slots, 2) : slots
    } else if (c === 41 && (next === 42 || next === 43 || next === 63 || next === 123)) {
      slots = addSizes(slots, 1)
    }
    i = addSizes(i, 1)
  }
  return slots
}

/**
 * The steps a `\p{…}` of a pattern is charged when the pattern is compiled: its
 * class is a table of hundreds of ranges.
 */
const JSON_SCHEMA_PROPERTY_WORK: i32 = 16384

/** The steps the `\p{…}` and `\P{…}` of `p` add to compiling it, which `patternSize` counts by their text. */
const propertyWork = (p: string): i32 => {
  let work: i32 = 0
  let i: i32 = 0
  while (i < toI32(p.length)) {
    const escaped: boolean = unitAt(p, i) === 92
    i = addSizes(i, 1)
    const e: i32 = escaped ? unitAt(p, i) : 0
    i = escaped ? addSizes(i, 1) : i
    work = e === 112 || e === 80 ? addSizes(work, JSON_SCHEMA_PROPERTY_WORK) : work
  }
  return work
}

/** The most bytes the table that the searches of one pattern build was measured to take. */
const JSON_SCHEMA_SEARCH_BYTES: i32 = 3000000

/**
 * About how many bytes `nish/regex` takes to compile `p`, whose `patternSize`
 * is `size`, without `JSON_SCHEMA_SEARCH_BYTES`. The rates are measured, not
 * derived: each instruction with its row of capture slots, and each class with
 * the characters it lists. A class escape is charged as a class, because each
 * one gets its own table.
 */
const patternBytes = (p: string, size: i32): i32 => {
  let bytes: i32 = timesSizes(size, addSizes(280, timesSizes(patternSlots(p), 8)))
  let i: i32 = 0
  let inClass: boolean = false
  while (i < toI32(p.length)) {
    const c: i32 = unitAt(p, i)
    i = addSizes(i, 1)
    if (inClass) {
      bytes = addSizes(bytes, 40)
    }
    if (c === 92) {
      const e: i32 = unitAt(p, i)
      i = addSizes(i, 1)
      if (e === 112 || e === 80) {
        bytes = addSizes(bytes, 48000)
      } else if (e === 100 || e === 68 || e === 115 || e === 83 || e === 119 || e === 87) {
        bytes = addSizes(bytes, inClass ? 600 : 1000)
      }
    } else if (inClass) {
      inClass = c !== 93
    } else if (c === 91) {
      inClass = true
      bytes = addSizes(bytes, 400)
    }
  }
  return bytes
}

/**
 * The steps the text of a `format: "regex"` is charged: its size and its table
 * of capture slots, or a step for each 8 bytes it takes to compile where that is
 * more. The memory is given back when the check returns, so with the default
 * `setMaxWork` one text holds about 134 MB by that estimate at most.
 */
const regexWork = (p: string): i32 => {
  const size: i32 = patternSize(p)
  const work: i32 = addSizes(propertyWork(p), addSizes(size, timesSizes(size, patternSlots(p)) / 8))
  const memory: i32 = patternBytes(p, size) / 8
  return memory > work ? memory : work
}

/** `formatNumber`: a JSON Pointer. */
const JSON_SCHEMA_FORMAT_POINTER: i32 = 100
/** `formatNumber`: a relative JSON Pointer. */
const JSON_SCHEMA_FORMAT_RELATIVE: i32 = 101

/** The number of format `name`: `nish/json-format`'s own, one of the two above, or a negative one for a format not known. */
const formatNumber = (name: string): i32 => {
  if (name === "json-pointer") {
    return JSON_SCHEMA_FORMAT_POINTER
  }
  return name === "relative-json-pointer" ? JSON_SCHEMA_FORMAT_RELATIVE : jsonFormatId(name)
}

/** The JSON Pointer from a schema to the subschema `key` of its keyword `name`. */
const memberToken = (name: string, key: string): string => `/${name}/${jsonPointerEscape(key)}`

/** The JSON Pointer of `tokens` from index `from` on. */
const pointerFrom = (tokens: string[], from: i32): string => {
  const parts: string[] = []
  for (let i: i32 = from; i < toI32(tokens.length); i++) {
    parts.push("/")
    parts.push(jsonPointerEscape(textAt(tokens, i)))
  }
  return parts.join("")
}

/**
 * Whether the exponent of the number `x` is past `JSON_NUMBER_MAX_EXPONENT`,
 * which is a 1 and 15 zeros, as `nish/json-number` finds it: zero has no
 * exponent. It reads the units, so that it allocates nothing.
 */
const isHuge = (doc: JsonDocument, x: i32): boolean => {
  const text: string = doc.numberText(x)
  const n: i32 = toI32(text.length)
  let i: i32 = 0
  let digits: boolean = false
  while (i < n && (unitAt(text, i) | 32) !== 101) {
    const c: i32 = unitAt(text, i)
    digits = digits || (c >= 49 && c <= 57)
    i += 1
  }
  i = addSizes(i, 1)
  if (unitAt(text, i) === 43 || unitAt(text, i) === 45) {
    i = addSizes(i, 1)
  }
  while (unitAt(text, i) === 48) {
    i = addSizes(i, 1)
  }
  const places: i32 = i >= 0 && i < n ? n - i : 0
  let past: boolean = places > 16 || unitAt(text, i) !== 49
  for (let k: i32 = addSizes(i, 1); k < n && !past; k++) {
    past = unitAt(text, k) !== 48
  }
  return digits && places >= 16 && past
}

/**
 * Values and text units of `v` in `doc`, counted until they pass `most`. The
 * count is negative when one of them is a number whose exponent is too large to
 * compare, which `nish/json-equal` would compare by its text.
 */
const measure = (doc: JsonDocument, v: JsonValue, most: i32): i32 => {
  const open: i32[] = [v]
  let size: i32 = 0
  let huge: boolean = false
  while (open.length > 0 && size <= most) {
    const x: i32 = popCell(open)
    const kind: i32 = doc.kind(x)
    size = addSizes(size, 1)
    if (kind === JSON_VALUE_STRING) {
      size = addSizes(size, toI32(doc.string(x).length))
    } else if (kind === JSON_VALUE_NUMBER) {
      size = addSizes(size, toI32(doc.numberText(x).length))
      huge = huge || isHuge(doc, x)
    } else if (kind === JSON_VALUE_ARRAY || kind === JSON_VALUE_OBJECT) {
      const n: i32 = doc.length(x)
      for (let i: i32 = 0; i < n && size <= most; i++) {
        size = addSizes(size, 1)
        if (kind === JSON_VALUE_OBJECT) {
          size = addSizes(size, toI32(doc.keyAt(x, i).length))
        }
        open.push(doc.at(x, i))
      }
    }
  }
  return huge && size > 0 ? 0 - size : size
}

/** The count in what `measure` answered. */
const measuredSize = (size: i32): i32 => (size < 0 ? heldSize(-toI64(size)) : size)

/** One reason a value is invalid, with the fields ajv gives its errors. */
export class SchemaError {
  /**
   * The keyword that failed: `"required"`. A subschema that is `false` reports
   * `"false schema"`, except where its keyword allows no more members or items
   * at all: `additionalProperties`, `unevaluatedProperties`, `additionalItems`,
   * `items` after `prefixItems` and `unevaluatedItems` report themselves, as in
   * ajv.
   */
  keyword: string
  /** The JSON Pointer, in the document checked, of the value that failed; `""` is the value passed in. */
  instancePath: string
  /**
   * `#`, then the JSON Pointer in the schema document of the keyword that
   * failed. After a `$ref` it is the place the reference leads to, so
   * `#/$defs/id/type` and never `#/properties/a/$ref/type`. In a resource
   * `addResource` gave, its URI comes before the `#`.
   */
  schemaPath: string
  /** The keyword's own details, as the text of a JSON object: `{"missingProperty":"id"}`. */
  params: string
  /**
   * The value that failed, in the document checked. For a member name that
   * fails under `propertyNames` it is the object the member is in.
   */
  value: JsonValue

  /**
   * @internal
   * @param keyword - the keyword that failed.
   * @param instancePath - where in the value.
   * @param schemaPath - where in the schema.
   * @param params - a JSON object's text.
   * @param value - the value that failed.
   */
  constructor(keyword: string, instancePath: string, schemaPath: string, params: string, value: JsonValue) {
    this.keyword = keyword
    this.instancePath = instancePath
    this.schemaPath = schemaPath
    this.params = params
    this.value = value
  }

  /**
   * The error in one line, for a log or a person: where, which keyword, and
   * its details. The wording may change; a program reads the fields.
   *
   * @returns the line, without a line end.
   */
  describe(): string {
    const where: string = this.instancePath === "" ? "the value" : this.instancePath
    const details: string = this.params === "{}" ? "" : ` ${this.params}`
    return `${where} fails ${this.keyword}${details} (${this.schemaPath})`
  }
}

/** What `Schema.validate` answers. */
export class SchemaResult {
  /** `SCHEMA_VALID`, `SCHEMA_INVALID` or `SCHEMA_UNUSABLE`. */
  state: i32
  /** Why the question was not answered; `""` unless `state` is `SCHEMA_UNUSABLE`. */
  reason: string
  /** Why the value is invalid; empty unless `state` is `SCHEMA_INVALID`. */
  errors: SchemaError[]
  /** The steps the call took, to choose a limit for `setMaxWork` by. */
  work: i64

  /**
   * @internal
   * @param state - one of the three states.
   * @param reason - why the question was not answered.
   * @param errors - why the value is invalid.
   * @param work - the steps taken.
   */
  constructor(state: i32, reason: string, errors: SchemaError[], work: i64) {
    this.state = state
    this.reason = reason
    this.errors = errors
    this.work = work
  }
}

/**
 * A compiled schema, as tables of numbers. A node is one subschema and owns a
 * run of operations; an operation is one keyword, and `a`, `b` and `c` are what
 * the comment on its case in `JsonSchemaRun.advance` says. A list an operation
 * needs is a run of kids.
 */
class JsonSchemaTables {
  /** The document the schema is in, which `const` and `enum` compare with: source 0. */
  doc: JsonDocument
  root: JsonValue
  /** The dialect of source 0: one of the `SCHEMA_DRAFT_` numbers, which rise with the drafts. */
  dialect: i32
  allErrors: boolean = false
  maxWork: i64 = 0
  keywords: string[]

  /** The documents the schema is read from, with the root and the dialect of each: source 0, then each added resource. */
  sourceDoc: JsonDocument[] = []
  sourceRoot: i32[] = []
  sourceDialect: i32[] = []

  /** The handle of each subschema, in the document of its source. */
  nodeValue: i32[] = []
  nodeSource: i32[] = []
  /** The node this one's token is relative to; the root of a source has `-1`. */
  nodeParent: i32[] = []
  /** The pointer from the parent node, `/properties/a`, or the schema path of a source's root. */
  nodeToken: string[] = []
  nodeResource: i32[] = []
  nodeFirst: i32[] = []
  nodeEnd: i32[] = []
  /** `1` for a node with an `unevaluated*` keyword. */
  nodeTracks: i32[] = []
  /** `1` for the schema `false`. */
  nodeFalse: i32[] = []

  opKind: i32[] = []
  opA: i32[] = []
  opB: i32[] = []
  opC: i32[] = []

  kidNode: i32[] = []
  kidLabel: i32[] = []
  kidSize: i32[] = []

  /** Every name and number text an operation needs, once each. */
  labels: string[] = []
  labelOf: Map<string, i32> = new Map<string, i32>()
  regexes: Regex[] = []
  regexSize: i32[] = []
  divisors: JsonNumberParts<JsonNumberString>[] = []
  /** The (operation, label) pairs `additionalProperties` skips. */
  named: Set<i64> = new Set<i64>()
  /** The node of a `$dynamicAnchor`, by (resource, label), and of a `$recursiveAnchor: true` under the label of `""`. */
  dynamic: Map<i64, i32> = new Map<i64, i32>()

  constructor(doc: JsonDocument, root: JsonValue, dialect: i32) {
    this.doc = doc
    this.root = root
    this.dialect = dialect
    this.keywords = split(JSON_SCHEMA_KEYWORDS, ",")
  }

  /** The document node `n` is in. */
  docOf(n: i32): JsonDocument {
    const source: i32 = cell(this.nodeSource, n)
    return source > 0 && source < toI32(this.sourceDoc.length) ? this.sourceDoc[source] : this.doc
  }

  /** The dialect node `n` is read in. */
  dialectAt(n: i32): i32 {
    return cell(this.sourceDialect, cell(this.nodeSource, n))
  }

  /** Whether each source still has a value where its root was. */
  intact(): boolean {
    for (let i: i32 = 0; i < toI32(this.sourceDoc.length); i++) {
      if (this.sourceDoc[i].kind(cell(this.sourceRoot, i)) === JSON_VALUE_NONE) {
        return false
      }
    }
    return true
  }

  /** The number of `text` among the labels, which it joins. */
  label(text: string): i32 {
    const known: i32 = this.labelOf.get(text) ?? -1
    if (known >= 0) {
      return known
    }
    const id: i32 = toI32(this.labels.length)
    this.labels.push(text)
    this.labelOf.set(text, id)
    return id
  }

  /** The schema path of node `n`: `#`, after the URI of an added resource, then its JSON Pointer. */
  nodePath(n: i32): string {
    const chain: i32[] = []
    let x: i32 = n
    while (x >= 0) {
      chain.push(x)
      x = cell(this.nodeParent, x)
    }
    const parts: string[] = []
    while (chain.length > 0) {
      parts.push(textAt(this.nodeToken, popCell(chain)))
    }
    return parts.join("")
  }
}

/** The resources `addResource` gave, by absolute URI. */
class JsonSchemaResources {
  numberOf: Map<string, i32> = new Map<string, i32>()
  docs: JsonDocument[] = []
  roots: i32[] = []

  /** Keep `root` of `doc` as the resource `uri`, in place of any it had. */
  put(uri: string, doc: JsonDocument, root: JsonValue): void {
    const { docs, roots } = this
    const known: i32 = this.numberOf.get(uri) ?? -1
    if (known >= 0 && known < toI32(docs.length) && known < toI32(roots.length)) {
      docs[known] = doc
      roots[known] = root
      return
    }
    this.numberOf.set(uri, toI32(this.docs.length))
    this.docs.push(doc)
    this.roots.push(root)
  }
}

/** What the text of a reference says in the resource with the URI `base`. */
class JsonSchemaLead {
  /** The absolute URI of the resource, without a fragment, or `null` where it is not a URI reference. */
  uri: string | null
  /** The fragment, decoded, or `null` when it cannot be, and its tokens where it is a JSON Pointer. */
  fragment: string | null
  tokens: string[] | null
  /** Whether it is a fragment alone. */
  here: boolean

  constructor(text: string, base: string) {
    const hash: i32 = toI32(text.indexOf("#"))
    const uri: string = hash < 0 ? text : sliceOf(text, 0, hash)
    const fragment: string | null = fragmentOf(text, hash)
    this.uri = uri === "" ? base : resolveUri(base, uri)
    this.fragment = fragment
    this.tokens = fragment !== null && fragment.startsWith("/") ? jsonPointerParse(fragment) : null
    this.here = uri === ""
  }
}

/** Fills the tables from a schema, one node at a time, then points each reference at its node. */
class JsonSchemaBuilder {
  t: JsonSchemaTables
  /** The document of the source being read and its nodes by handle: `stand` changes them with `source` and `dialect`. */
  doc: JsonDocument
  nodeOf: Map<i32, i32>
  sourceNodes: Map<i32, i32>[] = []
  /** The resource each source has under a URI: each document has its own, even where two hold one URI. */
  sourceResources: Map<string, i32>[] = []

  /** What a reference may lead to besides the schema, and the URIs it was not given. */
  added: JsonSchemaResources
  missing: string[] = []
  /** The URI the schema itself is known by until an `$id` gives another. */
  base: string

  /** Why the schema does not compile, or `""`. */
  error: string = ""
  work: u64 = 0

  /** The number of each keyword of any dialect, and the members of the node being read by that number, `-1` where absent. */
  keywordOf: Map<string, i32> = new Map<string, i32>()
  slots: i32[] = []
  typeBit: Map<string, i32> = new Map<string, i32>()

  /** The base URI of each resource, and its root: `-1` while only a fragment of it was met. */
  resourceBase: string[] = []
  resourceNode: i32[] = []
  /** The resource a URI names for a source that has none under it. */
  resourceOf: Map<string, i32> = new Map<string, i32>()
  /** The node of an anchor, by (resource, label). */
  anchors: Map<i64, i32> = new Map<i64, i32>()

  /** The operation of each reference, its node and the label of its text; `resolved` holds those already looked up. */
  refOp: i32[] = []
  refNode: i32[] = []
  refText: i32[] = []
  resolved: Map<i64, i32> = new Map<i64, i32>()
  /** What the text of a reference says, by (resource, label). */
  leadOf: Map<i64, JsonSchemaLead> = new Map<i64, JsonSchemaLead>()

  patternOf: Map<string, i32> = new Map<string, i32>()
  /** The references that have no node yet. */
  waiting: i32[] = []
  /** What `nish/regex` compiles in place of a pattern. */
  translate: PatternSource | null

  /** The source being read, and its dialect. */
  source: i32 = 0
  dialect: i32
  /** How many nodes have been read. */
  scanned: i32 = 0
  /** How many references were ever put in `waiting`, and the rounds that looked for them. */
  taken: i32 = 0
  round: i32 = 0
  /** What the patterns compiled so far take: `patternBytes` and `JSON_SCHEMA_SEARCH_BYTES` for each. */
  patternTotal: i32 = 0
  /** Whether `setDialect` chose the dialect, so a `$schema` this module does not know is no error. */
  chosen: boolean
  assertFormats: boolean

  constructor(
    t: JsonSchemaTables,
    added: JsonSchemaResources,
    base: string,
    chosen: boolean,
    assertFormats: boolean,
    translate: PatternSource | null
  ) {
    this.t = t
    this.doc = t.doc
    this.dialect = t.dialect
    this.nodeOf = new Map<i32, i32>()
    this.added = added
    this.base = base
    this.chosen = chosen
    this.assertFormats = assertFormats
    this.translate = translate
    const names: string[] = t.keywords
    for (let i: i32 = 0; i < toI32(names.length); i++) {
      this.keywordOf.set(names[i], i)
      this.slots.push(toI32(-1))
    }
    const types: string[] = split(JSON_SCHEMA_TYPES, ",")
    let bit: i32 = 1
    for (const name of types) {
      this.typeBit.set(name, bit)
      bit = timesSizes(bit, 2)
    }
  }

  /** Take `n` steps of the compile's work, for what can cost more than one reading of the schema. */
  charge(n: i32): void {
    this.work = spend(this.work, n)
    if (this.work > toU64(JSON_SCHEMA_COMPILE_WORK) && this.error === "") {
      this.error = "#: the schema takes too much work to compile"
    }
  }

  /** Record that keyword `kind` of node `n` is wrong. The first error stays. */
  fail(n: i32, kind: i32, why: string): void {
    if (this.error === "") {
      this.error = `${this.t.nodePath(n)}/${textAt(this.t.keywords, kind)}: ${why}`
    }
  }

  /** `fail` for what is at `token` under node `n`. */
  failAt(n: i32, token: string, why: string): void {
    if (this.error === "") {
      this.error = `${this.t.nodePath(n)}${token}: ${why}`
    }
  }

  /** The node of the subschema `v`, which is new unless a reference or an earlier keyword met it. */
  node(parent: i32, token: string, resource: i32, v: JsonValue): i32 {
    const known: i32 = this.nodeOf.get(v) ?? -1
    if (known >= 0) {
      return known
    }
    const t: JsonSchemaTables = this.t
    const id: i32 = toI32(t.nodeValue.length)
    if (id >= JSON_SCHEMA_MAX_NODES) {
      if (this.error === "") {
        this.error = `#: more than ${JSON_SCHEMA_MAX_NODES} subschemas`
      }
      return 0
    }
    t.nodeValue.push(v)
    t.nodeSource.push(this.source)
    t.nodeParent.push(parent)
    t.nodeToken.push(token)
    t.nodeResource.push(resource)
    t.nodeFirst.push(toI32(0))
    t.nodeEnd.push(toI32(0))
    t.nodeTracks.push(toI32(0))
    t.nodeFalse.push(toI32(0))
    this.nodeOf.set(v, id)
    return id
  }

  /** Read from source `source` from here on. */
  stand(source: i32): void {
    const { sourceDoc } = this.t
    const { sourceNodes } = this
    if (
      source !== this.source &&
      source >= 0 &&
      source < toI32(sourceDoc.length) &&
      source < toI32(sourceNodes.length)
    ) {
      this.source = source
      this.doc = sourceDoc[source]
      this.nodeOf = sourceNodes[source]
      this.dialect = cell(this.t.sourceDialect, source)
    }
  }

  /**
   * Add the schema `root` of `doc` as the next source, whose root is a new
   * node of schema path `path`: the root of its resource `uri`, which is new too.
   */
  open(uri: string, path: string, doc: JsonDocument, root: JsonValue, dialect: i32): void {
    const r: i32 = toI32(this.resourceNode.length)
    if (r >= JSON_SCHEMA_MAX_RESOURCES) {
      this.error = `#: more than ${JSON_SCHEMA_MAX_RESOURCES} schema resources`
      return
    }
    const t: JsonSchemaTables = this.t
    const source: i32 = toI32(t.sourceDoc.length)
    t.sourceDoc.push(doc)
    t.sourceRoot.push(root)
    t.sourceDialect.push(dialect)
    this.sourceNodes.push(source === 0 ? this.nodeOf : new Map<i32, i32>())
    this.sourceResources.push(new Map<string, i32>())
    this.stand(source)
    this.newResource(uri, this.node(-1, path, r, root))
  }

  /** Add a resource of the source being read: its URI, and its root or `-1`. */
  newResource(uri: string, root: i32): void {
    const r: i32 = toI32(this.resourceNode.length)
    this.resourceBase.push(uri)
    this.resourceNode.push(root)
    this.claim(uri, r)
  }

  /**
   * Give the name `uri` to resource `r` of the source being read. For the
   * sources without one of their own, the first keeps the name, unless only a
   * fragment of it was met and `r` has its root.
   */
  claim(uri: string, r: i32): void {
    const { source, sourceResources } = this
    if (source >= 0 && source < toI32(sourceResources.length)) {
      sourceResources[source].set(uri, r)
    }
    const known: i32 = this.resourceOf.get(uri) ?? -1
    if (known < 0 || (cell(this.resourceNode, known) < 0 && cell(this.resourceNode, r) >= 0)) {
      this.resourceOf.set(uri, r)
    }
  }

  /** The node at `token` under `n`, for the subschema `v`. */
  child(n: i32, token: string, v: JsonValue): i32 {
    return this.node(n, token, cell(this.t.nodeResource, n), v)
  }

  /** Add an operation. */
  op(kind: i32, a: i32, b: i32, c: i32): void {
    const t: JsonSchemaTables = this.t
    t.opKind.push(kind)
    t.opA.push(a)
    t.opB.push(b)
    t.opC.push(c)
  }

  /** Add a kid. */
  kid(node: i32, label: i32, size: i32): void {
    const t: JsonSchemaTables = this.t
    t.kidNode.push(node)
    t.kidLabel.push(label)
    t.kidSize.push(size)
  }

  /** How many kids there are, which is where the next run starts. */
  kids(): i32 {
    return toI32(this.t.kidNode.length)
  }

  slot(kind: i32): i32 {
    return cell(this.slots, kind)
  }

  /** Whether the node being read has a keyword numbered `from` to `to`. */
  hasAny(from: i32, to: i32): boolean {
    for (let i: i32 = from; i <= to && i < JSON_SCHEMA_KEYWORD_COUNT; i++) {
      if (this.slot(i) >= 0) {
        return true
      }
    }
    return false
  }

  /** The string of keyword `kind`, which must be one. */
  text(n: i32, kind: i32): string {
    const v: i32 = this.slot(kind)
    if (this.doc.kind(v) !== JSON_VALUE_STRING) {
      this.fail(n, kind, "must be a string")
      return ""
    }
    return this.doc.string(v)
  }

  /** Name node `n` by the anchor of keyword `kind`; the label, or `-1`. */
  anchor(n: i32, kind: i32): i32 {
    if (this.slot(kind) < 0) {
      return -1
    }
    return this.nameNode(n, kind, this.text(n, kind))
  }

  /** Make `name`, which keyword `kind` gives, an anchor of node `n`; its label, or `-1`. */
  nameNode(n: i32, kind: i32, name: string): i32 {
    const colon: boolean = this.dialect < SCHEMA_DRAFT_2020_12
    if (!isAnchor(name, colon)) {
      this.fail(n, kind, `must be a letter or _, then letters, digits, -, _${colon ? ", :" : ""} and .`)
      return -1
    }
    const label: i32 = this.t.label(name)
    const key: i64 = pairKey(cell(this.t.nodeResource, n), label)
    const known: i32 = this.anchors.get(key) ?? n
    if (known !== n) {
      this.fail(n, kind, `${jsonStringifyString(name)} is already an anchor of this schema`)
    }
    this.anchors.set(key, n)
    return label
  }

  /** The resource a source itself has under `uri`, or `-1`. */
  own(source: i32, uri: string): i32 {
    const { sourceResources } = this
    return source >= 0 && source < toI32(sourceResources.length)
      ? (sourceResources[source].get(uri) ?? -1)
      : -1
  }

  /**
   * Read `$id` (`id` in draft-04) and the anchors, which come before the
   * subschemas that inherit them. Before 2019-09 a fragment of `$id` is the
   * node's anchor in the resource the rest names, whose root is then another
   * node, before this one, after it or nowhere.
   */
  identify(n: i32): void {
    const t: JsonSchemaTables = this.t
    const kind: i32 = this.slot(JSON_SCHEMA_OLD_ID) >= 0 ? JSON_SCHEMA_OLD_ID : JSON_SCHEMA_ID
    if (this.slot(kind) >= 0) {
      const id: string = this.text(n, kind)
      const hash: i32 = toI32(id.indexOf("#"))
      const name: string = hash < 0 ? "" : sliceOf(id, addSizes(hash, 1), toI32(id.length))
      if (name !== "" && this.dialect >= SCHEMA_DRAFT_2019_09) {
        this.fail(n, kind, "must not have a fragment")
      }
      const base: string = textAt(this.resourceBase, cell(t.nodeResource, n))
      this.charge(readingCost(toI32(base.length)))
      const uri: string | null = resolveUri(base, hash < 0 ? id : sliceOf(id, 0, hash))
      if (uri === null) {
        this.fail(n, kind, "must be a URI reference")
      } else if (cell(t.nodeParent, n) < 0) {
        this.rename(cell(t.nodeResource, n), uri)
      } else {
        const known: i32 = this.own(this.source, uri)
        const r: i32 = toI32(this.resourceNode.length)
        const root: i32 = known < 0 ? -1 : cell(this.resourceNode, known)
        if (name === "" && root >= 0) {
          this.fail(
            n,
            kind,
            `${jsonStringifyString(id)} is already the ${textAt(t.keywords, kind)} of ${t.nodePath(root)}`
          )
        } else if (known >= 0) {
          putCell(t.nodeResource, n, known)
          if (name === "") {
            putCell(this.resourceNode, known, n)
            this.claim(uri, known)
          }
        } else if (r >= JSON_SCHEMA_MAX_RESOURCES) {
          this.fail(n, kind, `more than ${JSON_SCHEMA_MAX_RESOURCES} schema resources`)
        } else {
          this.newResource(uri, name === "" ? n : -1)
          putCell(t.nodeResource, n, r)
        }
      }
      if (name !== "") {
        this.nameNode(n, kind, name)
      }
    }
    this.anchor(n, JSON_SCHEMA_ANCHOR)
    this.recursiveAnchor(n)
    const label: i32 = this.anchor(n, JSON_SCHEMA_DYNAMIC_ANCHOR)
    if (label >= 0) {
      t.dynamic.set(pairKey(cell(t.nodeResource, n), label), n)
    }
  }

  /**
   * Give resource `r`, the root of a source, the base `uri` its `$id` names. It
   * keeps the URI it was opened by, and another resource of that name keeps
   * the name.
   */
  rename(r: i32, uri: string): void {
    if (r >= 0 && r < toI32(this.resourceBase.length)) {
      this.resourceBase[r] = uri
    }
    this.claim(uri, r)
  }

  /** Read `$recursiveAnchor`, which means something at the root of a resource only. */
  recursiveAnchor(n: i32): void {
    const v: i32 = this.slot(JSON_SCHEMA_RECURSIVE_ANCHOR)
    if (v < 0) {
      return
    }
    const t: JsonSchemaTables = this.t
    const r: i32 = cell(t.nodeResource, n)
    if (this.doc.kind(v) !== JSON_VALUE_BOOLEAN) {
      this.fail(n, JSON_SCHEMA_RECURSIVE_ANCHOR, "must be true or false")
    } else if (this.doc.boolean(v) && cell(this.resourceNode, r) === n) {
      t.dynamic.set(pairKey(r, t.label("")), n)
    }
  }

  /** The node of keyword `kind`'s one subschema, or `-1` without the keyword. */
  one(n: i32, kind: i32): i32 {
    const v: i32 = this.slot(kind)
    return v < 0 ? -1 : this.child(n, `/${textAt(this.t.keywords, kind)}`, v)
  }

  /** An operation on one subschema. */
  single(n: i32, kind: i32): void {
    const a: i32 = this.one(n, kind)
    if (a >= 0) {
      this.op(kind, a, 0, 0)
    }
  }

  /** An operation on an array of subschemas; answers how many there are. */
  list(n: i32, kind: i32): i32 {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return 0
    }
    const count: i32 = this.doc.length(v)
    if (this.doc.kind(v) !== JSON_VALUE_ARRAY || count < 1) {
      this.fail(n, kind, "must be an array of at least one schema")
      return 0
    }
    this.each(n, kind, textAt(this.t.keywords, kind), v)
    return count
  }

  /** Operation `kind` on the subschemas in the array `v` of the keyword called `name`. */
  each(n: i32, kind: i32, name: string, v: JsonValue): void {
    const from: i32 = this.kids()
    for (let i: i32 = 0; i < this.doc.length(v) && this.error === ""; i++) {
      this.kid(this.child(n, `/${name}/${i}`, this.doc.at(v, i)), i, 0)
    }
    this.op(kind, from, this.kids(), 0)
  }

  /** Whether the keyword is present and an object, which it must be when present. */
  isObject(n: i32, kind: i32): boolean {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return false
    }
    if (this.doc.kind(v) !== JSON_VALUE_OBJECT) {
      this.fail(n, kind, "must be an object")
      return false
    }
    return true
  }

  /** The subschemas of an object keyed by name, as kids when `keep`, each labelled by its name or its pattern's number. */
  members(n: i32, kind: i32, keep: boolean): void {
    if (!this.isObject(n, kind)) {
      return
    }
    const v: i32 = this.slot(kind)
    const name: string = textAt(this.t.keywords, kind)
    for (let i: i32 = 0; i < this.doc.length(v) && this.error === ""; i++) {
      const key: string = this.doc.keyAt(v, i)
      const node: i32 = this.child(n, memberToken(name, key), this.doc.at(v, i))
      if (keep) {
        this.kid(
          node,
          kind === JSON_SCHEMA_PATTERN_PROPERTIES ? this.pattern(n, kind, key) : this.t.label(key),
          0
        )
      }
    }
  }

  /**
   * The number of the compiled pattern `p`, which each distinct pattern has
   * once. What is measured and compiled is the caller's translation of it.
   */
  pattern(n: i32, kind: i32, p: string): i32 {
    const known: i32 = this.patternOf.get(p) ?? -1
    if (known >= 0) {
      return known
    }
    const t: JsonSchemaTables = this.t
    if (toI32(t.regexes.length) >= JSON_SCHEMA_MAX_DISTINCT_PATTERNS) {
      this.fail(n, kind, `more than ${JSON_SCHEMA_MAX_DISTINCT_PATTERNS} distinct patterns`)
      return 0
    }
    const translate: PatternSource | null = this.translate
    const source: string = translate === null ? p : translate(p)
    const size: i32 = patternSize(source)
    this.patternTotal = addSizes(
      this.patternTotal,
      addSizes(JSON_SCHEMA_SEARCH_BYTES, patternBytes(source, size))
    )
    if (this.patternTotal > JSON_SCHEMA_MAX_PATTERN_BYTES) {
      this.fail(n, kind, "the schema's patterns are too large together")
      return 0
    }
    this.charge(propertyWork(source))
    if (this.error !== "") {
      return 0
    }
    const compiled = regexCompile(source, "u")
    if (compiled.isErr()) {
      const read: string = source === p ? "" : `, translated to ${jsonStringifyString(source)}`
      const token: string = kind === JSON_SCHEMA_PATTERN ? "/pattern" : memberToken("patternProperties", p)
      this.failAt(n, token, `${jsonStringifyString(p)}${read}: ${compiled.error}`)
      return 0
    }
    const id: i32 = toI32(t.regexes.length)
    t.regexes.push(compiled.value)
    t.regexSize.push(size)
    this.patternOf.set(p, id)
    return id
  }

  /** An operation on a count: a non-negative integer, held at the largest `i32`. `absent` is for a keyword not there. */
  count(n: i32, kind: i32, absent: i32): i32 {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return absent
    }
    if (
      this.doc.kind(v) !== JSON_VALUE_NUMBER ||
      !this.doc.isIntegral(v) ||
      jsonNumberCompare(this.doc.numberText(v), "0") < 0
    ) {
      this.fail(n, kind, "must be a non-negative integer")
      return absent
    }
    // `2.0` is an integer here, so the value is read as a double: exact for every count that fits.
    const value: f64 = this.doc.f64(v)
    return value < toF64(JSON_SCHEMA_MOST) ? toI32(value) : JSON_SCHEMA_MOST
  }

  /** Emit an operation on a count when the keyword is there. */
  counted(n: i32, kind: i32): void {
    const limit: i32 = this.count(n, kind, -1)
    if (limit >= 0) {
      this.op(kind, limit, 0, 0)
    }
  }

  /** `1` where draft-04's `exclusiveMaximum` or `exclusiveMinimum`, numbered `kind`, shuts the limit out. */
  exclusive(n: i32, kind: i32): i32 {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return 0
    }
    if (this.doc.kind(v) !== JSON_VALUE_BOOLEAN) {
      this.fail(n, kind, "must be true or false")
      return 0
    }
    return this.doc.boolean(v) ? 1 : 0
  }

  /** Emit a comparison with a number, which `strict` keeps from being equal, or `multipleOf`. */
  number(n: i32, kind: i32, strict: i32): void {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return
    }
    const t: JsonSchemaTables = this.t
    if (this.doc.kind(v) !== JSON_VALUE_NUMBER) {
      this.fail(n, kind, "must be a number")
      return
    }
    const text: string = this.doc.numberText(v)
    const sign: i32 = jsonNumberCompare(text, "0")
    if (sign < -1) {
      this.fail(n, kind, "is a number too large to compare")
      return
    }
    if (kind !== JSON_SCHEMA_MULTIPLE_OF) {
      this.op(kind, t.label(text), strict, 0)
      return
    }
    if (sign !== 1) {
      this.fail(n, kind, "must be greater than 0")
      return
    }
    t.divisors.push(new JsonNumberParts<JsonNumberString>(new JsonNumberString(text)))
    this.op(kind, toI32(t.divisors.length) - 1, t.label(text), 0)
  }

  /** The mask of `type`, or `0` without the keyword. */
  types(n: i32): i32 {
    const v: i32 = this.slot(JSON_SCHEMA_TYPE)
    if (v < 0) {
      return 0
    }
    const list: boolean = this.doc.kind(v) === JSON_VALUE_ARRAY
    const count: i32 = list ? this.doc.length(v) : 1
    let mask: i32 = 0
    for (let i: i32 = 0; i < count && this.error === ""; i++) {
      const name: i32 = list ? this.doc.at(v, i) : v
      const bit: i32 =
        this.doc.kind(name) === JSON_VALUE_STRING ? (this.typeBit.get(this.doc.string(name)) ?? 0) : 0
      if (bit === 0) {
        this.fail(n, JSON_SCHEMA_TYPE, "must be the name of a type, or an array of them")
      }
      mask = mask | bit
    }
    if (mask === 0) {
      this.fail(n, JSON_SCHEMA_TYPE, "must name at least one type")
    }
    return mask
  }

  /** Add a kid for each name in the array `v`. */
  names(n: i32, kind: i32, v: JsonValue): void {
    if (this.doc.kind(v) !== JSON_VALUE_ARRAY) {
      this.fail(n, kind, "must be an array of names")
      return
    }
    for (let i: i32 = 0; i < this.doc.length(v); i++) {
      const name: i32 = this.doc.at(v, i)
      if (this.doc.kind(name) !== JSON_VALUE_STRING) {
        this.fail(n, kind, "must be an array of names")
      }
      this.kid(0, this.t.label(this.doc.string(name)), 0)
    }
  }

  /** Emit `const` or `enum`: a kid for each value allowed, by its handle and its size. */
  constant(n: i32, kind: i32): void {
    const v: i32 = this.slot(kind)
    if (v < 0) {
      return
    }
    if (kind === JSON_SCHEMA_ENUM && this.doc.kind(v) !== JSON_VALUE_ARRAY) {
      this.fail(n, kind, "must be an array")
      return
    }
    const from: i32 = this.kids()
    const count: i32 = kind === JSON_SCHEMA_ENUM ? this.doc.length(v) : 1
    for (let i: i32 = 0; i < count && this.error === ""; i++) {
      const option: i32 = kind === JSON_SCHEMA_ENUM ? this.doc.at(v, i) : v
      // A reference can lead into the value, where a `const` measures its part of it again.
      const size: i32 = measure(this.doc, option, JSON_SCHEMA_MOST)
      this.charge(measuredSize(size))
      // A string is compared with each value, so its text is kept.
      const isText: boolean = this.doc.kind(option) === JSON_VALUE_STRING
      this.kid(option, isText ? this.t.label(this.doc.string(option)) : 0, size)
    }
    this.op(kind, from, this.kids(), v)
  }

  /** Emit `$ref`, `$dynamicRef` or `$recursiveRef`, to be pointed at its node later. */
  reference(n: i32, kind: i32): void {
    if (this.slot(kind) < 0) {
      return
    }
    const text: string = this.text(n, kind)
    if (kind === JSON_SCHEMA_RECURSIVE_REF && text !== "#") {
      this.fail(n, kind, 'must be "#"')
    }
    this.refOp.push(toI32(this.t.opKind.length))
    this.refNode.push(n)
    this.refText.push(this.t.label(text))
    this.op(kind, -1, -1, 0)
  }

  /** The keywords any value has, then those of numbers and of strings. */
  scalars(n: i32, mask: i32, group: i32): void {
    this.reference(n, JSON_SCHEMA_DYNAMIC_REF)
    this.reference(n, JSON_SCHEMA_RECURSIVE_REF)
    this.reference(n, JSON_SCHEMA_REF)
    this.constant(n, JSON_SCHEMA_CONST)
    this.constant(n, JSON_SCHEMA_ENUM)
    this.single(n, JSON_SCHEMA_NOT)
    this.list(n, JSON_SCHEMA_ANY_OF)
    this.list(n, JSON_SCHEMA_ONE_OF)
    this.list(n, JSON_SCHEMA_ALL_OF)
    const branch: i32 = this.one(n, JSON_SCHEMA_IF)
    const then: i32 = this.one(n, JSON_SCHEMA_THEN)
    const otherwise: i32 = this.one(n, JSON_SCHEMA_ELSE)
    if (branch >= 0) {
      this.op(JSON_SCHEMA_IF, branch, then, otherwise)
    }
    if (this.dialect === SCHEMA_DRAFT_04) {
      this.number(n, JSON_SCHEMA_MAXIMUM, this.exclusive(n, JSON_SCHEMA_EXCLUSIVE_MAXIMUM))
      this.number(n, JSON_SCHEMA_MINIMUM, this.exclusive(n, JSON_SCHEMA_EXCLUSIVE_MINIMUM))
    } else {
      this.number(n, JSON_SCHEMA_MAXIMUM, 0)
      this.number(n, JSON_SCHEMA_MINIMUM, 0)
      this.number(n, JSON_SCHEMA_EXCLUSIVE_MAXIMUM, 1)
      this.number(n, JSON_SCHEMA_EXCLUSIVE_MINIMUM, 1)
    }
    this.number(n, JSON_SCHEMA_MULTIPLE_OF, 0)
    this.lateType(mask, group, JSON_VALUE_NUMBER)
    this.counted(n, JSON_SCHEMA_MAX_LENGTH)
    this.counted(n, JSON_SCHEMA_MIN_LENGTH)
    if (this.slot(JSON_SCHEMA_PATTERN) >= 0) {
      const p: string = this.text(n, JSON_SCHEMA_PATTERN)
      this.op(JSON_SCHEMA_PATTERN, this.pattern(n, JSON_SCHEMA_PATTERN, p), this.t.label(p), 0)
    }
    if (this.slot(JSON_SCHEMA_FORMAT) >= 0) {
      const name: string = this.text(n, JSON_SCHEMA_FORMAT)
      if (this.assertFormats) {
        this.op(JSON_SCHEMA_FORMAT, formatNumber(name), this.t.label(name), 0)
      }
    }
    this.lateType(mask, group, JSON_VALUE_STRING)
  }

  /** The keywords of arrays. */
  arrays(n: i32, mask: i32, group: i32): void {
    this.counted(n, JSON_SCHEMA_MAX_ITEMS)
    this.counted(n, JSON_SCHEMA_MIN_ITEMS)
    const additional: i32 = this.one(n, JSON_SCHEMA_ADDITIONAL_ITEMS)
    const tuple: i32 = this.slot(JSON_SCHEMA_ITEMS)
    if (this.dialect < SCHEMA_DRAFT_2020_12 && this.doc.kind(tuple) === JSON_VALUE_ARRAY) {
      if (additional >= 0) {
        this.op(JSON_SCHEMA_ADDITIONAL_ITEMS, additional, this.doc.length(tuple), 0)
      }
      this.each(n, JSON_SCHEMA_PREFIX_ITEMS, "items", tuple)
    } else {
      const prefix: i32 = this.list(n, JSON_SCHEMA_PREFIX_ITEMS)
      const items: i32 = this.one(n, JSON_SCHEMA_ITEMS)
      if (items >= 0) {
        this.op(JSON_SCHEMA_ITEMS, items, prefix, 0)
      }
    }
    const least: i32 = this.count(n, JSON_SCHEMA_MIN_CONTAINS, 1)
    const most: i32 = this.count(n, JSON_SCHEMA_MAX_CONTAINS, -1)
    const contains: i32 = this.one(n, JSON_SCHEMA_CONTAINS)
    if (contains >= 0) {
      this.op(JSON_SCHEMA_CONTAINS, contains, least, most)
    }
    const unique: i32 = this.slot(JSON_SCHEMA_UNIQUE_ITEMS)
    if (unique >= 0) {
      if (this.doc.kind(unique) !== JSON_VALUE_BOOLEAN) {
        this.fail(n, JSON_SCHEMA_UNIQUE_ITEMS, "must be true or false")
      } else if (this.doc.boolean(unique)) {
        this.op(JSON_SCHEMA_UNIQUE_ITEMS, 0, 0, 0)
      }
    }
    this.single(n, JSON_SCHEMA_UNEVALUATED_ITEMS)
    this.lateType(mask, group, JSON_VALUE_ARRAY)
  }

  /** The keywords of objects. */
  objects(n: i32, mask: i32, group: i32): void {
    const t: JsonSchemaTables = this.t
    this.counted(n, JSON_SCHEMA_MAX_PROPERTIES)
    this.counted(n, JSON_SCHEMA_MIN_PROPERTIES)
    const required: i32 = this.slot(JSON_SCHEMA_REQUIRED)
    if (required >= 0) {
      const from: i32 = this.kids()
      this.names(n, JSON_SCHEMA_REQUIRED, required)
      this.op(JSON_SCHEMA_REQUIRED, from, this.kids(), 0)
    }
    this.single(n, JSON_SCHEMA_PROPERTY_NAMES)
    const properties: i32 = this.kids()
    this.members(n, JSON_SCHEMA_PROPERTIES, true)
    const patterns: i32 = this.kids()
    this.members(n, JSON_SCHEMA_PATTERN_PROPERTIES, true)
    const end: i32 = this.kids()
    const additional: i32 = this.one(n, JSON_SCHEMA_ADDITIONAL_PROPERTIES)
    if (additional >= 0) {
      const op: i32 = toI32(t.opKind.length)
      for (let i: i32 = properties; i < patterns; i++) {
        t.named.add(pairKey(op, cell(t.kidLabel, i)))
      }
      this.op(JSON_SCHEMA_ADDITIONAL_PROPERTIES, additional, patterns, end)
    }
    this.dependencies(n)
    if (patterns > properties) {
      this.op(JSON_SCHEMA_PROPERTIES, properties, patterns, 0)
    }
    if (end > patterns) {
      this.op(JSON_SCHEMA_PATTERN_PROPERTIES, patterns, end, 0)
    }
    if (this.isObject(n, JSON_SCHEMA_DEPENDENT_REQUIRED)) {
      this.dependentRequired(n, JSON_SCHEMA_DEPENDENT_REQUIRED)
    }
    if (this.slot(JSON_SCHEMA_DEPENDENT_SCHEMAS) >= 0) {
      const from: i32 = this.kids()
      this.members(n, JSON_SCHEMA_DEPENDENT_SCHEMAS, true)
      this.op(JSON_SCHEMA_DEPENDENT_SCHEMAS, from, this.kids(), 0)
    }
    this.single(n, JSON_SCHEMA_UNEVALUATED_PROPERTIES)
    this.lateType(mask, group, JSON_VALUE_OBJECT)
  }

  /**
   * Emit `dependencies`, which 2019-09 split in two: its arrays are what
   * `dependentRequired` holds and its schemas what `dependentSchemas` does.
   */
  dependencies(n: i32): void {
    if (!this.isObject(n, JSON_SCHEMA_DEPENDENCIES)) {
      return
    }
    this.dependentRequired(n, JSON_SCHEMA_DEPENDENCIES)
    const v: i32 = this.slot(JSON_SCHEMA_DEPENDENCIES)
    const from: i32 = this.kids()
    for (let i: i32 = 0; i < this.doc.length(v) && this.error === ""; i++) {
      const at: i32 = this.doc.at(v, i)
      if (this.doc.kind(at) !== JSON_VALUE_ARRAY) {
        const key: string = this.doc.keyAt(v, i)
        this.kid(this.child(n, memberToken("dependencies", key), at), this.t.label(key), 0)
      }
    }
    this.op(JSON_SCHEMA_DEPENDENT_SCHEMAS, from, this.kids(), 0)
  }

  /**
   * Emit the names each property asks for in keyword `kind`: a kid for the
   * property, holding the run of kids for the names. `dependencies` has schemas
   * among them, which are not read here.
   */
  dependentRequired(n: i32, kind: i32): void {
    const v: i32 = this.slot(kind)
    const first: i32 = this.kids()
    const keys: i32[] = []
    const ends: i32[] = []
    for (let i: i32 = 0; i < this.doc.length(v); i++) {
      const at: i32 = this.doc.at(v, i)
      if (kind === JSON_SCHEMA_DEPENDENT_REQUIRED || this.doc.kind(at) === JSON_VALUE_ARRAY) {
        this.names(n, kind, at)
        keys.push(this.t.label(this.doc.keyAt(v, i)))
        ends.push(this.kids())
      }
    }
    const from: i32 = this.kids()
    let start: i32 = first
    for (let i: i32 = 0; i < toI32(ends.length); i++) {
      this.kid(start, cell(keys, i), cell(ends, i))
      start = cell(ends, i)
    }
    this.op(kind, from, this.kids(), 0)
  }

  /** Emit `type` after the keywords of its own kind, as ajv reports it, when it was put off to there. */
  lateType(mask: i32, group: i32, kind: i32): void {
    if (group === kind) {
      this.op(JSON_SCHEMA_TYPE, mask, this.slot(JSON_SCHEMA_TYPE), 0)
    }
  }

  /** The kind whose keywords `type` is put off behind, or `0`: it names that one kind, and the node has such a keyword. */
  typeGroup(mask: i32): i32 {
    // ajv lists `format` among the keywords of numbers as well as those of strings.
    if (
      mask === kindBit(JSON_VALUE_NUMBER) &&
      (this.hasAny(JSON_SCHEMA_MAXIMUM, JSON_SCHEMA_MULTIPLE_OF) ||
        this.hasAny(JSON_SCHEMA_FORMAT, JSON_SCHEMA_FORMAT))
    ) {
      return JSON_VALUE_NUMBER
    }
    if (mask === kindBit(JSON_VALUE_STRING) && this.hasAny(JSON_SCHEMA_MAX_LENGTH, JSON_SCHEMA_FORMAT)) {
      return JSON_VALUE_STRING
    }
    if (
      mask === kindBit(JSON_VALUE_ARRAY) &&
      (this.hasAny(JSON_SCHEMA_MAX_ITEMS, JSON_SCHEMA_UNEVALUATED_ITEMS) ||
        this.hasAny(JSON_SCHEMA_MIN_CONTAINS, JSON_SCHEMA_MAX_CONTAINS))
    ) {
      return JSON_VALUE_ARRAY
    }
    return mask === kindBit(JSON_VALUE_OBJECT) &&
      this.hasAny(JSON_SCHEMA_MAX_PROPERTIES, JSON_SCHEMA_UNEVALUATED_PROPERTIES)
      ? JSON_VALUE_OBJECT
      : 0
  }

  /** Read node `n`: its identifiers, its subschemas and its operations. */
  read(n: i32): void {
    const t: JsonSchemaTables = this.t
    this.stand(cell(t.nodeSource, n))
    const v: i32 = cell(t.nodeValue, n)
    const kind: i32 = this.doc.kind(v)
    putCell(t.nodeFirst, n, toI32(t.opKind.length))
    if (kind === JSON_VALUE_BOOLEAN) {
      if (!this.doc.boolean(v)) {
        putCell(t.nodeFalse, n, 1)
        this.op(JSON_SCHEMA_FALSE, 0, 0, 0)
      }
    } else if (kind === JSON_VALUE_OBJECT) {
      this.slots.fill(-1)
      const members: i32 = this.doc.length(v)
      for (let i: i32 = 0; i < members; i++) {
        const id: i32 = this.keywordOf.get(this.doc.keyAt(v, i)) ?? -1
        // "false schema" is a name for errors and no keyword.
        if (id > JSON_SCHEMA_FALSE && this.dialect >= firstDialect(id) && this.dialect <= lastDialect(id)) {
          putCell(this.slots, id, this.doc.at(v, i))
        }
      }
      if (this.dialect < SCHEMA_DRAFT_2019_09 && this.slot(JSON_SCHEMA_REF) >= 0) {
        this.referenceOnly()
      }
      this.identify(n)
      this.members(n, JSON_SCHEMA_DEFS, false)
      this.members(n, JSON_SCHEMA_DEFINITIONS, false)
      this.one(n, JSON_SCHEMA_CONTENT_SCHEMA)
      if (
        this.slot(JSON_SCHEMA_UNEVALUATED_ITEMS) >= 0 ||
        this.slot(JSON_SCHEMA_UNEVALUATED_PROPERTIES) >= 0
      ) {
        putCell(t.nodeTracks, n, 1)
      }
      const mask: i32 = this.types(n)
      const group: i32 = this.typeGroup(mask)
      if (mask !== 0 && group === 0) {
        this.op(JSON_SCHEMA_TYPE, mask, this.slot(JSON_SCHEMA_TYPE), 0)
      }
      this.scalars(n, mask, group)
      this.arrays(n, mask, group)
      this.objects(n, mask, group)
    } else if (this.error === "") {
      this.error = `${t.nodePath(n)}: a schema must be an object, true or false`
    }
    putCell(t.nodeEnd, n, toI32(t.opKind.length))
  }

  /**
   * Forget the keywords beside a `$ref`, which the drafts before 2019-09 say
   * to ignore. `definitions` stays, as a place to keep schemas rather than a
   * keyword that asks anything of a value.
   */
  referenceOnly(): void {
    const ref: i32 = this.slot(JSON_SCHEMA_REF)
    const definitions: i32 = this.slot(JSON_SCHEMA_DEFINITIONS)
    this.slots.fill(-1)
    putCell(this.slots, JSON_SCHEMA_REF, ref)
    putCell(this.slots, JSON_SCHEMA_DEFINITIONS, definitions)
  }

  /** Read every node not read yet; reading one adds its subschemas behind it. */
  scan(): void {
    while (this.scanned < toI32(this.t.nodeValue.length) && this.error === "") {
      const n: i32 = this.scanned
      this.scanned = addSizes(n, 1)
      this.read(n)
    }
  }

  /**
   * The node the JSON Pointer of `tokens` leads to from resource `r`, `-1`
   * while there is none. A place no keyword gave a node gets one, below the
   * last node on the way.
   */
  walk(r: i32, tokens: string[]): i32 {
    const t: JsonSchemaTables = this.t
    let near: i32 = cell(this.resourceNode, r)
    if (near < 0) {
      return -1
    }
    this.stand(cell(t.nodeSource, near))
    let at: i32 = cell(t.nodeValue, near)
    // The first token past `near`.
    let past: i32 = 0
    for (let i: i32 = 0; i < toI32(tokens.length); i++) {
      const token: string = textAt(tokens, i)
      this.charge(searchCost(this.doc.length(at), token))
      if (this.error !== "") {
        return -1
      }
      at =
        this.doc.kind(at) === JSON_VALUE_ARRAY ? this.doc.at(at, tokenIndex(token)) : this.doc.get(at, token)
      if (at < 0) {
        return -1
      }
      const known: i32 = this.nodeOf.get(at) ?? -1
      if (known >= 0) {
        near = known
        past = addSizes(i, 1)
      }
    }
    if (past === toI32(tokens.length)) {
      return near
    }
    // A node not read yet may still name a resource of its own.
    return near < this.scanned ? this.child(near, pointerFrom(tokens, past), at) : -1
  }

  /**
   * What the text of reference `i` says. A round asks it of every reference
   * that still waits, so it is read once and kept: the memory of a compile
   * would grow with the rounds otherwise. Each answer is charged all the same.
   */
  lead(i: i32): JsonSchemaLead {
    const from: i32 = cell(this.t.nodeResource, cell(this.refNode, i))
    const label: i32 = cell(this.refText, i)
    const text: string = textAt(this.t.labels, label)
    const base: string = textAt(this.resourceBase, from)
    this.charge(readingCost(addSizes(toI32(text.length), toI32(base.length))))
    const key: i64 = pairKey(from, label)
    const known: JsonSchemaLead | undefined = this.leadOf.get(key)
    if (known !== undefined) {
      return known
    }
    const lead: JsonSchemaLead = new JsonSchemaLead(text, base)
    this.leadOf.set(key, lead)
    return lead
  }

  /** The node the fragment of `lead` names in resource `r`, `-1` while there is none. */
  within(r: i32, lead: JsonSchemaLead): i32 {
    const { fragment, tokens } = lead
    if (r < 0 || fragment === null) {
      return -1
    }
    if (fragment === "") {
      return cell(this.resourceNode, r)
    }
    if (fragment.startsWith("/")) {
      return tokens === null ? -1 : this.walk(r, tokens)
    }
    return this.anchors.get(pairKey(r, this.t.label(fragment))) ?? -1
  }

  /** The node reference `i` leads to, `-1` while there is none. */
  target(i: i32): i32 {
    const t: JsonSchemaTables = this.t
    const near: i32 = cell(this.refNode, i)
    const from: i32 = cell(t.nodeResource, near)
    const label: i32 = cell(this.refText, i)
    const key: i64 = pairKey(from, label)
    const known: i32 = this.resolved.get(key) ?? -1
    if (known >= 0) {
      return known
    }
    const lead: JsonSchemaLead = this.lead(i)
    const whole: string | null = lead.uri
    if (whole === null || lead.fragment === null) {
      return -1
    }
    // A fragment alone stays in its own resource, even where another holds the name.
    const r: i32 = lead.here ? from : this.own(cell(t.nodeSource, near), whole)
    let node: i32 = this.within(r, lead)
    // Where the document has nothing of the resource, or only a fragment, the rest is another's.
    if (node < 0 && (r < 0 || cell(this.resourceNode, r) < 0)) {
      node = this.within(this.resourceOf.get(whole) ?? -1, lead)
    }
    if (node >= 0) {
      this.resolved.set(key, node)
    }
    return node
  }

  /**
   * Point reference `i` at `node`. A `$dynamicRef` whose fragment found a
   * `$dynamicAnchor` keeps its name for the run, and so does a `$recursiveRef`
   * that found a `$recursiveAnchor`, whose name is empty.
   */
  point(i: i32, node: i32): void {
    const t: JsonSchemaTables = this.t
    const op: i32 = cell(this.refOp, i)
    putCell(t.opA, op, node)
    const text: string = textAt(t.labels, cell(this.refText, i))
    const hash: i32 = toI32(text.indexOf("#"))
    if (hash >= 0 && cell(t.opKind, op) !== JSON_SCHEMA_REF) {
      const fragment: string | null = fragmentOf(text, hash)
      const label: i32 = fragment === null ? -1 : (t.labelOf.get(fragment) ?? -1)
      const found: i32 = t.dynamic.get(pairKey(cell(t.nodeResource, node), label)) ?? -1
      if (label >= 0 && found === node) {
        putCell(t.opB, op, label)
      }
    }
  }

  /** Record that reference `i` has no target, for the reason `why`. */
  lost(i: i32, why: string): void {
    this.fail(
      cell(this.refNode, i),
      cell(this.t.opKind, cell(this.refOp, i)),
      `${jsonStringifyString(textAt(this.t.labels, cell(this.refText, i)))} ${why}`
    )
  }

  /** Open the added resource `uri`, number `i`. */
  openAdded(uri: string, i: i32): void {
    const { docs, roots } = this.added
    if (i < 0 || i >= toI32(docs.length)) {
      return
    }
    const doc: JsonDocument = docs[i]
    const root: i32 = cell(roots, i)
    if (doc.kind(root) === JSON_VALUE_NONE) {
      this.error = `${uri}#: the resource's document has changed since it was added`
      return
    }
    const named = dialectOf(doc, root, `${uri}#`, this.t.dialect)
    if (named.isErr() && !this.chosen) {
      this.error = named.error
      return
    }
    this.open(uri, `${uri}#`, doc, root, named.isErr() ? this.t.dialect : named.value)
  }

  /**
   * Open each added resource the references `waiting` name, and say whether
   * there was one. `missing` gets the resources that are not held at all, and
   * `error` the first reference to one, unless there was.
   */
  load(waiting: i32[]): boolean {
    const missing: string[] = []
    const asked: Set<string> = new Set<string>()
    let first: i32 = -1
    let opened: boolean = false
    for (let k: i32 = 0; k < toI32(waiting.length) && this.error === ""; k++) {
      const i: i32 = cell(waiting, k)
      const uri: string | null = this.lead(i).uri
      const held: i32 = uri === null ? -1 : (this.resourceOf.get(uri) ?? -1)
      // One that is held is not put in `asked`, which each round makes anew.
      if (held >= 0 && cell(this.resourceNode, held) >= 0) {
        continue
      }
      if (uri !== null && !asked.has(uri)) {
        asked.add(uri)
        const known: i32 = this.added.numberOf.get(uri) ?? -1
        if (known >= 0) {
          this.openAdded(uri, known)
          opened = true
        } else {
          first = first < 0 ? i : first
          missing.push(uri)
        }
      }
    }
    if (!opened && missing.length > 0 && this.error === "") {
      this.missing = missing
      this.lost(first, `names ${missing[0]}, which is not loaded`)
    }
    return opened
  }

  /** Read the schema and resolve its references, which may give more to read. */
  resolve(): void {
    while (this.error === "") {
      const nodes: i32 = this.scanned
      this.scan()
      const all: i32 = toI32(this.refOp.length)
      const waiting: i32[] = this.waiting
      for (let i: i32 = this.taken; i < all; i++) {
        waiting.push(i)
      }
      this.taken = all
      if (waiting.length === 0 || this.error !== "") {
        return
      }
      const first: i32 = waiting[0]
      if (this.scanned === nodes) {
        if (this.load(waiting)) {
          continue
        }
        // Only the first error stays, so this one is for when nothing is missing.
        const uri: string | null = this.lead(first).uri
        const own: string = textAt(this.resourceBase, cell(this.t.nodeResource, cell(this.refNode, first)))
        this.lost(first, `leads nowhere in ${uri === null || uri === own ? "this document" : uri}`)
        return
      }
      const round: i32 = this.round
      if (round >= JSON_SCHEMA_MAX_ROUNDS) {
        this.error = `#: more than ${JSON_SCHEMA_MAX_ROUNDS} references each found only through the one before`
        return
      }
      this.round = round + 1
      let still: i32 = 0
      for (let k: i32 = 0; k < toI32(waiting.length) && this.error === ""; k++) {
        const at: i32 = cell(waiting, k)
        const node: i32 = this.target(at)
        if (node >= 0) {
          this.point(at, node)
        } else {
          putCell(waiting, still, at)
          still = addSizes(still, 1)
        }
      }
      cutTo(waiting, still)
    }
  }

  /** The nodes each node applies to its own value, as runs: node `n` has `edges[start[n]]` to `edges[start[n + 1]]`. */
  inPlace(start: i32[], edges: i32[]): void {
    const t: JsonSchemaTables = this.t
    for (let n: i32 = 0; n < toI32(t.nodeFirst.length); n++) {
      start.push(toI32(edges.length))
      for (let op: i32 = cell(t.nodeFirst, n); op < cell(t.nodeEnd, n); op++) {
        const kind: i32 = cell(t.opKind, op)
        const a: i32 = cell(t.opA, op)
        const b: i32 = cell(t.opB, op)
        if (
          kind === JSON_SCHEMA_REF ||
          kind === JSON_SCHEMA_NOT ||
          ((kind === JSON_SCHEMA_DYNAMIC_REF || kind === JSON_SCHEMA_RECURSIVE_REF) && b < 0)
        ) {
          edges.push(a)
        } else if (kind === JSON_SCHEMA_IF) {
          edges.push(a)
          edges.push(b)
          edges.push(cell(t.opC, op))
        } else if (
          kind === JSON_SCHEMA_ANY_OF ||
          kind === JSON_SCHEMA_ONE_OF ||
          kind === JSON_SCHEMA_ALL_OF ||
          kind === JSON_SCHEMA_DEPENDENT_SCHEMAS
        ) {
          for (let i: i32 = a; i < b; i++) {
            edges.push(cell(t.kidNode, i))
          }
        }
      }
    }
    start.push(toI32(edges.length))
  }

  /**
   * A subschema the schema comes back to with the same value still in hand,
   * which would never end, or `-1`. Every node is looked at, reachable or not.
   */
  cycle(): i32 {
    const start: i32[] = []
    const edges: i32[] = []
    this.inPlace(start, edges)
    const count: i32 = toI32(start.length) - 1
    // 0 not seen, 1 open, 2 done.
    const state: i32[] = []
    for (let i: i32 = 0; i < count; i++) {
      state.push(toI32(0))
    }
    const open: i32[] = []
    const next: i32[] = []
    for (let root: i32 = 0; root < count; root++) {
      if (cell(state, root) === 0) {
        open.push(root)
        next.push(cell(start, root))
        putCell(state, root, 1)
      }
      while (open.length > 0) {
        const n: i32 = popCell(open)
        const e: i32 = popCell(next)
        if (e >= cell(start, addSizes(n, 1))) {
          putCell(state, n, 2)
        } else {
          open.push(n)
          next.push(addSizes(e, 1))
          const to: i32 = cell(edges, e)
          const seen: i32 = to < 0 ? 2 : cell(state, to)
          if (seen === 1) {
            return to
          }
          if (seen === 0) {
            putCell(state, to, 1)
            open.push(to)
            next.push(cell(start, to))
          }
        }
      }
    }
    return -1
  }

  /**
   * Compile the whole schema; `error` says how it went. Where `missing` is not
   * empty, a call after those resources were added goes on from there.
   */
  build(): void {
    if (this.missing.length > 0) {
      this.missing = []
      this.error = ""
    } else {
      this.open(this.base, "#", this.t.doc, this.t.root, this.t.dialect)
    }
    this.resolve()
    if (this.error === "") {
      const back: i32 = this.cycle()
      if (back >= 0) {
        this.error = `${this.t.nodePath(back)}: the schema refers back to itself without reaching a smaller value`
      }
    }
  }
}

/**
 * One call of `validate` at a time: a walk with its own stack. A `Schema` keeps
 * one, so that a call takes no new memory for its lists once they have grown,
 * and `restart` puts it back to the beginning. The fields from `node` to
 * `reach` are the frame at work, one subschema against one value; the frames
 * under it wait in `saved`, `JSON_SCHEMA_FRAME` numbers each.
 */
class JsonSchemaRun {
  t: JsonSchemaTables
  /** The document the value at work is in: `outer`, or `scratch` inside `propertyNames`. */
  doc: JsonDocument
  outer: JsonDocument
  /** Holds the one member name `propertyNames` is at. */
  scratch: JsonDocument

  /** The errors of this call, which an answer that holds them takes away. */
  errors: SchemaError[] = []
  /** Why the walk was given up; `""` while it was not. */
  reason: string = ""
  work: u64 = 0

  saved: i32[] = []
  /** The members and items evaluated so far, by handle, for `unevaluated*`; `-1` is every one. */
  marks: i32[] = []
  /** The indexes the `unevaluated*` operations at work have still to visit. */
  todo: i32[] = []

  /** The object whose member name is at work, or `-1`. */
  nameOf: i32 = -1

  node: i32 = 0
  value: JsonValue = JSON_VALUE_NONE
  /** The operation at work, and the end of the node's operations. */
  op: i32 = 0
  end: i32 = 0
  /** Where the operation is: the next kid, member or item. */
  step: i32 = 0
  /** What else the operation keeps between its subschemas. */
  aux: i32 = 0
  /** How many `marks` there were when the frame began. */
  start: i32 = 0
  /** How many `errors` there were when the operation began. */
  before: i32 = 0
  flags: i32 = 0
  /** How the value was reached from the frame below: in place, by name, by its index (0 and up), or by a label (`-3 - label`). */
  reach: i32 = JSON_SCHEMA_IN_PLACE
  /** What the subschema that just ended answered: `1` passed, `0` failed, `-1` none ended. */
  ret: i32 = -1

  constructor(t: JsonSchemaTables) {
    this.t = t
    this.doc = t.doc
    this.outer = t.doc
    this.scratch = new JsonDocument(new JsonLimits())
  }

  /** Forget the last call, however it ended, and stand at `value` of `doc`. */
  restart(doc: JsonDocument, value: JsonValue): void {
    this.doc = doc
    this.outer = doc
    cutTo(this.errors, 0)
    this.reason = ""
    this.work = 0
    cutTo(this.saved, 0)
    cutTo(this.marks, 0)
    cutTo(this.todo, 0)
    this.nameOf = -1
    this.start = 0
    this.flags = cell(this.t.nodeTracks, 0) === 1 ? JSON_SCHEMA_TRACK : 0
    this.reach = JSON_SCHEMA_IN_PLACE
    this.begin(0, value)
  }

  /** Count `n` steps, and give up past the limit. */
  charge(n: i32): void {
    this.work = spend(this.work, n)
    if (this.work > toU64(this.t.maxWork)) {
      this.stop(`the work passes the limit of ${this.t.maxWork} steps`)
    }
  }

  /** Give up, keeping the first reason. */
  stop(reason: string): void {
    if (this.reason === "") {
      this.reason = reason
    }
  }

  /** The steps left, as a size to stop measuring at. */
  left(): i32 {
    const most: i64 = this.t.maxWork
    const work: i64 = toI64(this.work)
    if (work < 0 || most < 0 || work >= most) {
      return 0
    }
    return heldSize(most - work)
  }

  has(flag: i32): boolean {
    return (this.flags & flag) !== 0
  }

  /** End the frame at work after this operation. */
  finish(): void {
    if (isUnevaluated(cell(this.t.opKind, this.op))) {
      cutTo(this.todo, this.aux)
    }
    this.op = this.end
  }

  /** Go on to the next operation. */
  next(): void {
    this.op = addSizes(this.op, 1)
    this.fresh()
  }

  /** Set what an operation keeps between its steps to how it starts. */
  fresh(): void {
    this.step = 0
    this.aux = 0
    this.ret = -1
    this.before = toI32(this.errors.length)
  }

  /** The step at work, which moves on by one. */
  take(): i32 {
    const i: i32 = this.step
    this.step = addSizes(i, 1)
    return i
  }

  /** Mark `v` as evaluated, or every member and item with `-1`. */
  mark(v: i32): void {
    if (this.has(JSON_SCHEMA_TRACK)) {
      this.marks.push(v)
    }
  }

  /** Begin subschema `node` against `value`, putting the frame at work aside. */
  enter(node: i32, value: JsonValue, reach: i32, extra: i32): void {
    this.charge(1)
    const s: i32[] = this.saved
    if (toI32(s.length) / JSON_SCHEMA_FRAME >= JSON_SCHEMA_MAX_DEPTH - 1) {
      this.stop(`the schema nests deeper than ${JSON_SCHEMA_MAX_DEPTH} subschemas on this value`)
      return
    }
    s.push(this.node)
    s.push(this.value)
    s.push(this.op)
    s.push(this.step)
    s.push(this.aux)
    s.push(this.start)
    s.push(this.before)
    s.push(this.flags)
    s.push(this.reach)
    const tracks: boolean =
      cell(this.t.nodeTracks, node) === 1 || (reach === JSON_SCHEMA_IN_PLACE && this.has(JSON_SCHEMA_TRACK))
    this.flags =
      (this.flags & (JSON_SCHEMA_QUIET | JSON_SCHEMA_CHOICE)) | extra | (tracks ? JSON_SCHEMA_TRACK : 0)
    this.reach = reach
    this.start = toI32(this.marks.length)
    this.begin(node, value)
  }

  /** Put the frame at work at the first operation of `node`. */
  begin(node: i32, value: JsonValue): void {
    this.node = node
    this.value = value
    this.op = cell(this.t.nodeFirst, node)
    this.end = cell(this.t.nodeEnd, node)
    this.fresh()
  }

  /** Begin subschema `node` against the value at work itself. */
  here(node: i32, extra: i32): void {
    this.enter(node, this.value, JSON_SCHEMA_IN_PLACE, extra)
  }

  /** End the frame at work and go back to the one below it. */
  leave(): void {
    const passed: boolean = !this.has(JSON_SCHEMA_FAILED)
    const { reach: reached, start } = this
    if (reached === JSON_SCHEMA_BY_NAME) {
      this.doc = this.outer
      this.nameOf = -1
    }
    const s: i32[] = this.saved
    this.reach = popCell(s)
    this.flags = popCell(s)
    this.before = popCell(s)
    this.start = popCell(s)
    this.aux = popCell(s)
    this.step = popCell(s)
    this.op = popCell(s)
    this.value = popCell(s)
    this.node = popCell(s)
    this.end = cell(this.t.nodeEnd, this.node)
    this.ret = passed ? 1 : 0
    if (reached !== JSON_SCHEMA_IN_PLACE || !this.has(JSON_SCHEMA_TRACK) || !this.keeps(passed)) {
      cutTo(this.marks, start)
    }
  }

  /**
   * Whether what a branch of the operation at work evaluated counts for this
   * value, which it does only when the branch passed. A failed conjunct keeps
   * its marks: the value is invalid either way, and `unevaluated*` then reports
   * only what nothing looked at. Under `not`, a pass is the failure.
   */
  keeps(passed: boolean): boolean {
    const kind: i32 = cell(this.t.opKind, this.op)
    return passed
      ? kind !== JSON_SCHEMA_NOT
      : kind === JSON_SCHEMA_ALL_OF ||
          kind === JSON_SCHEMA_REF ||
          kind === JSON_SCHEMA_DYNAMIC_REF ||
          kind === JSON_SCHEMA_RECURSIVE_REF ||
          kind === JSON_SCHEMA_DEPENDENT_SCHEMAS
  }

  /** The JSON Pointer of the value at work. */
  path(): string {
    const s: i32[] = this.saved
    const parts: string[] = []
    const depth: i32 = toI32(s.length) / JSON_SCHEMA_FRAME
    let parent: i32 = -1
    for (let k: i32 = 0; k <= depth; k++) {
      const at: i32 = timesSizes(k, JSON_SCHEMA_FRAME)
      const reach: i32 = k === depth ? this.reach : cell(s, addSizes(at, JSON_SCHEMA_FRAME - 1))
      if (reach >= 0) {
        const named: boolean = this.outer.kind(parent) === JSON_VALUE_OBJECT
        parts.push("/")
        parts.push(named ? jsonPointerEscape(this.outer.keyAt(parent, reach)) : `${reach}`)
      } else if (reach < JSON_SCHEMA_BY_NAME) {
        parts.push("/")
        parts.push(jsonPointerEscape(this.name(reachLabel(reach))))
      }
      parent = cell(s, addSizes(at, 1))
    }
    return parts.join("")
  }

  /** Label `i`'s text. */
  name(i: i32): string {
    return textAt(this.t.labels, i)
  }

  /**
   * The schema's value `v` as JSON text for an error's details, or `""` where
   * the steps run out. `JsonDocument.stringify`
   * makes a buffer for the whole document however small `v` is, so an error
   * would cost the size of the schema: this buffer is the size of `v`.
   */
  schemaText(v: JsonValue): string {
    const doc: JsonDocument = this.t.docOf(this.node)
    const n: i32 = measuredSize(measure(doc, v, this.left()))
    this.charge(n)
    let size: i32 = addSizes(16, timesSizes(n, 2))
    while (size >= 0 && this.reason === "") {
      const buf: u8[] = new Array<u8>(size)
      const w: JsonWriter = new JsonWriter(buf, 0)
      doc.write(v, w)
      if (w.failed !== JSON_WRITE_FULL || size > 1073741823) {
        const end: i32 = w.end
        return w.failed === JSON_WRITE_OK && end >= 0 && end <= toI32(buf.length)
          ? String.fromBytes(buf, 0, end)
          : ""
      }
      size = size * 2
    }
    return ""
  }

  /**
   * Whether nobody will see an error of the operation at work, which then fails
   * without one. Ask before building an error's details: a value can have a
   * failure for each of its items, and the details can be the size of the schema.
   */
  unseen(): boolean {
    if (!this.has(JSON_SCHEMA_QUIET)) {
      return false
    }
    this.flags = this.flags | JSON_SCHEMA_FAILED
    this.finish()
    return true
  }

  /** The operation at work failed: keep the error, unless nobody will see it. */
  report(params: string): void {
    if (this.unseen()) {
      return
    }
    this.flags = this.flags | JSON_SCHEMA_FAILED
    this.charge(addSizes(16, toI32(this.saved.length) / JSON_SCHEMA_FRAME))
    const t: JsonSchemaTables = this.t
    const keyword: string = textAt(t.keywords, cell(t.opKind, this.op))
    const where: string = this.path()
    const schemaPath: string = `${t.nodePath(this.node)}/${keyword}`
    this.charge(toI32(where.length))
    this.charge(toI32(schemaPath.length))
    this.charge(toI32(params.length))
    this.errors.push(
      new SchemaError(keyword, where, schemaPath, params, this.nameOf >= 0 ? this.nameOf : this.value)
    )
    if (t.allErrors) {
      return
    }
    // As in ajv, a choice that fails its `type` still reads the keywords for a value of any kind.
    if (this.has(JSON_SCHEMA_CHOICE) && cell(t.opKind, this.op) === JSON_SCHEMA_TYPE) {
      this.flags = this.flags | JSON_SCHEMA_ENDING
    } else {
      this.finish()
    }
  }

  /** A subschema that has to pass failed, and its errors say why. */
  childFailed(): void {
    this.flags = this.flags | JSON_SCHEMA_FAILED
    if (this.has(JSON_SCHEMA_QUIET) || !this.t.allErrors) {
      this.finish()
    }
  }

  /** Whether the operation needs an error, with details its caller has yet to build. If not, this ends it. */
  explains(passed: boolean): boolean {
    if (!passed && !this.unseen()) {
      return true
    }
    this.next()
    return false
  }

  /** End the operation: it failed with `params` unless `passed`. */
  settle(passed: boolean, params: string): void {
    if (!passed) {
      this.report(params)
    }
    this.next()
  }

  /** The name of member `i` of the object at work. */
  key(i: i32): string {
    const key: string = this.doc.keyAt(this.value, i)
    this.charge(readingCost(toI32(key.length)))
    return key
  }

  /** The member of the object at work that label `i` names, or a negative number. */
  member(i: i32): i32 {
    const name: string = this.name(i)
    this.charge(searchCost(this.doc.length(this.value), name))
    return this.doc.get(this.value, name)
  }

  /** Whether pattern `i` matches somewhere in `s`. */
  matches(i: i32, s: string): boolean {
    const t: JsonSchemaTables = this.t
    const size: i32 = cell(t.regexSize, i)
    this.charge(addSizes(1, timesSizes(addSizes(toI32(s.length), 1), size) / 8))
    return this.reason === "" && i >= 0 && i < toI32(t.regexes.length) && t.regexes[i].test(s)
  }

  /** `type`: `a` is the mask of the kinds allowed. */
  type(a: i32, b: i32): void {
    const kind: i32 = this.doc.kind(this.value)
    let passed: boolean = kind > 0 && kind < 7 && (a & kindBit(kind)) !== 0
    if (!passed && kind === JSON_VALUE_NUMBER && (a & JSON_SCHEMA_INTEGER) !== 0) {
      const text: string = this.doc.numberText(this.value)
      this.charge(readingCost(toI32(text.length)))
      // Draft-04's integer is a number written without a fraction or an exponent, so `1.0` is none.
      passed =
        this.t.dialectAt(this.node) === SCHEMA_DRAFT_04 ? isWholeText(text) : this.doc.isIntegral(this.value)
    }
    if (this.explains(passed)) {
      this.settle(false, `{"type":${this.schemaText(b)}}`)
    }
  }

  /** `maximum` and the three like it: `a` is the label of the limit, which itself fails when `strict` is `1`. */
  compare(kind: i32, a: i32, strict: i32): void {
    const text: string = this.doc.numberText(this.value)
    const limit: string = this.name(a)
    this.charge(readingCost(addSizes(toI32(text.length), toI32(limit.length))))
    const c: i32 = jsonNumberCompare(text, limit)
    if (c < -1) {
      this.stop(`a number is too large to compare with ${limit}`)
      return
    }
    const most: boolean = kind === JSON_SCHEMA_MAXIMUM || kind === JSON_SCHEMA_EXCLUSIVE_MAXIMUM
    const open: boolean = strict === 1
    const passed: boolean = c === 0 ? !open : c < 0 === most
    if (this.explains(passed)) {
      const sign: string = `${most ? "<" : ">"}${open ? "" : "="}`
      this.settle(false, `{"comparison":"${sign}","limit":${limit}}`)
    }
  }

  /** `multipleOf`: `a` is the divisor, `b` the label of its text. */
  divide(a: i32, b: i32): void {
    const t: JsonSchemaTables = this.t
    if (a < 0 || a >= toI32(t.divisors.length)) {
      this.next()
      return
    }
    const d: JsonNumberParts<JsonNumberString> = t.divisors[a]
    const text: string = this.doc.numberText(this.value)
    this.charge(readingCost(toI32(text.length)))
    const digits: JsonNumberString = new JsonNumberString(text)
    const v: JsonNumberParts<JsonNumberString> = new JsonNumberParts<JsonNumberString>(digits)
    const steps: i32 = v.code !== 0 ? -1 : jsonNumberDivideSteps(v, d)
    this.charge(steps)
    if (this.reason !== "") {
      return
    }
    const r: i32 = steps < 0 ? -1 : jsonNumberDivide(digits, v, new JsonNumberString(this.name(b)), d)
    if (r < 0) {
      this.stop(`a number is too large to divide by ${this.name(b)}`)
      return
    }
    if (this.explains(r === 1)) {
      this.settle(false, `{"multipleOf":${this.name(b)}}`)
    }
  }

  /** The six counts: `limit` is the most or the least of them allowed. */
  measured(count: i32, limit: i32, most: boolean): void {
    if (this.explains(most ? count <= limit : count >= limit)) {
      this.settle(false, `{"limit":${limit}}`)
    }
  }

  /** A keyword of numbers or strings, whose value the caller has checked the kind of. */
  scalar(kind: i32, a: i32, b: i32): void {
    if (kind === JSON_SCHEMA_MULTIPLE_OF) {
      this.divide(a, b)
      return
    }
    if (kind < JSON_SCHEMA_MULTIPLE_OF) {
      this.compare(kind, a, b)
      return
    }
    const s: string = this.doc.string(this.value)
    this.charge(readingCost(toI32(s.length)))
    if (kind === JSON_SCHEMA_PATTERN) {
      if (this.explains(this.matches(a, s))) {
        this.settle(false, `{"pattern":${jsonStringifyString(this.name(b))}}`)
      }
    } else if (kind === JSON_SCHEMA_FORMAT) {
      if (this.explains(this.format(a, s))) {
        this.settle(false, `{"format":${jsonStringifyString(this.name(b))}}`)
      }
    } else {
      this.measured(toI32(codePointLength(s)), a, kind === JSON_SCHEMA_MAX_LENGTH)
    }
  }

  /** Whether `s` has format `id`; a format not known is no reason to fail. */
  format(id: i32, s: string): boolean {
    if (id < 0) {
      return true
    }
    // Every format reads its text once, but `regex`, which builds a program.
    this.charge(id === JSON_FORMAT_REGEX ? regexWork(s) : toI32(s.length))
    if (this.reason !== "") {
      return true
    }
    if (id === JSON_SCHEMA_FORMAT_POINTER) {
      return isJsonPointer(s)
    }
    return id === JSON_SCHEMA_FORMAT_RELATIVE
      ? isRelativeJsonPointer(s)
      : jsonFormatCheck(id, s) !== JSON_FORMAT_INVALID
  }

  /** Whether to go on and compare two values, one of which holds a number too large to compare when `huge`. */
  comparable(huge: boolean): boolean {
    if (huge && this.reason === "") {
      this.stop("a number is too large to compare")
    }
    return this.reason === ""
  }

  /** Whether the value at work equals the schema's `option`, which measures `size` and, when a string, has label `text`. */
  equals(option: JsonValue, text: i32, size: i32): boolean {
    const from: JsonDocument = this.t.docOf(this.node)
    const kind: i32 = this.doc.kind(this.value)
    if (from.kind(option) !== kind) {
      return false
    }
    if (kind === JSON_VALUE_STRING) {
      this.charge(readingCost(size))
      return this.doc.stringEquals(this.value, this.name(text))
    }
    if (from.length(option) !== this.doc.length(this.value)) {
      return false
    }
    const own: i32 = measure(this.doc, this.value, this.left())
    this.charge(addSizes(measuredSize(size), measuredSize(own)))
    return this.comparable(size < 0 || own < 0) && jsonEqual(from, option, this.doc, this.value)
  }

  /** `const` and `enum`: kids `a` to `b` are the values allowed, `c` the keyword's value. */
  allowed(kind: i32, a: i32, b: i32, c: i32): void {
    const t: JsonSchemaTables = this.t
    const i: i32 = addSizes(a, this.take())
    if (i < b) {
      if (this.equals(cell(t.kidNode, i), cell(t.kidLabel, i), cell(t.kidSize, i))) {
        this.next()
      }
      return
    }
    if (!this.explains(false)) {
      return
    }
    const text: string = this.schemaText(c)
    if (this.reason === "") {
      this.settle(false, `{"${kind === JSON_SCHEMA_CONST ? "allowedValue" : "allowedValues"}":${text}}`)
    }
  }

  /** `$ref`, `$dynamicRef`, `$recursiveRef`: node `a` has to pass. */
  apply(a: i32): void {
    if (this.take() === 0) {
      this.here(a, 0)
      return
    }
    if (this.ret === 0) {
      this.childFailed()
    }
    this.next()
  }

  /** The node `$dynamicRef` or `$recursiveRef` leads to: the outermost resource in the dynamic scope that has the anchor labelled `b`, or `a`. */
  dynamicTarget(a: i32, b: i32): i32 {
    const { t, saved: s } = this
    if (b < 0 || this.step > 0) {
      return a
    }
    for (let k: i32 = 0; k < toI32(s.length); k = addSizes(k, JSON_SCHEMA_FRAME)) {
      this.charge(1)
      const found: i32 = t.dynamic.get(pairKey(cell(t.nodeResource, cell(s, k)), b)) ?? -1
      if (found >= 0) {
        return found
      }
    }
    return t.dynamic.get(pairKey(cell(t.nodeResource, this.node), b)) ?? a
  }

  /** `not`: node `a` has to fail. */
  negate(a: i32): void {
    if (this.take() === 0) {
      this.here(a, JSON_SCHEMA_QUIET)
      return
    }
    this.settle(this.ret === 0, "{}")
  }

  /** `anyOf`: `aux` is 1 once one of kids `a` to `b` passed. The rest are still read when what they evaluate counts. */
  anyOf(a: i32, b: i32): void {
    if (this.ret === 1) {
      this.aux = 1
      cutTo(this.errors, this.before)
    }
    const i: i32 = addSizes(a, this.take())
    if (this.aux === 1 && (i >= b || !this.has(JSON_SCHEMA_TRACK))) {
      this.next()
    } else if (i < b) {
      this.here(cell(this.t.kidNode, i), this.aux === 1 ? JSON_SCHEMA_QUIET : JSON_SCHEMA_CHOICE)
    } else {
      this.settle(false, "{}")
    }
  }

  /** `oneOf`: `aux` is one more than the index of the kid that passed. */
  oneOf(a: i32, b: i32): void {
    const at: i32 = this.take()
    if (this.ret === 1) {
      if (this.aux > 0) {
        if (this.explains(false)) {
          this.settle(false, `{"passingSchemas":[${below(this.aux)},${below(at)}]}`)
        }
        return
      }
      this.aux = at
    }
    const i: i32 = addSizes(a, at)
    if (i < b) {
      this.here(cell(this.t.kidNode, i), JSON_SCHEMA_CHOICE)
    } else if (this.aux > 0) {
      cutTo(this.errors, this.before)
      this.next()
    } else {
      this.settle(false, `{"passingSchemas":null}`)
    }
  }

  /** `allOf`: every kid from `a` to `b` has to pass. */
  allOf(a: i32, b: i32): void {
    const i: i32 = addSizes(a, this.take())
    if (i < b) {
      this.here(cell(this.t.kidNode, i), 0)
    } else {
      this.next()
    }
  }

  /** `if`: node `a` chooses `then` (`b`) or `else` (`c`), either of them `-1` when absent. `aux` is 1 for `then`. */
  choose(a: i32, b: i32, c: i32): void {
    const at: i32 = this.take()
    if (at === 0) {
      if (b < 0 && c < 0 && !this.has(JSON_SCHEMA_TRACK)) {
        this.next()
      } else {
        this.here(a, JSON_SCHEMA_QUIET)
      }
    } else if (at === 1) {
      this.aux = this.ret
      const branch: i32 = this.ret === 1 ? b : c
      if (branch < 0) {
        this.next()
      } else {
        this.here(branch, 0)
      }
    } else if (this.ret === 0 && !this.t.allErrors && !this.has(JSON_SCHEMA_CHOICE)) {
      this.childFailed()
    } else if (this.explains(this.ret === 1)) {
      this.settle(false, `{"failingKeyword":"${this.aux === 1 ? "then" : "else"}"}`)
    }
  }

  /** `prefixItems`: kid `a + i` for item `i`. */
  prefix(a: i32, b: i32): void {
    const at: i32 = this.take()
    const i: i32 = addSizes(a, at)
    if (i >= b || at >= this.doc.length(this.value)) {
      this.next()
      return
    }
    const item: i32 = this.doc.at(this.value, at)
    this.mark(item)
    this.enter(cell(this.t.kidNode, i), item, at, 0)
  }

  /** `items`, or `additionalItems` before 2020-12: node `a` for every item from `b` on. */
  items(kind: i32, a: i32, b: i32): void {
    const count: i32 = this.doc.length(this.value)
    if ((b > 0 || kind === JSON_SCHEMA_ADDITIONAL_ITEMS) && cell(this.t.nodeFalse, a) === 1) {
      this.mark(-1)
      if (this.explains(count <= b)) {
        this.settle(false, `{"limit":${b}}`)
      }
      return
    }
    const i: i32 = addSizes(b, this.take())
    if (i < count) {
      this.enter(a, this.doc.at(this.value, i), i, 0)
      return
    }
    this.mark(-1)
    this.next()
  }

  /** `contains`: node `a` has to pass for at least `b` items and at most `c`, or any number with `-1`. `aux` counts them. */
  contains(a: i32, b: i32, c: i32): void {
    const i: i32 = this.take()
    if (this.ret === 1) {
      this.aux = addSizes(this.aux, 1)
      // Only 2020-12 counts what `contains` matched as evaluated.
      if (this.t.dialectAt(this.node) === SCHEMA_DRAFT_2020_12) {
        this.mark(this.doc.at(this.value, below(i)))
      }
    }
    const over: boolean = c >= 0 && this.aux > c
    const enough: boolean = c < 0 && this.aux >= b && !this.has(JSON_SCHEMA_TRACK)
    const never: boolean = c >= 0 && b > c
    if (i < this.doc.length(this.value) && !over && !enough && !never) {
      // As in ajv, the first error alone is `contains` itself, but not below a choice.
      const shown: boolean = this.t.allErrors || this.has(JSON_SCHEMA_CHOICE)
      this.enter(a, this.doc.at(this.value, i), i, shown ? JSON_SCHEMA_CHOICE : JSON_SCHEMA_QUIET)
      return
    }
    const passed: boolean = this.aux >= b && !over
    if (passed) {
      cutTo(this.errors, this.before)
    }
    if (this.explains(passed)) {
      this.settle(false, c < 0 ? `{"minContains":${b}}` : `{"minContains":${b},"maxContains":${c}}`)
    }
  }

  /** `uniqueItems`. */
  unique(): void {
    const v: i32 = this.value
    if (this.doc.length(v) < 2) {
      this.next()
      return
    }
    const read: i32 = measure(this.doc, v, this.left())
    const size: i32 = measuredSize(read)
    this.charge(addSizes(size, size))
    if (!this.comparable(read < 0)) {
      return
    }
    const later: i32 = jsonEqualFirstDuplicate(this.doc, v)
    if (!this.explains(later < 0)) {
      return
    }
    this.charge(size)
    const text: string = jsonEqualCanonical(this.doc, this.doc.at(v, later))
    let earlier: i32 = 0
    while (earlier < later && jsonEqualCanonical(this.doc, this.doc.at(v, earlier)) !== text) {
      earlier++
    }
    this.settle(false, `{"i":${later},"j":${earlier}}`)
  }

  /** `required`: the label of each kid from `a` to `b` names a member. */
  required(a: i32, b: i32): void {
    const i: i32 = addSizes(a, this.take())
    if (i >= b) {
      this.next()
      return
    }
    const label: i32 = cell(this.t.kidLabel, i)
    if (this.member(label) < 0 && !this.unseen()) {
      this.report(`{"missingProperty":${jsonStringifyString(this.name(label))}}`)
    }
  }

  /** `dependentRequired`, or the arrays of `dependencies`: when the member a kid from `a` to `b` names is there, so must be those its own run of kids names. */
  dependentRequired(a: i32, b: i32): void {
    const t: JsonSchemaTables = this.t
    const i: i32 = addSizes(a, this.step)
    if (i >= b) {
      this.next()
      return
    }
    const property: i32 = cell(t.kidLabel, i)
    const from: i32 = cell(t.kidNode, i)
    const to: i32 = cell(t.kidSize, i)
    const k: i32 = addSizes(from, this.aux)
    if (k >= to || (this.aux === 0 && this.member(property) < 0)) {
      this.step = addSizes(this.step, 1)
      this.aux = 0
      return
    }
    this.aux = addSizes(this.aux, 1)
    const label: i32 = cell(t.kidLabel, k)
    if (this.member(label) >= 0 || this.unseen()) {
      return
    }
    const names: string[] = []
    for (let j: i32 = from; j < to; j++) {
      names.push(this.name(cell(t.kidLabel, j)))
    }
    this.report(
      `{"property":${jsonStringifyString(this.name(property))},"missingProperty":${jsonStringifyString(this.name(label))},"depsCount":${names.length},"deps":${jsonStringifyString(names.join(", "))}}`
    )
  }

  /** `dependentSchemas`: a kid's node has to pass when the member its label names is there. */
  dependentSchemas(a: i32, b: i32): void {
    const i: i32 = addSizes(a, this.take())
    if (i >= b) {
      this.next()
    } else if (this.member(cell(this.t.kidLabel, i)) >= 0) {
      this.here(cell(this.t.kidNode, i), 0)
    }
  }

  /** `propertyNames`: node `a` for every member's name, as a string. */
  propertyNames(a: i32): void {
    const i: i32 = this.take()
    if (this.ret === 0) {
      const failed: string = this.key(below(i))
      if (!this.unseen()) {
        this.report(`{"propertyName":${jsonStringifyString(failed)}}`)
      }
      if (this.op === this.end) {
        return
      }
    }
    if (i >= this.doc.length(this.value)) {
      this.next()
      return
    }
    const key: string = this.key(i)
    this.scratch.clear()
    const name: i32 = toI32(key.length) > JSON_SCHEMA_MAX_NAME_BYTES ? -1 : this.scratch.newString(key)
    if (name < 0) {
      this.stop("a member's name is too long to check")
      return
    }
    const object: i32 = this.value
    this.enter(a, name, JSON_SCHEMA_BY_NAME, JSON_SCHEMA_CHOICE)
    this.doc = this.scratch
    this.nameOf = object
  }

  /** `properties`: a kid's node for the member its label names. */
  properties(a: i32, b: i32): void {
    const i: i32 = addSizes(a, this.take())
    if (i >= b) {
      this.next()
      return
    }
    const label: i32 = cell(this.t.kidLabel, i)
    const v: i32 = this.member(label)
    if (v >= 0) {
      this.mark(v)
      this.enter(cell(this.t.kidNode, i), v, reachLabel(label), 0)
    }
  }

  /** `patternProperties`: a kid's node for each member whose name its pattern matches. `aux` is the kid, `step` the member. */
  patternProperties(a: i32, b: i32): void {
    const kid: i32 = addSizes(a, this.aux)
    if (kid >= b) {
      this.next()
      return
    }
    const i: i32 = this.take()
    if (i >= this.doc.length(this.value)) {
      this.step = 0
      this.aux = addSizes(this.aux, 1)
      return
    }
    if (this.matches(cell(this.t.kidLabel, kid), this.key(i))) {
      const v: i32 = this.doc.at(this.value, i)
      this.mark(v)
      this.enter(cell(this.t.kidNode, kid), v, i, 0)
    }
  }

  /** `additionalProperties`: node `a` for each member `properties` does not name and none of the patterns of kids `b` to `c` matches. */
  additional(a: i32, b: i32, c: i32): void {
    const t: JsonSchemaTables = this.t
    const i: i32 = this.take()
    if (i >= this.doc.length(this.value)) {
      this.mark(-1)
      this.next()
      return
    }
    const key: string = this.key(i)
    const label: i32 = t.labelOf.get(key) ?? -1
    if (label >= 0 && t.named.has(pairKey(this.op, label))) {
      return
    }
    for (let k: i32 = b; k < c && this.reason === ""; k++) {
      if (this.matches(cell(t.kidLabel, k), key)) {
        return
      }
    }
    if (cell(t.nodeFalse, a) === 1) {
      if (!this.unseen()) {
        this.report(`{"additionalProperty":${jsonStringifyString(key)}}`)
      }
    } else {
      this.enter(a, this.doc.at(this.value, i), i, 0)
    }
  }

  /** Put the index of every member or item that nothing evaluated on `todo`. */
  collect(): void {
    const { marks, start } = this
    for (let k: i32 = start; k < toI32(marks.length); k++) {
      this.charge(1)
      if (cell(marks, k) < 0 || this.reason !== "") {
        return
      }
    }
    const seen: Set<i32> = new Set<i32>()
    for (let k: i32 = start; k < toI32(marks.length); k++) {
      seen.add(cell(marks, k))
    }
    const count: i32 = this.doc.length(this.value)
    this.charge(count)
    for (let i: i32 = 0; i < count; i++) {
      if (!seen.has(this.doc.at(this.value, i))) {
        this.todo.push(i)
      }
    }
  }

  /** `unevaluatedItems` and `unevaluatedProperties`: node `a` for each index `collect` put on `todo` from `aux` on. */
  unevaluated(kind: i32, a: i32): void {
    const at: i32 = this.take()
    if (at === 0) {
      this.aux = toI32(this.todo.length)
      this.collect()
    }
    const i: i32 = cell(this.todo, addSizes(this.aux, at))
    if (i < 0) {
      cutTo(this.todo, this.aux)
      this.mark(-1)
      this.next()
      return
    }
    if (cell(this.t.nodeFalse, a) !== 1) {
      this.enter(a, this.doc.at(this.value, i), i, 0)
      return
    }
    if (kind === JSON_SCHEMA_UNEVALUATED_PROPERTIES) {
      const key: string = this.key(i)
      if (!this.unseen()) {
        this.report(`{"unevaluatedProperty":${jsonStringifyString(key)}}`)
      }
      return
    }
    // One error for the array, as ajv has it, with the first index at fault.
    cutTo(this.todo, this.aux)
    this.mark(-1)
    if (this.explains(false)) {
      this.settle(false, `{"limit":${i}}`)
    }
  }

  /** The operations that only an array has. */
  array(kind: i32, a: i32, b: i32, c: i32): void {
    switch (kind) {
      case JSON_SCHEMA_MAX_ITEMS:
      case JSON_SCHEMA_MIN_ITEMS:
        this.measured(this.doc.length(this.value), a, kind === JSON_SCHEMA_MAX_ITEMS)
        break
      case JSON_SCHEMA_PREFIX_ITEMS:
        this.prefix(a, b)
        break
      case JSON_SCHEMA_ADDITIONAL_ITEMS:
      case JSON_SCHEMA_ITEMS:
        this.items(kind, a, b)
        break
      case JSON_SCHEMA_CONTAINS:
        this.contains(a, b, c)
        break
      case JSON_SCHEMA_UNIQUE_ITEMS:
        this.unique()
        break
      default:
        this.unevaluated(kind, a)
    }
  }

  /** The operations that only an object has. */
  object(kind: i32, a: i32, b: i32, c: i32): void {
    switch (kind) {
      case JSON_SCHEMA_MAX_PROPERTIES:
      case JSON_SCHEMA_MIN_PROPERTIES:
        this.measured(this.doc.length(this.value), a, kind === JSON_SCHEMA_MAX_PROPERTIES)
        break
      case JSON_SCHEMA_REQUIRED:
        this.required(a, b)
        break
      case JSON_SCHEMA_PROPERTY_NAMES:
        this.propertyNames(a)
        break
      case JSON_SCHEMA_ADDITIONAL_PROPERTIES:
        this.additional(a, b, c)
        break
      case JSON_SCHEMA_PROPERTIES:
        this.properties(a, b)
        break
      case JSON_SCHEMA_PATTERN_PROPERTIES:
        this.patternProperties(a, b)
        break
      case JSON_SCHEMA_DEPENDENCIES:
      case JSON_SCHEMA_DEPENDENT_REQUIRED:
        this.dependentRequired(a, b)
        break
      case JSON_SCHEMA_DEPENDENT_SCHEMAS:
        this.dependentSchemas(a, b)
        break
      default:
        this.unevaluated(kind, a)
    }
  }

  /** The operations that take a value of any kind. */
  any(kind: i32, a: i32, b: i32, c: i32): void {
    switch (kind) {
      case JSON_SCHEMA_FALSE:
        this.settle(false, "{}")
        break
      case JSON_SCHEMA_TYPE:
        this.type(a, b)
        break
      case JSON_SCHEMA_DYNAMIC_REF:
      case JSON_SCHEMA_RECURSIVE_REF:
        this.apply(this.dynamicTarget(a, b))
        break
      case JSON_SCHEMA_REF:
        this.apply(a)
        break
      case JSON_SCHEMA_CONST:
      case JSON_SCHEMA_ENUM:
        this.allowed(kind, a, b, c)
        break
      case JSON_SCHEMA_NOT:
        this.negate(a)
        break
      case JSON_SCHEMA_ANY_OF:
        this.anyOf(a, b)
        break
      case JSON_SCHEMA_ONE_OF:
        this.oneOf(a, b)
        break
      case JSON_SCHEMA_ALL_OF:
        this.allOf(a, b)
        break
      default:
        this.choose(a, b, c)
    }
  }

  /** Take one step of the operation at work, which passes a value of a kind it does not speak of. */
  advance(): void {
    const { t, op } = this
    const kind: i32 = cell(t.opKind, op)
    const a: i32 = cell(t.opA, op)
    const b: i32 = cell(t.opB, op)
    const c: i32 = cell(t.opC, op)
    const is: i32 = this.doc.kind(this.value)
    this.charge(1)
    if (this.has(JSON_SCHEMA_ENDING) && !isGeneral(kind)) {
      this.op = this.end
      return
    }
    if (this.ret === 0 && eachPasses(kind)) {
      this.ret = -1
      this.childFailed()
      if (this.op === this.end) {
        return
      }
    }
    if (kind <= JSON_SCHEMA_TYPE || isGeneral(kind)) {
      this.any(kind, a, b, c)
    } else if (kind <= JSON_SCHEMA_FORMAT) {
      if (is === (kind <= JSON_SCHEMA_MULTIPLE_OF ? JSON_VALUE_NUMBER : JSON_VALUE_STRING)) {
        this.scalar(kind, a, b)
      } else {
        this.next()
      }
    } else if (kind <= JSON_SCHEMA_UNEVALUATED_ITEMS) {
      if (is === JSON_VALUE_ARRAY) {
        this.array(kind, a, b, c)
      } else {
        this.next()
      }
    } else if (is === JSON_VALUE_OBJECT) {
      this.object(kind, a, b, c)
    } else {
      this.next()
    }
  }

  /** Walk the whole value `restart` stood at, and answer. */
  run(): SchemaResult {
    while (this.reason === "") {
      if (this.op < this.end) {
        this.advance()
      } else if (this.saved.length === 0) {
        break
      } else {
        this.leave()
      }
    }
    if (this.reason !== "") {
      return new SchemaResult(SCHEMA_UNUSABLE, this.reason, [], toI64(this.work))
    }
    if (this.has(JSON_SCHEMA_FAILED)) {
      const errors: SchemaError[] = this.errors
      this.errors = []
      return new SchemaResult(SCHEMA_INVALID, "", errors, toI64(this.work))
    }
    return new SchemaResult(SCHEMA_VALID, "", [], toI64(this.work))
  }
}

/**
 * A compiled schema, from `SchemaCompiler.compile`. It can validate any number
 * of values, from any documents.
 *
 * It reads `const` and `enum` out of the schema's own document and those of the
 * added resources it reached, so they have to stay as they were. Do not clear one, parse
 * into it again or change a member of it: `validate` answers `SCHEMA_UNUSABLE` where it notices,
 * and it does not always notice.
 */
export class Schema {
  /** @internal */
  tables: JsonSchemaTables
  /** @internal */
  walk: JsonSchemaRun

  /**
   * @internal
   * @param tables - the compiled operations.
   */
  constructor(tables: JsonSchemaTables) {
    this.tables = tables
    this.walk = new JsonSchemaRun(tables)
  }

  /**
   * Check one value.
   *
   * @param doc - the document the value is in, which may be the schema's own.
   * @param value - the value's handle: a root, or anything inside one.
   * @returns whether the value is valid, its errors when it is not, and a
   *   reason when a limit left the question open.
   */
  validate(doc: JsonDocument, value: JsonValue): SchemaResult {
    if (!this.tables.intact()) {
      return new SchemaResult(
        SCHEMA_UNUSABLE,
        "the schema's document has changed since it was compiled",
        [],
        0
      )
    }
    if (doc.kind(value) === JSON_VALUE_NONE) {
      return new SchemaResult(SCHEMA_UNUSABLE, "the handle names no value in this document", [], 0)
    }
    this.walk.restart(doc, value)
    return this.walk.run()
  }
}

/** Compiles schemas; what is set here holds for the schemas compiled after it. */
export class SchemaCompiler {
  /** @internal */
  allErrors: boolean
  /** @internal */
  assertFormats: boolean
  /** @internal */
  maxWork: i64
  /** @internal */
  dialect: i32
  /** @internal */
  patternSource: PatternSource | null
  /** @internal */
  base: string
  /** @internal */
  added: JsonSchemaResources
  /** @internal */
  absent: string[]

  /**
   * A compiler that reads each schema under the dialect its `$schema` names,
   * stops at the first error, takes `format` as an annotation, gives patterns
   * to `nish/regex` as they are written, allows `JSON_SCHEMA_MAX_WORK` steps,
   * and holds no resource but the schema it compiles.
   */
  constructor() {
    this.dialect = SCHEMA_DIALECT_AUTO
    this.patternSource = null
    this.allErrors = false
    this.assertFormats = false
    this.maxWork = JSON_SCHEMA_MAX_WORK
    this.base = JSON_SCHEMA_BASE
    this.added = new JsonSchemaResources()
    this.absent = []
  }

  /**
   * Choose the dialect schemas are read under, whatever their `$schema` says.
   * An added resource whose `$schema` names a dialect is still read under that
   * one.
   *
   * @param dialect - `SCHEMA_DRAFT_04`, `SCHEMA_DRAFT_06`, `SCHEMA_DRAFT_07`,
   *   `SCHEMA_DRAFT_2019_09` or `SCHEMA_DRAFT_2020_12`; or
   *   `SCHEMA_DIALECT_AUTO`, which goes by the root's `$schema` and takes
   *   draft-07 when there is none. `compile` refuses any other number.
   */
  setDialect(dialect: i32): void {
    this.dialect = dialect
  }

  /**
   * Set what turns a pattern as a schema writes it into one `nish/regex` reads.
   *
   * @param translate - called while a schema compiles, once for each distinct
   *   text among its `pattern`s and the keys of its `patternProperties`; what it
   *   returns is compiled in the text's place. Errors name the pattern as the
   *   schema has it.
   */
  setPatternSource(translate: PatternSource): void {
    this.patternSource = translate
  }

  /**
   * Choose between the first error and all of them.
   *
   * @param all - `true` to go on after a failure and list every one.
   */
  setAllErrors(all: boolean): void {
    this.allErrors = all
  }

  /**
   * Choose what `format` does.
   *
   * @param assert - `true` to fail a string that does not have its format.
   */
  setAssertFormats(assert: boolean): void {
    this.assertFormats = assert
  }

  /**
   * Set how much one `validate` may do before it answers `SCHEMA_UNUSABLE`.
   * `SchemaResult.work` says what a call took.
   *
   * @param steps - the most steps; `JSON_SCHEMA_MAX_WORK` is what holds without this.
   */
  setMaxWork(steps: i64): void {
    const most: i64 = steps > JSON_SCHEMA_WORK_CEILING ? JSON_SCHEMA_WORK_CEILING : steps
    this.maxWork = most < 0 ? 0 : most
  }

  /**
   * Say where the schemas compiled after this were loaded from. Their relative
   * references, and a relative `$id` at the root, resolve against it.
   *
   * @param uri - an absolute URI, such as `file:///schemas/order.json`. Without
   *   this it is `json-schema:///`, which a relative one is resolved against,
   *   and not the base set before. An empty fragment at its end is dropped.
   * @returns `true`, or `false` when `uri` is not a URI or has a fragment, and
   *   then the base stays as it was.
   */
  setBaseUri(uri: string): boolean {
    const whole: string | null = resourceUri(uri)
    if (whole === null) {
      return false
    }
    this.base = whole
    return true
  }

  /**
   * Hold a document for references to lead to. Every schema compiled after this
   * may use it, and only the resources a schema reaches are read.
   *
   * @param uri - the absolute URI the resource is known by: one of those
   *   `missing` lists. A relative one is resolved against `json-schema:///`,
   *   and not the base `setBaseUri` set, so no reference in a schema with
   *   another base finds it. An empty fragment at its end is dropped. Once the
   *   resource is read its own `$id` is a second name for it. A resource added
   *   under the same URI before is replaced.
   * @param doc - the document the resource is in. Leave it as it is while the
   *   compiler or a schema that reached the resource is used.
   * @param root - the resource's handle.
   * @returns `true`, or `false` when `uri` is not a URI or has a fragment, or
   *   `root` names no value in `doc`, and then nothing is added.
   */
  addResource(uri: string, doc: JsonDocument, root: JsonValue): boolean {
    const whole: string | null = resourceUri(uri)
    if (whole === null || doc.kind(root) === JSON_VALUE_NONE) {
      return false
    }
    this.added.put(whole, doc, root)
    return true
  }

  /**
   * The resources the last `compile` needed and did not hold.
   *
   * @returns the absolute URI of each, once, in the order the schema names
   *   them; empty when `compile` answered a schema or failed for another
   *   reason.
   */
  missing(): string[] {
    return this.absent
  }

  /**
   * Compile the schema `value` of `doc`, and every subschema in it, reached
   * or not.
   *
   * @param doc - the document the schema is in. Leave it as it is while the
   *   compiled schema is used.
   * @param value - the schema's handle: the document's root, or a schema
   *   inside it. References resolve inside that value and the resources
   *   `addResource` gave.
   * @returns the schema, or why it cannot be used: the JSON Pointer of the
   *   keyword at fault, then what is wrong with it.
   */
  compile(doc: JsonDocument, value: JsonValue): Result<Schema, string> {
    const builder: JsonSchemaBuilder = this.start(doc, value).orReturn()
    return this.advance(builder)
  }

  /**
   * What `compile` does before it reads the schema.
   * @internal
   */
  start(doc: JsonDocument, value: JsonValue): Result<JsonSchemaBuilder, string> {
    this.absent = []
    if (doc.kind(value) === JSON_VALUE_NONE) {
      return Err("#: the handle names no value in this document")
    }
    let dialect: i32 = this.dialect
    if (dialect === SCHEMA_DIALECT_AUTO) {
      const named = dialectOf(doc, value, "#", SCHEMA_DRAFT_07)
      if (named.isErr()) {
        return Err(named.error)
      }
      dialect = named.value
    } else if (!isDialect(dialect)) {
      return Err(`#: ${dialect} is not a dialect this module knows`)
    }
    const tables: JsonSchemaTables = new JsonSchemaTables(doc, value, dialect)
    tables.allErrors = this.allErrors
    tables.maxWork = this.maxWork
    return Ok(
      new JsonSchemaBuilder(
        tables,
        this.added,
        this.base,
        this.dialect !== SCHEMA_DIALECT_AUTO,
        this.assertFormats,
        this.patternSource
      )
    )
  }

  /**
   * The rest of `compile`. After an error with `missing` resources it may be
   * called again once they are added: it goes on from where it stopped, so the
   * limits of one compile, its memory with them, hold over all the calls.
   * @internal
   */
  advance(builder: JsonSchemaBuilder): Result<Schema, string> {
    builder.build()
    this.absent = builder.missing
    if (builder.error !== "") {
      return Err(builder.error)
    }
    return Ok(new Schema(builder.t))
  }
}
