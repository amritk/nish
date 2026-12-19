// The module `nish schema` writes from a JSON Schema document
// (docs/wp62-json-schema-classes.md §4–§6, §9.3): one exported class per
// object schema, its fields in `properties` order, with the typed-JSON
// options `rename`, `optional` and `unknown`. Stage S2 reads plain objects:
// scalars, strings, arrays of them or of objects, required and optional
// fields, and `additionalProperties` as `unknown`. Every other keyword is
// refused with its JSON Pointer, so a schema this stage cannot represent
// whole never yields a class that quietly decodes more than it allows. The
// text depends only on the schema, its file name and the flags, so the
// output is byte-deterministic.

import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
} from "nish/json-value"
import { jsonNumberCompare } from "nish/json-number"
import { jsonPointerEscape } from "nish/json-pointer"
import { isDigit } from "./lexer"
import { addJsonQuoted, StringBuilder } from "./strings"

/** The flags that change what `nish schema` writes (§9.2). */
export class SchemaOptions {
  root: string = ""
  namePointers: string[] = []
  nameValues: string[] = []
  allowUnknown: string[] = []
  exactNumbers: boolean = false
  camel: boolean = false
  dropVendor: boolean = false
}

/** One field of a generated class. */
class SchemaField {
  name: string = ""
  key: string = ""
  pointer: string = ""
  type: string = ""
  /** The initializer, or "" when the constructor assigns `ctorValue`. */
  init: string = ""
  ctorValue: string = ""
  optional: boolean = false
  comments: string[] = []
  doc: string[] = []
}

/** One generated class. */
class SchemaClass {
  name: string = ""
  pointer: string = ""
  unknownError: boolean = false
  comments: string[] = []
  doc: string[] = []
  fields: SchemaField[] = []
}

/** A field's type and its zero, before any default is read. */
class SchemaType {
  text: string = ""
  /** "" for a literal-initialized scalar; else what the constructor assigns. */
  ctorValue: string = ""
  zero: string = ""
}

/** The JSDoc lines and `//` comments a schema's annotations give. */
class SchemaDoc {
  head: string[] = []
  body: string[] = []
  tags: string[] = []
  comments: string[] = []
}

const REF_KEYWORDS = (): string[] => [
  "$ref",
  "$defs",
  "definitions",
  "$dynamicRef",
  "$dynamicAnchor",
  "$anchor",
  "$recursiveRef",
  "$recursiveAnchor",
  "$vocabulary",
]

const S3_KEYWORDS = (): string[] => [
  "oneOf",
  "anyOf",
  "allOf",
  "not",
  "if",
  "then",
  "else",
  "discriminator",
  "nullable",
  "propertyNames",
  "patternProperties",
  "dependentRequired",
  "dependentSchemas",
  "dependencies",
  "unevaluatedProperties",
  "unevaluatedItems",
  "prefixItems",
  "additionalItems",
  "contains",
  "contentSchema",
  "x-nish",
]

const S4_KEYWORDS = (): string[] => [
  "minLength",
  "maxLength",
  "pattern",
  "format",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  "minItems",
  "maxItems",
  "uniqueItems",
  "enum",
  "const",
  "minProperties",
  "maxProperties",
  "minContains",
  "maxContains",
]

/** The bounds an integer field's range is read from (§4.3). */
const INT_BOUND_KEYWORDS = (): string[] => ["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum"]

/** Annotations read as text: a value of any other kind would be dropped. */
const TEXT_ANNOTATIONS = (): string[] => ["title", "description", "$comment"]

/** Annotations read as flags: a value of any other kind would be dropped. */
const FLAG_ANNOTATIONS = (): string[] => ["deprecated", "readOnly", "writeOnly"]

/** Keywords a schema in this stage may hold; `$schema` and `$id` only at the root. */
const KNOWN_KEYWORDS = (): string[] => [
  "type",
  "properties",
  "required",
  "additionalProperties",
  "items",
  "title",
  "description",
  "examples",
  "example",
  "deprecated",
  "readOnly",
  "writeOnly",
  "default",
  "$comment",
  "externalDocs",
  "xml",
  "contentEncoding",
  "contentMediaType",
]

/**
 * Class names a generated module may not declare: the language's own types,
 * names it forbids, and the classes of the `nish/json-typed` modules a
 * decoding program imports, since a class name is program-wide.
 */
const TAKEN_CLASS_NAMES = (): string[] => [
  "Array",
  "BigInt64Array",
  "BigUint64Array",
  "Error",
  "Failure",
  "FailureField",
  "Float32Array",
  "Float64Array",
  "Function",
  "Int16Array",
  "Int32Array",
  "Int8Array",
  "JsonDecoder",
  "JsonLimits",
  "JsonNumber",
  "JsonRaw",
  "JsonTokenizer",
  "JsonWriter",
  "Map",
  "Proxy",
  "PublicFailure",
  "ReadonlyArray",
  "Reflect",
  "Result",
  "Symbol",
  "Uint16Array",
  "Uint32Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "integer",
  "undefined",
]

/** Words a field may not be named; such a name gets a trailing `_`. */
const RESERVED = (): string[] => [
  "break",
  "case",
  "catch",
  "class",
  "const",
  "constructor",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "null",
  "return",
  "static",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "undefined",
  "var",
  "void",
  "while",
  "with",
  "yield",
]

/**
 * Whether `text` is a JSON integer in plain digits: `1E2` and `100.0` are
 * integral, but `JsonDocument.i64` reads them as 0.
 */
const isPlainInteger = (text: string): boolean => {
  let i = text.startsWith("-") ? 1 : 0
  if (i >= text.length) {
    return false
  }
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    if (c < 48 || c > 57) {
      return false
    }
    i++
  }
  return true
}

/** The integer types an integer schema narrows to, with their ranges (§4.3). */
const INT_TYPES = (): string[] => ["u32", "i32", "u64", "i64"]
const INT_MIN = (): string[] => ["0", "-2147483648", "0", "-9223372036854775808"]
const INT_MAX = (): string[] => ["4294967295", "2147483647", "18446744073709551615", "9223372036854775807"]
/** One below each minimum and one above each maximum: the exclusive spellings. */
const INT_MIN_EXCL = (): string[] => ["-1", "-2147483649", "-1", "-9223372036854775809"]
const INT_MAX_EXCL = (): string[] => [
  "4294967296",
  "2147483648",
  "18446744073709551616",
  "9223372036854775808",
]

const listHas = (list: string[], s: string): boolean => {
  for (let i = 0; i < list.length; i++) {
    if (list[i] === s) {
      return true
    }
  }
  return false
}

const isLetter = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
const isLower = (c: i32): boolean => c >= 97 && c <= 122

/**
 * `key` as an identifier (§6): illegal characters dropped with the next letter
 * capitalised, `_` before a leading digit, `field` for nothing left; with
 * `camel`, `_` between words goes too.
 */
const identifierOf = (key: string, camel: boolean): string => {
  const out = new StringBuilder()
  let upper = false
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i)
    const legal = isLetter(c) || isDigit(c) || (c === 95 && !(camel && !out.isEmpty()))
    if (!legal) {
      upper = !out.isEmpty()
    } else if (upper && isLower(c)) {
      out.addChar(c - 32)
      upper = false
    } else {
      out.addChar(c)
      upper = false
    }
  }
  let name = out.toText()
  if (name.length === 0) {
    return "field"
  }
  if (isDigit(name.charCodeAt(0))) {
    name = `_${name}`
  }
  return name
}

/** `text` as a class name: every word capitalised, illegal characters dropped. */
const pascalOf = (text: string): string => {
  const out = new StringBuilder()
  let upper = true
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (isLetter(c) || isDigit(c)) {
      out.addChar(upper && isLower(c) ? c - 32 : c)
      upper = false
    } else {
      upper = true
    }
  }
  const name = out.toText()
  if (name.length === 0) {
    return "Schema"
  }
  if (isDigit(name.charCodeAt(0))) {
    return `_${name}`
  }
  return name
}

/** One line of a JSDoc body, made safe: `*\/` for `*` `/`, `\@` for a leading `@`. */
const docLine = (line: string): string => {
  const out = new StringBuilder()
  let lead = true
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i)
    if (c === 13) {
      continue
    }
    if (lead && c === 64) {
      out.add("\\@")
      lead = false
      continue
    }
    if (c !== 32 && c !== 9) {
      lead = false
    }
    out.addChar(c)
    if (c === 42 && i + 1 < line.length && line.charCodeAt(i + 1) === 47) {
      out.add("\\")
    }
  }
  return out.toText()
}

/**
 * `text`'s lines, for `//` comments: split at every line terminator a
 * TypeScript comment ends at (`\n`, `\r`, U+2028, U+2029), so no text the
 * schema or the command line holds can end a comment and become code.
 */
const commentLines = (text: string): string[] => {
  const lines: string[] = []
  let start = 0
  let i = 0
  while (i < text.length) {
    const width = lineBreakWidth(text, i)
    if (width === 0) {
      i++
      continue
    }
    const from = start
    const to = i
    if (from >= 0 && from <= text.length && to >= 0 && to <= text.length && from <= to) {
      lines.push(text.substring(from, to))
    }
    i += width
    start = i
  }
  if (start >= 0 && start <= text.length) {
    lines.push(text.substring(start))
  }
  return lines
}

/**
 * How many code units the line terminator at `i` spans, or 0 when there is
 * none: `\r\n` is one, and U+2028 and U+2029 are one UTF-16 unit or, where
 * strings are UTF-8 bytes as in the compiled compiler, three.
 */
const lineBreakWidth = (text: string, i: number): number => {
  const c = text.charCodeAt(i)
  if (c === 10 || c === 0x2028 || c === 0x2029) {
    return 1
  }
  if (c === 13) {
    return i + 1 < text.length && text.charCodeAt(i + 1) === 10 ? 2 : 1
  }
  if (c === 0xe2 && i + 2 < text.length && text.charCodeAt(i + 1) === 0x80) {
    const last = text.charCodeAt(i + 2)
    return last === 0xa8 || last === 0xa9 ? 3 : 0
  }
  return 0
}

/** `text`'s lines, each made safe for a JSDoc body. */
const docLines = (text: string): string[] => commentLines(text).map((line) => docLine(line))

/** Whether `text` holds nothing but spaces, tabs and line terminators. */
const isBlankSchemaText = (text: string): boolean => {
  let i = 0
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    const width = c === 32 || c === 9 ? 1 : lineBreakWidth(text, i)
    if (width === 0) {
      return false
    }
    i += width
  }
  return true
}

/** `text` on one JSDoc line: its lines made safe and joined with spaces. */
const schemaDocText = (text: string): string => docLines(text).join(" ")

/** The generator's state over one parsed schema. */
export class SchemaGen {
  doc: JsonDocument
  options: SchemaOptions
  classes: SchemaClass[] = []
  /** The first refusal, `#<pointer>: <message>`, or "". */
  failure: string = ""
  warnings: string[] = []
  usesJsonNumber: boolean = false
  schemaId: string = ""
  nameUsed: boolean[] = []

  constructor(doc: JsonDocument, options: SchemaOptions) {
    this.doc = doc
    this.options = options
    for (let i = 0; i < options.namePointers.length; i++) {
      this.nameUsed.push(false)
    }
  }

  refuse(pointer: string, message: string): boolean {
    if (this.failure.length === 0) {
      this.failure = `#${pointer}: ${message}`
    }
    return false
  }

  /** The `--name` given for `pointer`, marked used, or "". */
  nameFor(pointer: string): string {
    if (this.options.namePointers.length === 0) {
      return ""
    }
    const full = `#${pointer}`
    for (let i = 0; i < this.options.namePointers.length && i < this.options.nameValues.length; i++) {
      if (this.options.namePointers[i] === full) {
        if (i < this.nameUsed.length) {
          this.nameUsed[i] = true
        }
        return this.options.nameValues[i]
      }
    }
    return ""
  }

  /** Refuses any keyword of the schema at `v` that this stage does not read. */
  checkKeywords(v: i32, pointer: string, root: boolean): boolean {
    const doc = this.doc
    const known = KNOWN_KEYWORDS()
    const refs = REF_KEYWORDS()
    const s3 = S3_KEYWORDS()
    const s4 = S4_KEYWORDS()
    const bounds = INT_BOUND_KEYWORDS()
    // Whether a bound S2 reads as a type is decided by the schema, not by
    // which bound it is, so both answers are read once, outside the loop.
    const enumOk = this.allowedBound(v, "enum")
    const boundOk = this.allowedBound(v, "minimum")
    const n = doc.length(v)
    // The loop only finds the first refused key and why, so nothing a pass
    // allocates outlives it; the message is built once, after the loop.
    let bad = -1
    let reason = 0
    for (let i = 0; i < n && bad < 0; i++) {
      const key = doc.keyAt(v, i)
      if (listHas(known, key)) {
        reason = 0
      } else if (key === "$schema" || key === "$id") {
        reason = root ? 0 : 1
      } else if (listHas(refs, key)) {
        reason = 2
      } else if (listHas(s3, key)) {
        reason = 3
      } else if (listHas(s4, key)) {
        const ok = key === "enum" ? enumOk : boundOk && listHas(bounds, key)
        reason = ok ? 0 : 4
      } else if (key.startsWith("x-") || listHas(this.options.allowUnknown, key)) {
        reason = 0
      } else {
        reason = 5
      }
      if (reason !== 0) {
        bad = i
      }
    }
    if (bad < 0) {
      return true
    }
    const key = doc.keyAt(v, bad)
    const at = `${pointer}/${jsonPointerEscape(key)}`
    if (reason === 1) {
      return this.refuse(at, `\`${key}\` is read only at the root`)
    }
    if (reason === 2) {
      return this.refuse(at, `\`${key}\`: references and definitions land in WP62 S3`)
    }
    if (reason === 3) {
      return this.refuse(at, `\`${key}\` lands in WP62 S3`)
    }
    if (reason === 4) {
      return this.refuse(at, `\`${key}\` is a validation keyword; validation lands in WP62 S4`)
    }
    return this.refuse(at, `unknown keyword \`${key}\`; --allow-unknown ${key} keeps it as a JSDoc tag`)
  }

  /**
   * Refuses an annotation whose value is not the kind its JSDoc tag reads,
   * which would otherwise be dropped from the output without a word.
   */
  checkAnnotations(v: i32, pointer: string): boolean {
    const doc = this.doc
    const text = TEXT_ANNOTATIONS()
    const flags = FLAG_ANNOTATIONS()
    for (let i = 0; i < text.length; i++) {
      const x = doc.get(v, text[i])
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_STRING) {
        return this.annotationRefused(pointer, text[i], "a string")
      }
    }
    for (let i = 0; i < flags.length; i++) {
      const x = doc.get(v, flags[i])
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_BOOLEAN) {
        return this.annotationRefused(pointer, flags[i], "a boolean")
      }
    }
    const examples = doc.get(v, "examples")
    if (examples >= 0 && doc.kind(examples) !== JSON_VALUE_ARRAY) {
      return this.annotationRefused(pointer, "examples", "an array")
    }
    return true
  }

  /** Refuses the annotation `key` at `pointer`, which is not `kind`. */
  annotationRefused(pointer: string, key: string, kind: string): boolean {
    return this.refuse(`${pointer}/${jsonPointerEscape(key)}`, `\`${key}\` is not ${kind}`)
  }

  /** Whether `key` on the schema at `v` is one S2 reads as a type, not a check. */
  allowedBound(v: i32, key: string): boolean {
    const doc = this.doc
    const type = doc.get(v, "type")
    const typeName = type >= 0 && doc.kind(type) === JSON_VALUE_STRING ? doc.string(type) : ""
    if (key === "enum") {
      if (typeName !== "boolean") {
        return false
      }
      const e = doc.get(v, "enum")
      if (doc.kind(e) !== JSON_VALUE_ARRAY || doc.length(e) !== 2) {
        return false
      }
      const a = doc.at(e, 0)
      const b = doc.at(e, 1)
      return (
        doc.kind(a) === JSON_VALUE_BOOLEAN &&
        doc.kind(b) === JSON_VALUE_BOOLEAN &&
        doc.boolean(a) !== doc.boolean(b)
      )
    }
    if (typeName !== "integer" || this.options.exactNumbers) {
      return false
    }
    if (!listHas(INT_BOUND_KEYWORDS(), key)) {
      return false
    }
    return this.intType(v).length > 0
  }

  /** `v`'s number text when it is a number, else "". */
  numberAt(v: i32, key: string): string {
    const doc = this.doc
    const x = doc.get(v, key)
    if (x < 0 || doc.kind(x) !== JSON_VALUE_NUMBER) {
      return ""
    }
    return doc.numberText(x)
  }

  /**
   * The integer type the integer schema at `v` narrows to, or "" when its
   * bounds are not exactly one type's range (a check S4 makes).
   */
  intType(v: i32): string {
    const doc = this.doc
    const keys = ["minimum", "exclusiveMinimum", "maximum", "exclusiveMaximum"]
    const texts: string[] = []
    let given = 0
    for (let k = 0; k < keys.length; k++) {
      const present = doc.get(v, keys[k]) >= 0
      const text = this.numberAt(v, keys[k])
      if (present && text.length === 0) {
        return ""
      }
      if (present) {
        given = given | (1 << k)
      }
      texts.push(text)
    }
    if ((given & 3) === 3 || (given & 12) === 12) {
      return ""
    }
    const hasMin = (given & 3) !== 0
    const hasMax = (given & 12) !== 0
    if (!hasMin && !hasMax) {
      return "i64"
    }
    const types = INT_TYPES()
    const mins = INT_MIN()
    const maxs = INT_MAX()
    const minsExcl = INT_MIN_EXCL()
    const maxsExcl = INT_MAX_EXCL()
    for (let t = 0; t < types.length && t < mins.length && t < maxs.length; t++) {
      if (t >= minsExcl.length || t >= maxsExcl.length || texts.length < 4) {
        break
      }
      let minOk = true
      if ((given & 1) !== 0) {
        minOk = jsonNumberCompare(texts[0], mins[t]) === 0
      } else if ((given & 2) !== 0) {
        minOk = jsonNumberCompare(texts[1], minsExcl[t]) === 0
      } else {
        minOk = false
      }
      let maxOk = true
      if ((given & 4) !== 0) {
        maxOk = jsonNumberCompare(texts[2], maxs[t]) === 0
      } else if ((given & 8) !== 0) {
        maxOk = jsonNumberCompare(texts[3], maxsExcl[t]) === 0
      } else {
        maxOk = types[t] === "u64"
      }
      if (minOk && maxOk) {
        return types[t]
      }
    }
    return ""
  }

  /** The JSDoc and comments of the schema at `v`. */
  annotations(v: i32): SchemaDoc {
    const doc = this.doc
    const out = new SchemaDoc()
    const title = doc.get(v, "title")
    if (title >= 0 && doc.kind(title) === JSON_VALUE_STRING && !isBlankSchemaText(doc.string(title))) {
      const lines = docLines(doc.string(title))
      for (let i = 0; i < lines.length; i++) {
        out.head.push(lines[i])
      }
    }
    const description = doc.get(v, "description")
    if (
      description >= 0 &&
      doc.kind(description) === JSON_VALUE_STRING &&
      !isBlankSchemaText(doc.string(description))
    ) {
      const lines = docLines(doc.string(description))
      for (let i = 0; i < lines.length; i++) {
        out.body.push(lines[i])
      }
    }
    const comment = doc.get(v, "$comment")
    if (comment >= 0 && doc.kind(comment) === JSON_VALUE_STRING) {
      const lines = commentLines(doc.string(comment))
      for (let i = 0; i < lines.length; i++) {
        out.comments.push(lines[i])
      }
    }
    const deprecated = doc.get(v, "deprecated")
    if (deprecated >= 0 && doc.kind(deprecated) === JSON_VALUE_BOOLEAN && doc.boolean(deprecated)) {
      out.tags.push("@deprecated")
    }
    const readOnly = doc.get(v, "readOnly")
    if (readOnly >= 0 && doc.kind(readOnly) === JSON_VALUE_BOOLEAN && doc.boolean(readOnly)) {
      out.tags.push("@readOnly")
    }
    const writeOnly = doc.get(v, "writeOnly")
    if (writeOnly >= 0 && doc.kind(writeOnly) === JSON_VALUE_BOOLEAN && doc.boolean(writeOnly)) {
      out.tags.push("@writeOnly")
    }
    const dflt = doc.get(v, "default")
    if (dflt >= 0) {
      out.tags.push(`@default ${schemaDocText(doc.stringify(dflt))}`)
    }
    const examples = doc.get(v, "examples")
    if (examples >= 0 && doc.kind(examples) === JSON_VALUE_ARRAY) {
      for (let i = 0; i < doc.length(examples); i++) {
        this.exampleTag(out, doc.at(examples, i))
      }
    }
    const example = doc.get(v, "example")
    if (example >= 0) {
      this.exampleTag(out, example)
    }
    const external = doc.get(v, "externalDocs")
    if (external >= 0 && doc.kind(external) === JSON_VALUE_OBJECT) {
      const url = doc.get(external, "url")
      const what = doc.get(external, "description")
      let see = "@see"
      if (url >= 0 && doc.kind(url) === JSON_VALUE_STRING) {
        see = `${see} ${schemaDocText(doc.string(url))}`
      }
      if (what >= 0 && doc.kind(what) === JSON_VALUE_STRING) {
        see = `${see} ${schemaDocText(doc.string(what))}`
      }
      out.tags.push(see)
    }
    this.keyedTag(out, v, "xml")
    this.keyedTag(out, v, "contentEncoding")
    this.keyedTag(out, v, "contentMediaType")
    const n = doc.length(v)
    for (let i = 0; i < n; i++) {
      this.unknownTag(out, v, i)
    }
    return out
  }

  /** `@<key> <JSON>` for the schema at `v`'s `key`, when it has one. */
  keyedTag(out: SchemaDoc, v: i32, key: string): void {
    const x = this.doc.get(v, key)
    if (x >= 0) {
      out.tags.push(`@${key} ${schemaDocText(this.doc.stringify(x))}`)
    }
  }

  /**
   * `@<key> <JSON>` for the `i`th key of the schema at `v`, when it is a
   * vendor keyword `--drop-vendor` keeps or one `--allow-unknown` names.
   */
  unknownTag(out: SchemaDoc, v: i32, i: i32): void {
    const doc = this.doc
    const key = doc.keyAt(v, i)
    const vendor = key.startsWith("x-") && !this.options.dropVendor
    if (vendor || listHas(this.options.allowUnknown, key)) {
      out.tags.push(`@${schemaDocText(key)} ${schemaDocText(doc.stringify(doc.at(v, i)))}`)
    }
  }

  /** One `@example` block: the value pretty-printed, indent 2. */
  exampleTag(out: SchemaDoc, v: i32): void {
    out.tags.push("@example")
    const text = new StringBuilder()
    this.pretty(text, v, 0)
    const lines = docLines(text.toText())
    for (let i = 0; i < lines.length; i++) {
      out.tags.push(lines[i])
    }
  }

  /** `v` as JSON, indent 2 from `depth`, empty containers as `[]` and `{}`. */
  pretty(out: StringBuilder, v: i32, depth: i32): void {
    const doc = this.doc
    const kind = doc.kind(v)
    const n = kind === JSON_VALUE_ARRAY || kind === JSON_VALUE_OBJECT ? doc.length(v) : 0
    if (n === 0) {
      out.add(doc.stringify(v))
      return
    }
    out.add(kind === JSON_VALUE_ARRAY ? "[" : "{")
    for (let i = 0; i < n; i++) {
      out.add(i === 0 ? "\n" : ",\n")
      for (let d = 0; d <= depth; d++) {
        out.add("  ")
      }
      if (kind === JSON_VALUE_OBJECT) {
        this.prettyKey(out, v, i)
      }
      this.pretty(out, doc.at(v, i), depth + 1)
    }
    out.add("\n")
    for (let d = 0; d < depth; d++) {
      out.add("  ")
    }
    out.add(kind === JSON_VALUE_ARRAY ? "]" : "}")
  }

  /** The `i`th key of the object at `v`, quoted, and its `: `. */
  prettyKey(out: StringBuilder, v: i32, i: i32): void {
    addJsonQuoted(out, this.doc.keyAt(v, i))
    out.add(": ")
  }

  /**
   * The field type and zero of the schema at `v`, reading `items` for an
   * array; an object schema makes its class, named `className`.
   */
  typeOf(v: i32, pointer: string, className: string, root: boolean): SchemaType | null {
    const doc = this.doc
    const t = new SchemaType()
    if (doc.kind(v) !== JSON_VALUE_OBJECT) {
      this.refuse(pointer, "a boolean schema lands in WP62 S3")
      return null
    }
    if (!this.checkKeywords(v, pointer, root) || !this.checkAnnotations(v, pointer)) {
      return null
    }
    const type = doc.get(v, "type")
    if (type < 0) {
      this.refuse(pointer, "a schema without `type` lands in WP62 S3")
      return null
    }
    if (doc.kind(type) !== JSON_VALUE_STRING) {
      this.refuse(`${pointer}/type`, "a list of types is a union, which lands in WP62 S3")
      return null
    }
    const name = doc.string(type)
    if (name !== "object" && !root) {
      const structural = ["properties", "required", "additionalProperties"]
      for (let k = 0; k < structural.length; k++) {
        if (doc.get(v, structural[k]) >= 0) {
          this.refuse(`${pointer}/${structural[k]}`, `\`${structural[k]}\` on a \`${name}\` schema`)
          return null
        }
      }
    }
    if (name !== "array" && doc.get(v, "items") >= 0) {
      this.refuse(`${pointer}/items`, `\`items\` on a \`${name}\` schema`)
      return null
    }
    if (name === "integer") {
      if (this.options.exactNumbers) {
        return this.jsonNumberType(t)
      }
      t.text = this.intType(v)
      t.zero = "0"
      return t
    }
    if (name === "number") {
      if (this.options.exactNumbers) {
        return this.jsonNumberType(t)
      }
      t.text = "f64"
      t.zero = "0"
      return t
    }
    if (name === "string") {
      t.text = "string"
      t.zero = '""'
      return t
    }
    if (name === "boolean") {
      t.text = "boolean"
      t.zero = "false"
      return t
    }
    if (name === "array") {
      return this.arrayType(v, pointer, className, t)
    }
    if (name === "object") {
      if (doc.get(v, "default") >= 0) {
        this.refuse(`${pointer}/default`, "a default on an object schema lands in WP62 S3")
        return null
      }
      const cls = this.objectClass(v, pointer, className)
      if (cls.length === 0) {
        return null
      }
      t.text = cls
      t.ctorValue = `new ${cls}()`
      t.zero = t.ctorValue
      return t
    }
    if (name === "null") {
      this.refuse(`${pointer}/type`, "a `null` type is a nullable, which lands in WP62 S3")
      return null
    }
    this.refuse(`${pointer}/type`, `unknown type ${doc.stringify(type)}`)
    return null
  }

  jsonNumberType(t: SchemaType): SchemaType {
    this.usesJsonNumber = true
    t.text = "JsonNumber"
    t.ctorValue = "new JsonNumber()"
    // what a new JsonNumber holds, as the warning names it; a typed-JSON
    // constructor only assigns, so no other default can be set
    t.zero = "0"
    return t
  }

  /** An array's type: its `items` schema's type with `[]`. */
  arrayType(v: i32, pointer: string, className: string, t: SchemaType): SchemaType | null {
    const doc = this.doc
    const items = doc.get(v, "items")
    const at = `${pointer}/items`
    if (items < 0) {
      this.refuse(pointer, "an array without `items` lands in WP62 S3")
      return null
    }
    if (doc.kind(items) !== JSON_VALUE_OBJECT) {
      this.refuse(at, "`items` that is not a schema object lands in WP62 S3")
      return null
    }
    const itemType = doc.get(items, "type")
    const object =
      itemType >= 0 && doc.kind(itemType) === JSON_VALUE_STRING && doc.string(itemType) === "object"
    if (itemType >= 0 && doc.kind(itemType) === JSON_VALUE_STRING && doc.string(itemType) === "array") {
      this.refuse(`${at}/type`, "an array of arrays lands in WP62 S3")
      return null
    }
    if (!object) {
      const notes = ITEM_NOTES()
      for (let i = 0; i < doc.length(items); i++) {
        if (!this.itemKey(items, i, at, notes)) {
          return null
        }
      }
    }
    const element = this.typeOf(items, at, className, false)
    if (element === null) {
      return null
    }
    t.text = `${element.text}[]`
    t.ctorValue = "[]"
    t.zero = "[]"
    return t
  }

  /**
   * Refuses the `i`th key of the non-object `items` at `v` when it is an
   * annotation, which such an `items` has no class or field to carry.
   */
  itemKey(v: i32, i: i32, at: string, notes: string[]): boolean {
    const key = this.doc.keyAt(v, i)
    const vendor = key.startsWith("x-") && !this.options.dropVendor
    if (vendor || listHas(notes, key) || listHas(this.options.allowUnknown, key)) {
      return this.refuse(
        `${at}/${jsonPointerEscape(key)}`,
        "an annotation on a non-object `items` has nowhere to go; move it to the array"
      )
    }
    return true
  }

  /** The class for the object schema at `v`; its name, or "" when refused. */
  objectClass(v: i32, pointer: string, defaultName: string): string {
    const doc = this.doc
    const given = this.nameFor(pointer)
    const cls = new SchemaClass()
    cls.name = given.length > 0 ? given : defaultName
    cls.pointer = pointer
    if (listHas(TAKEN_CLASS_NAMES(), cls.name)) {
      this.refuse(
        pointer,
        `class \`${cls.name}\` is a name a decoding program already has; ${pointer.length === 0 ? "--root <Name>" : `--name #${pointer}=<Name>`} settles it`
      )
      return ""
    }
    for (let i = 0; i < this.classes.length; i++) {
      if (this.classes[i].name === cls.name) {
        this.refuse(
          pointer,
          `class \`${cls.name}\` is also #${this.classes[i].pointer}'s; --name ${`#${pointer}`}=<Name> settles it`
        )
        return ""
      }
    }
    const notes = this.annotations(v)
    cls.comments = notes.comments
    cls.doc = this.jsdoc(notes, [])
    this.classes.push(cls)
    const extra = doc.get(v, "additionalProperties")
    if (extra >= 0) {
      if (doc.kind(extra) === JSON_VALUE_OBJECT) {
        this.refuse(`${pointer}/additionalProperties`, "a schema here is a map, which lands in WP62 S3")
        return ""
      }
      if (doc.kind(extra) !== JSON_VALUE_BOOLEAN) {
        this.refuse(`${pointer}/additionalProperties`, "`additionalProperties` is not a boolean or a schema")
        return ""
      }
      cls.unknownError = !doc.boolean(extra)
    }
    const props = doc.get(v, "properties")
    if (props >= 0 && doc.kind(props) !== JSON_VALUE_OBJECT) {
      this.refuse(`${pointer}/properties`, "`properties` is not an object")
      return ""
    }
    const required = doc.get(v, "required")
    if (required >= 0) {
      if (doc.kind(required) !== JSON_VALUE_ARRAY) {
        this.refuse(`${pointer}/required`, "`required` is not an array")
        return ""
      }
      for (let i = 0; i < doc.length(required); i++) {
        const r = doc.at(required, i)
        if (doc.kind(r) !== JSON_VALUE_STRING) {
          this.refuse(`${pointer}/required/${i}`, "a `required` entry is not a string")
          return ""
        }
        if (props < 0 || doc.get(props, doc.string(r)) < 0) {
          this.refuse(
            `${pointer}/required/${i}`,
            `${doc.stringify(r)} is required but not declared in \`properties\``
          )
          return ""
        }
      }
    }
    const n = props >= 0 ? doc.length(props) : 0
    for (let i = 0; i < n; i++) {
      if (!this.property(cls, props, i, pointer, required)) {
        return ""
      }
    }
    return cls.name
  }

  /** Adds the field for the `i`th property of `props`, in the schema at `pointer`. */
  property(cls: SchemaClass, props: i32, i: i32, pointer: string, required: i32): boolean {
    const key = this.doc.keyAt(props, i)
    return this.field(
      cls,
      this.doc.at(props, i),
      key,
      `${pointer}/properties/${jsonPointerEscape(key)}`,
      required
    )
  }

  /** Whether `key` is in the `required` array `required`. */
  isRequired(required: i32, key: string): boolean {
    const doc = this.doc
    if (required < 0) {
      return false
    }
    for (let i = 0; i < doc.length(required); i++) {
      if (doc.string(doc.at(required, i)) === key) {
        return true
      }
    }
    return false
  }

  /** Adds the field for property `key`, schema `v`, to `cls`. */
  field(cls: SchemaClass, v: i32, key: string, pointer: string, required: i32): boolean {
    const doc = this.doc
    const f = new SchemaField()
    f.key = key
    f.pointer = pointer
    // An object schema's --name names its class, which objectClass reads.
    const objectField = this.isObjectSchema(v)
    const given = objectField ? "" : this.nameFor(pointer)
    let name = given.length > 0 ? given : identifierOf(key, this.options.camel)
    if (listHas(RESERVED(), name)) {
      if (given.length > 0) {
        return this.refuse(pointer, `--name gives the field \`${name}\`, a reserved word`)
      }
      name = `${name}_`
    }
    f.name = name
    for (let i = 0; i < cls.fields.length; i++) {
      if (cls.fields[i].name === name) {
        return this.refuse(
          pointer,
          `field \`${name}\` is also #${cls.fields[i].pointer}'s; --name #${pointer}=<name> settles it`
        )
      }
    }
    const singular = key.endsWith("s") && key.length > 1 ? key.substring(0, key.length - 1) : key
    const isArray =
      doc.kind(v) === JSON_VALUE_OBJECT &&
      doc.get(v, "type") >= 0 &&
      doc.kind(doc.get(v, "type")) === JSON_VALUE_STRING &&
      doc.string(doc.get(v, "type")) === "array"
    const childName = cls.name + pascalOf(isArray ? singular : key)
    const t = this.typeOf(v, pointer, childName, false)
    if (t === null) {
      return false
    }
    f.type = t.text
    f.ctorValue = t.ctorValue
    f.optional = !this.isRequired(required, key)
    // The class carries an object schema's own annotations.
    const notes = objectField ? new SchemaDoc() : this.annotations(v)
    f.comments = notes.comments
    const value = objectField ? t.zero : this.defaultValue(v, pointer, t)
    if (this.failure.length > 0) {
      return false
    }
    if (t.ctorValue.length === 0) {
      f.init = value
    }
    const extra: string[] = []
    if (f.optional && doc.get(v, "default") < 0) {
      extra.push("Written by encode even when the input left it out.")
    }
    f.doc = this.jsdoc(notes, extra)
    cls.fields.push(f)
    return true
  }

  isObjectSchema(v: i32): boolean {
    const doc = this.doc
    if (doc.kind(v) !== JSON_VALUE_OBJECT) {
      return false
    }
    const type = doc.get(v, "type")
    return type >= 0 && doc.kind(type) === JSON_VALUE_STRING && doc.string(type) === "object"
  }

  /**
   * The field's initial value (§5.1): the schema's `default` when the field
   * can hold it, else, with a warning, the first example it can hold, else
   * its type's zero.
   */
  defaultValue(v: i32, pointer: string, t: SchemaType): string {
    const doc = this.doc
    const dflt = doc.get(v, "default")
    if (dflt >= 0) {
      if (
        doc.kind(dflt) === JSON_VALUE_NUMBER &&
        INT_TYPES().indexOf(t.text) >= 0 &&
        !isPlainInteger(doc.numberText(dflt))
      ) {
        this.refuse(
          `${pointer}/default`,
          `an integer default is spelled in digits, not ${doc.numberText(dflt)}`
        )
        return t.zero
      }
      const held = this.literalOf(dflt, t)
      if (held.length > 0) {
        return held
      }
    }
    let derived = ""
    const examples = doc.get(v, "examples")
    if (examples >= 0 && doc.kind(examples) === JSON_VALUE_ARRAY) {
      for (let i = 0; i < doc.length(examples) && derived.length === 0; i++) {
        derived = this.literalOf(doc.at(examples, i), t)
      }
    }
    const example = doc.get(v, "example")
    if (derived.length === 0 && example >= 0) {
      derived = this.literalOf(example, t)
    }
    if (derived.length === 0) {
      derived = t.zero
    }
    if (dflt >= 0) {
      this.warnings.push(
        `#${pointer}/default: a \`${t.text}\` field cannot hold ${doc.stringify(dflt)}; it starts at ${derived}`
      )
    }
    return derived
  }

  /** `v` as a literal of the field type `t`, or "" when the field cannot hold it. */
  literalOf(v: i32, t: SchemaType): string {
    const doc = this.doc
    const kind = doc.kind(v)
    const type = t.text
    if (type.endsWith("[]")) {
      return kind === JSON_VALUE_ARRAY && doc.length(v) === 0 ? "[]" : ""
    }
    if (type === "string") {
      return kind === JSON_VALUE_STRING ? doc.stringify(v) : ""
    }
    if (type === "boolean") {
      return kind === JSON_VALUE_BOOLEAN ? doc.stringify(v) : ""
    }
    if (kind !== JSON_VALUE_NUMBER) {
      return ""
    }
    const text = doc.numberText(v)
    if (type === "JsonNumber") {
      return jsonNumberCompare(text, "0") === 0 ? t.ctorValue : ""
    }
    if (type === "f64") {
      const x = doc.f64(v)
      return x - x === 0 ? text : ""
    }
    const types = INT_TYPES()
    const mins = INT_MIN()
    const maxs = INT_MAX()
    for (let i = 0; i < types.length && i < mins.length && i < maxs.length; i++) {
      if (types[i] === type) {
        if (
          !isPlainInteger(text) ||
          jsonNumberCompare(text, mins[i]) < 0 ||
          jsonNumberCompare(text, maxs[i]) > 0
        ) {
          return ""
        }
        if (doc.isI64(v)) {
          return `${doc.i64(v)}`
        }
        return `${doc.u64(v)}`
      }
    }
    return ""
  }

  /** The JSDoc lines (without `/**`) for `notes`, with `extra` after the body. */
  jsdoc(notes: SchemaDoc, extra: string[]): string[] {
    const out: string[] = []
    for (let i = 0; i < notes.head.length; i++) {
      out.push(notes.head[i])
    }
    const body: string[] = []
    for (let i = 0; i < notes.body.length; i++) {
      body.push(notes.body[i])
    }
    for (let i = 0; i < extra.length; i++) {
      body.push(extra[i])
    }
    if (body.length > 0) {
      if (out.length > 0) {
        out.push("")
      }
      for (let i = 0; i < body.length; i++) {
        out.push(body[i])
      }
    }
    if (notes.tags.length > 0) {
      if (out.length > 0) {
        out.push("")
      }
      for (let i = 0; i < notes.tags.length; i++) {
        out.push(notes.tags[i])
      }
    }
    return out
  }
}

/** The keywords that become JSDoc or a comment, which a non-object `items` has no line for. */
const ITEM_NOTES = (): string[] => [
  "title",
  "description",
  "examples",
  "example",
  "default",
  "deprecated",
  "readOnly",
  "writeOnly",
  "externalDocs",
  "xml",
  "contentEncoding",
  "contentMediaType",
  "$comment",
]

const SCHEMA_2020 = (): string[] => [
  "https://json-schema.org/draft/2020-12/schema",
  "https://json-schema.org/draft/2020-12/schema#",
  "http://json-schema.org/draft/2020-12/schema",
  "http://json-schema.org/draft/2020-12/schema#",
  "http://json-schema.org/draft-07/schema",
  "http://json-schema.org/draft-07/schema#",
  "https://json-schema.org/draft-07/schema",
  "https://json-schema.org/draft-07/schema#",
]

/**
 * Walks the schema rooted at `root` into `gen.classes`; `fileStem` names the
 * root class when neither `--root` nor `title` does. On a refusal
 * `gen.failure` says where and why.
 */
export const generateSchema = (gen: SchemaGen, root: i32, fileStem: string): void => {
  const doc = gen.doc
  if (doc.kind(root) !== JSON_VALUE_OBJECT || !gen.isObjectSchema(root)) {
    gen.refuse("", 'the root is not an object schema (`"type": "object"`)')
    return
  }
  const version = doc.get(root, "$schema")
  if (
    version >= 0 &&
    (doc.kind(version) !== JSON_VALUE_STRING || !listHas(SCHEMA_2020(), doc.string(version)))
  ) {
    gen.refuse("/$schema", `${doc.stringify(version)} is not draft 2020-12 or draft-07`)
    return
  }
  const id = doc.get(root, "$id")
  if (id >= 0) {
    if (doc.kind(id) !== JSON_VALUE_STRING) {
      gen.refuse("/$id", "`$id` is not a string")
      return
    }
    gen.schemaId = commentLines(doc.string(id)).join(" ")
  }
  let name = gen.options.root
  const title = doc.get(root, "title")
  if (name.length === 0 && title >= 0 && doc.kind(title) === JSON_VALUE_STRING) {
    name = pascalOf(doc.string(title))
  }
  if (name.length === 0) {
    name = pascalOf(fileStem)
  }
  gen.typeOf(root, "", name, true)
  if (gen.failure.length > 0) {
    return
  }
  for (let i = 0; i < gen.nameUsed.length && i < gen.options.namePointers.length; i++) {
    if (!gen.nameUsed[i]) {
      gen.refuse("", `--name ${gen.options.namePointers[i]} names no object schema or property`)
      return
    }
  }
}

/** Writes `lines` as a JSDoc comment at `indent`: one line inline, more as a block. */
const addJsdoc = (out: StringBuilder, lines: string[], indent: string): void => {
  if (lines.length === 0) {
    return
  }
  if (lines.length === 1) {
    out.add(`${indent}/** ${lines[0]} */\n`)
    return
  }
  out.add(`${indent}/**\n`)
  for (let i = 0; i < lines.length; i++) {
    out.add(lines[i].length === 0 ? `${indent} *\n` : `${indent} * ${lines[i]}\n`)
  }
  out.add(`${indent} */\n`)
}

const addComments = (out: StringBuilder, lines: string[], indent: string): void => {
  for (let i = 0; i < lines.length; i++) {
    out.add(lines[i].length === 0 ? `${indent}//\n` : `${indent}// ${lines[i]}\n`)
  }
}

/** The class's `static readonly json` options: `rename`, `optional`, `unknown`. */
const addOptions = (out: StringBuilder, cls: SchemaClass): void => {
  out.add("  static readonly json = {\n")
  let renames = 0
  for (let i = 0; i < cls.fields.length; i++) {
    const f = cls.fields[i]
    if (f.name !== f.key) {
      out.add(renames === 0 ? "    rename: { " : ", ")
      out.add(`${f.name}: `)
      addJsonQuoted(out, f.key)
      renames++
    }
  }
  if (renames > 0) {
    out.add(" },\n")
  }
  let optional = 0
  for (let i = 0; i < cls.fields.length; i++) {
    const f = cls.fields[i]
    if (f.optional) {
      out.add(optional === 0 ? "    optional: [" : ", ")
      out.add(`"${f.name}"`)
      optional++
    }
  }
  if (optional > 0) {
    out.add("],\n")
  }
  out.add(cls.unknownError ? '    unknown: "error",\n' : '    unknown: "ignore",\n')
  out.add("  };\n")
}

/**
 * The module for `gen`'s classes, headed with the schema's file name, `$id`,
 * hash and the flags that shaped it (§9.3).
 */
export const emitSchema = (gen: SchemaGen, file: string, sha256: string, flags: string): string => {
  const out = new StringBuilder()
  out.add(`// Generated by nish schema from ${commentLines(file).join(" ")}; do not edit.\n`)
  if (gen.schemaId.length > 0) {
    out.add(`// Schema id: ${gen.schemaId}\n`)
  }
  out.add(`// Schema sha256: ${sha256}\n`)
  out.add(`// Flags: ${flags.length > 0 ? commentLines(flags).join(" ") : "(none)"}\n`)
  if (gen.usesJsonNumber) {
    out.add('\nimport { JsonNumber } from "nish/json-typed";\n')
  }
  for (let c = 0; c < gen.classes.length; c++) {
    const cls = gen.classes[c]
    out.add("\n")
    addComments(out, cls.comments, "")
    addJsdoc(out, cls.doc, "")
    out.add(`export class ${cls.name} {\n`)
    addOptions(out, cls)
    let assigned = 0
    for (let i = 0; i < cls.fields.length; i++) {
      const f = cls.fields[i]
      addComments(out, f.comments, "  ")
      addJsdoc(out, f.doc, "  ")
      if (f.ctorValue.length > 0) {
        out.add(`  ${f.name}: ${f.type};\n`)
        assigned++
      } else {
        out.add(`  ${f.name}: ${f.type} = ${f.init};\n`)
      }
    }
    if (assigned > 0) {
      out.add("\n  constructor() {\n")
      for (let i = 0; i < cls.fields.length; i++) {
        const f = cls.fields[i]
        if (f.ctorValue.length > 0) {
          out.add(`    this.${f.name} = ${f.ctorValue};\n`)
        }
      }
      out.add("  }\n")
    }
    out.add("}\n")
  }
  return out.toText()
}
