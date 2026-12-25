// The module `nish schema` writes from a JSON Schema document
// (docs/wp62-json-schema-classes.md §4–§6, §9.3): one exported class per
// object schema, its fields in `properties` order, with the typed-JSON
// options `rename`, `optional`, `unknown` and `constraints`. A keyword the
// typed JSON of a class cannot hold is refused with its JSON Pointer, so a
// schema never yields a class that quietly decodes more than it allows. The
// text depends only on the schema, its file name and the flags, so the
// output is byte-deterministic.

import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NULL,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
} from "nish/json-value"
import { jsonNumberCompare } from "nish/json-number"
import { jsonPointerEscape, jsonPointerParse, jsonPointerResolve } from "nish/json-pointer"
import { isDigit } from "../../syntax/lexer"
import { addJsonQuoted, hexDigitLower, jsonQuote, StringBuilder } from "../../support/strings"
import {
  addLimits,
  brokenLimit,
  inferType,
  integerHolds,
  isIntegerType,
  isNumberBase,
  limitText,
  nudgedZero,
  readConstraints,
  SchemaConstraints,
  VALIDATION_KEYWORDS,
  valuesTakeNull,
} from "./constraints"

/** The types an `x-nish` `type` hint gives (§4.7). */
const HINT_TYPES = (): string[] => ["i32", "u32", "i64", "u64", "f64", "JsonNumber"]

/** One `x-nish` hint of a schema: the handle of its value, its key and its pointer. */
class SchemaHint {
  value: i32 = -1
  key: string = ""
  pointer: string = ""
}

/** One schema whose annotations a class or a field has to carry: its handle and its pointer. */
class NotedSchema {
  handle: i32
  pointer: string

  constructor(handle: i32, pointer: string) {
    this.handle = handle
    this.pointer = pointer
  }
}

/** What a field's JSDoc says when `encode` writes a key the input may have left out. */
export const WRITTEN_NOTE: string = "Written by encode even when the input left it out."

/** The header line of an OpenAPI document's module, whose first class is no root (§9.3). */
export const OPENAPI_HEADER: string = "// OpenAPI components: no class is the root"

/** What starts the comment on a field whose initial value breaks its schema. */
export const PLACEHOLDER_NOTE: string =
  "not valid against the schema; a successful decode always replaces it: "

/** The flags that change what `nish schema` writes (§9.2). */
export class SchemaOptions {
  root: string = ""
  namePointers: string[] = []
  nameValues: string[] = []
  allowUnknown: string[] = []
  /** The `--omit` pointers, each `#/.../properties/<key>`. */
  omit: string[] = []
  /** Write the classes of `$defs` and `definitions`, and none for the root. */
  defsOnly: boolean = false
  exactNumbers: boolean = false
  /** Give each optional property with no `default` a `hasX` field (§5.2). */
  presence: boolean = false
  camel: boolean = false
  dropVendor: boolean = false
  /** Keep every `format` as a `@format` tag and check none. */
  formatsAsTags: boolean = false
  /** Mark every class `coerce: true` (§5.5). */
  coerce: boolean = false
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
  /** The `hasX` field that says whether the input gave this one, or "". */
  presence: string = ""
  optional: boolean = false
  readonly: boolean = false
  /** Its initial value breaks the schema: only a decode makes it valid. */
  placeholder: boolean = false
  t: SchemaType = new SchemaType()
  comments: string[] = []
  doc: string[] = []
}

/** `refuse`'s words for `name`, already used by `field`: its own name or its presence field. */
const usedBy = (field: SchemaField, name: string): string =>
  field.name === name ? `#${field.pointer}'s` : `the --presence field of #${field.pointer}`

/** The one of `fields` that writes a field `name`, as its own or as its presence field, or null. */
const fieldNamed = (fields: SchemaField[], name: string): SchemaField | null => {
  for (const field of fields) {
    if (field.name === name || field.presence === name) {
      return field
    }
  }
  return null
}

/** One generated class. */
class SchemaClass {
  name: string = ""
  pointer: string = ""
  /** A union variant's tag wire value, or "". */
  tag: string = ""
  comments: string[] = []
  doc: string[] = []
  fields: SchemaField[] = []
  /** A union: its tag enum's name, members and wire values, and its variants. */
  tagEnum: string = ""
  members: string[] = []
  wires: string[] = []
  variants: SchemaClass[] = []
  /** Its place in `SchemaGen.classes`. */
  index: i32 = 0
  unknownError: boolean = false
  /** Whether this class is a union (see `tagEnum`). */
  isUnion: boolean = false
  /** Whether a field's constructor calls the union's `defaultX()`. */
  defaultUsed: boolean = false
  /** Whether the class is `coerce: true`; false on a union, whose variants carry it. */
  coerce: boolean = false
}

/** What `tagsOf` reads of a `oneOf` or `anyOf`: its tag key and each branch's wire value. */
class UnionTags {
  key: string = ""
  /** The indexes of the branches that are not `{ "type": "null" }`. */
  branches: i32[] = []
  wires: string[] = []
  /** Each branch's schema, after its `$ref`s. */
  targets: i32[] = []
  problem: string = ""
  problemAt: string = ""
}

/** A field's type and its zero, before any default is read. */
class SchemaType {
  text: string = ""
  /** "" for a literal-initialized scalar; else what the constructor assigns. */
  ctorValue: string = ""
  zero: string = ""
  /** "scalar", "array", "map", "class" or "union". */
  kind: string = "scalar"
  nullable: boolean = false
  /** The class or union a "class" or "union" type names. */
  cls: SchemaClass | null = null
  /** The class or union an array's elements or a map's values are, or hold in turn. */
  held: SchemaClass | null = null
  /** What a scalar's, an array's or a map's keywords say; null for a class or a union. */
  limits: SchemaConstraints | null = null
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

/** The S3 keywords `typeOf` reads; the rest of `S3_KEYWORDS` have no typed-JSON form. */
const READ_S3_KEYWORDS = (): string[] => ["$ref", "oneOf", "anyOf", "allOf", "discriminator", "nullable"]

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
  "minContains",
  "maxContains",
  "contentSchema",
]

/** Annotations read as text: a value of any other kind would be dropped. */
const TEXT_ANNOTATIONS = (): string[] => ["title", "description", "$comment"]

/** Annotations read as flags: a value of any other kind would be dropped. */
const FLAG_ANNOTATIONS = (): string[] => ["deprecated", "readOnly", "writeOnly"]

/** Keywords a schema may hold beside the validation ones; `$schema` and `$id` only at the root. */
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
  "JsonCheckState",
  "JsonCoerceDecoder",
  "JsonDecoder",
  "JsonHeldPatterns",
  "JsonLimits",
  "JsonMember",
  "JsonNumber",
  "JsonNumberBytes",
  "JsonNumberParts",
  "JsonNumberString",
  "JsonPatternCache",
  "JsonRaw",
  "JsonTokenizer",
  "JsonWriter",
  "Map",
  "Proxy",
  "PublicFailure",
  "ReadonlyArray",
  "Reflect",
  "Regex",
  "RegexMatch",
  "RegexParser",
  "Result",
  "Symbol",
  "Uint16Array",
  "Uint32Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "integer",
  "undefined",
]

/**
 * Names that are a type or a word of the grammar where a class is declared,
 * imported or used as a type, beside the `RESERVED` words no field takes either.
 */
const NOT_CLASS_NAMES = (): string[] => [
  "CPtr",
  "HostHandle",
  "any",
  "arguments",
  "await",
  "bigint",
  "boolean",
  "eval",
  "f32",
  "f64",
  "globalThis",
  "i32",
  "i64",
  "implements",
  "infer",
  "interface",
  "keyof",
  "never",
  "number",
  "object",
  "package",
  "private",
  "protected",
  "public",
  "readonly",
  "string",
  "symbol",
  "u16",
  "u32",
  "u64",
  "u8",
  "unique",
  "unknown",
]

/** The `RESERVED` names that only a field cannot take: a class may have them. */
const CLASS_NAMES = (): string[] => ["__proto__", "constructor"]

/** Whether Nish or TypeScript keeps `name` from being a class's: `nish_` is the runtime's prefix. */
const isReservedClassName = (name: string): boolean =>
  (listHas(RESERVED(), name) && !listHas(CLASS_NAMES(), name)) ||
  listHas(NOT_CLASS_NAMES(), name) ||
  name.startsWith("nish_")

/** Words a field or a `constraints` key may not be named; such a name gets a trailing `_`. */
export const RESERVED = (): string[] => [
  "__proto__",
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

/** The most classes one schema makes: a guard on a schema that fans out. */
const SCHEMA_MAX_CLASSES: i32 = 1000

/** The keywords that say nothing of an object: another type's, and those that only name schemas. */
const NOT_OF_OBJECTS = (): string[] => [
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
  "minLength",
  "maxLength",
  "pattern",
  "format",
  "minItems",
  "maxItems",
  "uniqueItems",
  "items",
  "prefixItems",
  "contains",
  "$defs",
  "definitions",
  "$schema",
  "$anchor",
]

/** The keys a root `$ref` may sit beside: they describe the document, not the schema it names. */
const ROOT_REF_KEYS = (): string[] => ["$schema", "$id", "$defs", "definitions"]

/**
 * The `$ref` fragment `text` with each `%XX` escape decoded, or null when an
 * escape is not two hex digits of one ASCII byte.
 */
const percentDecode = (text: string): string | null => {
  if (text.indexOf("%") < 0) {
    return text
  }
  const out = new StringBuilder()
  let i = 0
  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (c !== 37) {
      out.addChar(c)
      i++
      continue
    }
    const hi = i + 1 < text.length ? hexDigit(text.charCodeAt(i + 1)) : -1
    const lo = i + 2 < text.length ? hexDigit(text.charCodeAt(i + 2)) : -1
    if (hi < 0 || lo < 0 || hi > 7) {
      return null
    }
    out.addChar(hi * 16 + lo)
    i += 3
  }
  return out.toText()
}

/** The value of the hex digit `c`, or -1. */
const hexDigit = (c: i32): i32 => {
  if (c >= 48 && c <= 57) {
    return c - 48
  }
  if (c >= 97 && c <= 102) {
    return c - 87
  }
  if (c >= 65 && c <= 70) {
    return c - 55
  }
  return -1
}

export const listHas = (list: string[], s: string): boolean => {
  for (const x of list) {
    if (x === s) {
      return true
    }
  }
  return false
}

const isLetter = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
const isLower = (c: i32): boolean => c >= 97 && c <= 122

/** Whether `name` can name a class or field: ASCII letters, digits and `_`, no leading digit. */
export const isRenameIdentifier = (name: string): boolean => {
  if (name.length === 0 || isDigit(name.charCodeAt(0))) {
    return false
  }
  for (let i = 0; i < name.length; i++) {
    const c = name.charCodeAt(i)
    if (!isLetter(c) && !isDigit(c) && c !== 95) {
      return false
    }
  }
  return true
}

/**
 * `key` as an identifier (§6): illegal characters dropped with the next letter
 * capitalised, `_` before a leading digit, `field` for nothing left; with
 * `camel`, `_` between words goes too.
 */
export const identifierOf = (key: string, camel: boolean): string => {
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

/** What follows the last `/` of `ref`: OpenAPI's implicit tag for the schema a `$ref` names. */
const lastSegment = (ref: string): string => {
  for (let k = ref.length - 1; k >= 0; k--) {
    if (ref.slice(k, k + 1) === "/") {
      return ref.slice(k + 1, ref.length)
    }
  }
  return ref
}

/** `text` as a class name: every word capitalised, illegal characters dropped. */
export const pascalOf = (text: string): string => {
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
export const isBlankSchemaText = (text: string): boolean => {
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
export const schemaDocText = (text: string): string => docLines(text).join(" ")

/**
 * The code point of the control, line-separating or bidi formatting character
 * at byte `i` of the UTF-8 `text`, or -1 when another character is there: C0,
 * DEL, C1, U+061C, U+200E, U+200F, U+2028 to U+202E and U+2066 to U+2069.
 */
const controlAt = (text: string, i: i32): i32 => {
  const c = text.charCodeAt(i)
  if (c < 32 || c === 127) {
    return c
  }
  const next = i + 1 < text.length ? text.charCodeAt(i + 1) : 0
  if (c === 0xc2) {
    return next >= 0x80 && next <= 0x9f ? next : -1
  }
  if (c === 0xd8) {
    return next === 0x9c ? 0x61c : -1
  }
  if (c !== 0xe2 || i + 2 >= text.length) {
    return -1
  }
  const last = text.charCodeAt(i + 2)
  if (next === 0x80 && (last === 0x8e || last === 0x8f || (last >= 0xa8 && last <= 0xae))) {
    return 0x2000 + (last & 63)
  }
  return next === 0x81 && last >= 0xa6 && last <= 0xa9 ? 0x2040 + (last & 63) : -1
}

/**
 * `text` with each character `controlAt` finds written as its `\uXXXX`
 * escape, which a comment shows and a string literal reads back as the same
 * character. A `module` keeps line breaks and tabs, U+2028 and U+2029 among
 * them, which only a string literal still holds; a message is one line and
 * keeps none of them.
 */
export const plainText = (text: string, module: boolean): string => {
  const out = new StringBuilder()
  let i = 0
  while (i < text.length) {
    const code = controlAt(text, i)
    if (code < 0 || (module && (code === 9 || code === 10 || code === 0x2028 || code === 0x2029))) {
      out.addChar(text.charCodeAt(i))
      i++
      continue
    }
    out.add("\\u")
    for (let shift = 12; shift >= 0; shift -= 4) {
      out.add(hexDigitLower(code >> shift))
    }
    i++
    if (code >= 0x80) {
      i += code < 0x800 ? 1 : 2
    }
  }
  return out.toText()
}

/** The generator's state over one parsed schema. */
export class SchemaGen {
  doc: JsonDocument
  options: SchemaOptions
  classes: SchemaClass[] = []
  /** The first refusal, `#<pointer>: <message>`, or "". */
  failure: string = ""
  /** `--emit-schema` looks for the defaults a schema lacks, so a field with no valid one is kept. */
  probe: boolean = false
  /** Whether the document is an OpenAPI one, which has no root class. */
  openapi: boolean = false
  warnings: string[] = []
  schemaId: string = ""
  nameUsed: boolean[] = []
  omitUsed: boolean[] = []
  /** Each `--name` pointer with its `%XX` escapes decoded. */
  nameAt: string[] = []
  /** Each `--omit` pointer with its `%XX` escapes decoded. */
  omitAt: string[] = []
  /** The root class's name, which `$ref: "#"` names. */
  rootName: string = ""
  /** The schemas made into classes or unions, and their types, so a `$ref` reuses one. */
  cacheHandles: i32[] = []
  cacheTypes: SchemaType[] = []
  /**
   * The classes being built, outermost first; -1 marks a step through an
   * array, a map or a `| null`, past which a class may reach itself.
   */
  frames: i32[] = []
  /** The `$ref` holders being followed, which a `$ref` cycle reaches again. */
  refStack: i32[] = []
  /**
   * The schemas a tagged union names as variants, read before any class is
   * built, and each one's tag key: its class gets the `kind` field.
   */
  variantHandles: i32[] = []
  /** The schema whose `$ref` `typeOf` is following, where a cycle through it is refused; "" for none. */
  refSite: string = ""
  variantKeys: string[] = []
  /**
   * Every `x-nish` hint of a schema read, and the values of those something
   * read: `checkHintsRead` refuses one nothing did, so no hint is dropped in
   * silence.
   */
  hints: SchemaHint[] = []
  hintsRead: i32[] = []
  /**
   * Every schema read, the ones a class or field carries the annotations of,
   * and the `default`s a field starts at or a warning named:
   * `warnUncarried` names each annotation left.
   */
  notedSchemas: NotedSchema[] = []
  notedHandles: i32[] = []
  carried: i32[] = []
  defaultsRead: i32[] = []
  /** The schemas a `$ref` names, each once: `findVariants` has still to read those past `refsScanned`. */
  refTargets: i32[] = []
  refsScanned: i32 = 0

  constructor(doc: JsonDocument, options: SchemaOptions) {
    this.doc = doc
    this.options = options
    for (const namePointer of options.namePointers) {
      this.nameUsed.push(false)
      this.nameAt.push(this.flagPointer("--name", namePointer))
    }
    for (const omitItem of options.omit) {
      this.omitUsed.push(false)
      this.omitAt.push(this.flagPointer("--omit", omitItem))
    }
  }

  /**
   * The pointer a `--name` or `--omit` flag gives, with its `%XX` escapes
   * decoded as a `$ref` fragment's are, so `#/properties/a%20b` names the key
   * `a b`; a bad escape refuses the run.
   */
  flagPointer(flag: string, text: string): string {
    const decoded = percentDecode(text)
    if (decoded === null) {
      this.refuse("", `${flag} ${text}: a \`%\` escape is not two hex digits of one ASCII byte`)
      return text
    }
    return decoded
  }

  refuse(pointer: string, message: string): boolean {
    if (this.failure.length === 0) {
      this.failure = plainText(`#${pointer}: ${message}`, false)
    }
    return false
  }

  /** Adds one warning. Every warning goes through here, since its text can quote the schema's. */
  warn(message: string): void {
    this.warnings.push(plainText(message, false))
  }

  /** The `--name` given for `pointer`, marked used, or "". */
  nameFor(pointer: string): string {
    if (this.options.namePointers.length === 0) {
      return ""
    }
    const full = `#${pointer}`
    for (let i = 0; i < this.nameAt.length && i < this.options.nameValues.length; i++) {
      if (this.nameAt[i] === full) {
        if (i < this.nameUsed.length) {
          this.nameUsed[i] = true
        }
        return this.options.nameValues[i]
      }
    }
    return ""
  }

  /** The value of the hint `key` in the `x-nish` of the schema at `v`, marked read, or -1. */
  hintAt(v: i32, key: string): i32 {
    const doc = this.doc
    const hints = doc.kind(v) === JSON_VALUE_OBJECT ? doc.get(v, "x-nish") : -1
    const value = hints >= 0 && doc.kind(hints) === JSON_VALUE_OBJECT ? doc.get(hints, key) : -1
    if (value >= 0) {
      this.hintsRead.push(value)
    }
    return value
  }

  /** The string hint `key` of the schema at `v`, marked read, or "". */
  hintText(v: i32, key: string): string {
    const value = this.hintAt(v, key)
    return value >= 0 && this.doc.kind(value) === JSON_VALUE_STRING ? this.doc.string(value) : ""
  }

  /**
   * The name given to the schema `v` at `pointer`: its `--name`, else its
   * `x-nish` `name`, else "". `--root` names the root class over the hint.
   */
  nameOf(v: i32, pointer: string): string {
    const hint = this.hintText(v, "name")
    const given = this.nameFor(pointer)
    if (given.length > 0) {
      return given
    }
    return pointer.length === 0 && this.options.root.length > 0 ? "" : hint
  }

  /**
   * Refuses an `x-nish` at `v` that is not an object of the hints §4.7 names,
   * each with a value it takes, and records the hints for `checkHintsRead`.
   */
  checkHints(v: i32, pointer: string): boolean {
    const doc = this.doc
    const hints = doc.get(v, "x-nish")
    if (hints < 0) {
      return true
    }
    const at = `${pointer}/x-nish`
    if (doc.kind(hints) !== JSON_VALUE_OBJECT) {
      return this.refuse(at, "`x-nish` is not an object of hints")
    }
    const count = doc.length(hints)
    for (let i = 0; i < count; i++) {
      if (!this.checkHint(doc.at(hints, i), doc.keyAt(hints, i), at)) {
        return false
      }
    }
    return true
  }

  /** Records the schema `v` at `pointer`, whose annotations a class or a field has still to carry. */
  noteSchema(v: i32, pointer: string): void {
    if (this.notedHandles.indexOf(v) < 0) {
      this.notedHandles.push(v)
      this.notedSchemas.push(new NotedSchema(v, pointer))
    }
  }

  /** Warns of each annotation read that no class or field carries, so none is dropped in silence. */
  warnUncarried(): void {
    const doc = this.doc
    const notes = ITEM_NOTES()
    const flags = FLAG_ANNOTATIONS()
    for (const schema of this.notedSchemas) {
      const count = this.carried.indexOf(schema.handle) < 0 ? doc.length(schema.handle) : 0
      for (let i = 0; i < count; i++) {
        if (this.dropsMember(schema.handle, i, notes, flags)) {
          this.warn(
            `${memberPointer(doc, schema.handle, i, `#${schema.pointer}`)}: it annotates no class or field, so no comment carries it`
          )
        }
      }
    }
  }

  /** Whether member `i` of the schema `v`, which nothing carried, is an annotation: one of `notes` or a kept tag. */
  dropsMember(v: i32, i: i32, notes: string[], flags: string[]): boolean {
    const doc = this.doc
    const key = doc.keyAt(v, i)
    if (!listHas(notes, key) && !this.keptAsTag(key)) {
      return false
    }
    const value = doc.at(v, i)
    const off = doc.kind(value) === JSON_VALUE_BOOLEAN && !doc.boolean(value) && listHas(flags, key)
    return !off && this.defaultsRead.indexOf(value) < 0
  }

  /** Refuses an `x-nish` on the tag `own`, the property `key` of the `properties` at `at`. */
  checkTag(own: i32, at: string, key: string): boolean {
    const doc = this.doc
    if (doc.kind(own) !== JSON_VALUE_OBJECT) {
      return true
    }
    if (!this.checkAnnotations(own, `${at}/${jsonPointerEscape(key)}`)) {
      return false
    }
    if (doc.get(own, "x-nish") < 0) {
      return true
    }
    return this.refuse(
      `${at}/${jsonPointerEscape(key)}/x-nish`,
      "`x-nish` on a union's tag, which is the field `kind`, has nothing to apply to"
    )
  }

  /** `checkHints` for the hint `key`, whose value is `value`, of the `x-nish` at `at`. */
  checkHint(value: i32, key: string, at: string): boolean {
    const doc = this.doc
    const text = doc.kind(value) === JSON_VALUE_STRING ? doc.string(value) : ""
    const pointer = `${at}/${jsonPointerEscape(key)}`
    if (key === "type") {
      if (!listHas(HINT_TYPES(), text)) {
        return this.refuse(pointer, `${doc.stringify(value)} is not one of ${HINT_TYPES().join(", ")}`)
      }
    } else if (key === "name") {
      if (!isRenameIdentifier(text)) {
        return this.refuse(pointer, `${doc.stringify(value)} is not an identifier`)
      }
    } else if (key === "coerce") {
      if (doc.kind(value) !== JSON_VALUE_BOOLEAN) {
        return this.refuse(pointer, "`coerce` is not a boolean")
      }
    } else {
      return this.refuse(
        pointer,
        `\`${key}\` is not a hint; \`x-nish\` takes \`type\`, \`name\` and \`coerce\``
      )
    }
    const hint = new SchemaHint()
    hint.value = value
    hint.key = key
    hint.pointer = pointer
    this.hints.push(hint)
    return true
  }

  /** Refuses the first hint nothing read: its schema has nothing the hint applies to. */
  checkHintsRead(): void {
    for (const hint of this.hints) {
      if (this.hintsRead.indexOf(hint.value) < 0) {
        let why = "a `coerce` hint marks a class, and this schema makes none"
        if (hint.key === "type") {
          why = "a `type` hint applies to an `integer` or a `number` schema, and this is neither"
        } else if (hint.key === "name") {
          why = "a `name` hint names a class, a union or a property, and this schema is none of them"
        }
        this.refuse(hint.pointer, why)
        return
      }
    }
  }

  /** Refuses any keyword of the schema at `v` that this stage does not read. */
  checkKeywords(v: i32, pointer: string, root: boolean): boolean {
    const doc = this.doc
    const known = KNOWN_KEYWORDS()
    const refs = REF_KEYWORDS()
    const s3 = S3_KEYWORDS()
    const checks = VALIDATION_KEYWORDS()
    const n = doc.length(v)
    // The loop only finds the first refused key and why, so nothing a pass
    // allocates outlives it; the message is built once, after the loop.
    let bad = -1
    let reason = 0
    for (let i = 0; i < n && bad < 0; i++) {
      const key = doc.keyAt(v, i)
      if (listHas(known, key) || listHas(checks, key)) {
        reason = 0
      } else if (key === "$schema" || key === "$id" || key === "$defs" || key === "definitions") {
        reason = root ? 0 : 1
      } else if (listHas(READ_S3_KEYWORDS(), key)) {
        reason = 0
      } else if (listHas(refs, key)) {
        reason = 2
      } else if (listHas(s3, key)) {
        reason = 3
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
      return this.checkHints(v, pointer)
    }
    const key = doc.keyAt(v, bad)
    const at = `${pointer}/${jsonPointerEscape(key)}`
    if (reason === 1) {
      return this.refuse(at, `\`${key}\` is read only at the root`)
    }
    if (reason === 2) {
      return this.refuse(
        at,
        `\`${key}\` is not read; nish schema follows only a \`$ref\` within the one document`
      )
    }
    if (reason === 3) {
      return this.refuse(at, `\`${key}\` has no typed-JSON form`)
    }
    return this.refuse(at, `unknown keyword \`${key}\`; --allow-unknown ${key} keeps it as a JSDoc tag`)
  }

  /**
   * Refuses an annotation whose value is not the kind its JSDoc tag reads,
   * which would otherwise be dropped from the output without a word, and
   * records the rest for `warnUncarried`.
   */
  checkAnnotations(v: i32, pointer: string): boolean {
    const doc = this.doc
    const text = TEXT_ANNOTATIONS()
    const flags = FLAG_ANNOTATIONS()
    for (const textItem of text) {
      const x = doc.get(v, textItem)
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_STRING) {
        return this.annotationRefused(pointer, textItem, "a string")
      }
    }
    for (const flagsItem of flags) {
      const x = doc.get(v, flagsItem)
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_BOOLEAN) {
        return this.annotationRefused(pointer, flagsItem, "a boolean")
      }
    }
    const contents = ["contentEncoding", "contentMediaType"]
    for (const content of contents) {
      const x = doc.get(v, content)
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_STRING) {
        return this.annotationRefused(pointer, content, "a string")
      }
    }
    const examples = doc.get(v, "examples")
    if (examples >= 0 && doc.kind(examples) !== JSON_VALUE_ARRAY) {
      return this.annotationRefused(pointer, "examples", "an array")
    }
    const external = doc.get(v, "externalDocs")
    if (external >= 0 && doc.kind(external) !== JSON_VALUE_OBJECT) {
      return this.annotationRefused(pointer, "externalDocs", "an object")
    }
    const xml = doc.get(v, "xml")
    if (xml >= 0 && doc.kind(xml) !== JSON_VALUE_OBJECT) {
      return this.annotationRefused(pointer, "xml", "an object")
    }
    const parts = ["description", "url"]
    for (const part of parts) {
      const x = external < 0 ? -1 : doc.get(external, part)
      if (x >= 0 && doc.kind(x) !== JSON_VALUE_STRING) {
        return this.annotationRefused(`${pointer}/externalDocs`, part, "a string")
      }
    }
    this.noteSchema(v, pointer)
    return true
  }

  /** Refuses the annotation `key` at `pointer`, which is not `kind`. */
  annotationRefused(pointer: string, key: string, kind: string): boolean {
    return this.refuse(`${pointer}/${jsonPointerEscape(key)}`, `\`${key}\` is not ${kind}`)
  }

  /** The JSDoc and comments of the schema at `v`. */
  annotations(v: i32): SchemaDoc {
    const doc = this.doc
    const out = new SchemaDoc()
    this.carried.push(v)
    const title = doc.get(v, "title")
    if (title >= 0 && doc.kind(title) === JSON_VALUE_STRING && !isBlankSchemaText(doc.string(title))) {
      const lines = docLines(doc.string(title))
      for (const docText of lines) {
        out.head.push(docText)
      }
    }
    const description = doc.get(v, "description")
    if (
      description >= 0 &&
      doc.kind(description) === JSON_VALUE_STRING &&
      !isBlankSchemaText(doc.string(description))
    ) {
      const lines = docLines(doc.string(description))
      for (const docText of lines) {
        out.body.push(docText)
      }
    }
    const comment = doc.get(v, "$comment")
    if (comment >= 0 && doc.kind(comment) === JSON_VALUE_STRING) {
      const lines = commentLines(doc.string(comment))
      for (const linesItem of lines) {
        out.comments.push(linesItem)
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
      out.tags.push(`@default ${schemaDocText(this.jsonText(dflt))}`)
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
      out.tags.push(`@${key} ${schemaDocText(this.jsonText(x))}`)
    }
  }

  /**
   * `@<key> <JSON>` for the `i`th key of the schema at `v`, when it is a
   * vendor keyword `--drop-vendor` keeps or one `--allow-unknown` names.
   */
  unknownTag(out: SchemaDoc, v: i32, i: i32): void {
    const doc = this.doc
    const key = doc.keyAt(v, i)
    if (this.keptAsTag(key)) {
      out.tags.push(`@${schemaDocText(key)} ${schemaDocText(this.jsonText(doc.at(v, i)))}`)
    }
  }

  /** Whether `key` is written as a tag of its own name; `x-nish` is read, not kept. */
  keptAsTag(key: string): boolean {
    if (key === "x-nish") {
      return false
    }
    const vendor = key.startsWith("x-") && !this.options.dropVendor
    return vendor || listHas(this.options.allowUnknown, key)
  }

  /** One `@example` block: the value pretty-printed, indent 2. */
  exampleTag(out: SchemaDoc, v: i32): void {
    out.tags.push("@example")
    const text = new StringBuilder()
    this.pretty(text, v, 0)
    const lines = docLines(text.toText())
    for (const line of lines) {
      out.tags.push(line)
    }
  }

  /**
   * `v` as minified JSON: what `doc.stringify(v)` gives, without the buffer
   * the size of the whole document it takes for each call. A tag or a default
   * per field would make that the square of the schema's size.
   */
  jsonText(v: i32): string {
    const out = new StringBuilder()
    this.addJson(out, v)
    return out.toText()
  }

  /** Adds `jsonText(v)` to `out`. */
  addJson(out: StringBuilder, v: i32): void {
    const doc = this.doc
    const kind = doc.kind(v)
    if (kind === JSON_VALUE_STRING) {
      addJsonQuoted(out, doc.string(v))
    } else if (kind === JSON_VALUE_NUMBER) {
      out.add(doc.numberText(v))
    } else if (kind === JSON_VALUE_BOOLEAN) {
      out.add(doc.boolean(v) ? "true" : "false")
    } else if (kind === JSON_VALUE_NULL) {
      out.add("null")
    } else {
      const object = kind === JSON_VALUE_OBJECT
      out.add(object ? "{" : "[")
      for (let i = 0; i < doc.length(v); i++) {
        if (i > 0) {
          out.add(",")
        }
        if (object) {
          addJsonQuoted(out, doc.keyAt(v, i))
          out.add(":")
        }
        this.addJson(out, doc.at(v, i))
      }
      out.add(object ? "}" : "]")
    }
  }

  /** `v` as JSON, indent 2 from `depth`, empty containers as `[]` and `{}`. */
  pretty(out: StringBuilder, v: i32, depth: i32): void {
    const doc = this.doc
    const kind = doc.kind(v)
    const n = kind === JSON_VALUE_ARRAY || kind === JSON_VALUE_OBJECT ? doc.length(v) : 0
    if (n === 0) {
      this.addJson(out, v)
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
    // Read once, here: a schema reached inside this one is not at the `$ref`.
    const site = this.refSite.length > 0 ? this.refSite : pointer
    this.refSite = ""
    const hit = this.cacheHandles.indexOf(v)
    if (hit >= 0 && hit < this.cacheTypes.length) {
      const known = this.cacheTypes[hit]
      // A schema that admits `null` is cached as its class before its own
      // fields are read, so a use inside them is `| null`, not a cycle.
      if (this.declaresNull(v)) {
        return this.nullableOf(known, pointer)
      }
      if (this.reachesItself(v)) {
        this.refuse(
          site,
          `class \`${known.text}\` reaches itself through a field that is not \`| null\`, an array or a map`
        )
        return null
      }
      return known
    }
    const t = this.typeOfNew(v, pointer, className, root)
    if (t !== null) {
      this.remember(v, t)
    }
    return t
  }

  /** Records `t` as the type of the schema `v`, over any it had. */
  remember(v: i32, t: SchemaType): void {
    const at = this.cacheHandles.indexOf(v)
    if (at >= 0 && at < this.cacheTypes.length) {
      this.cacheTypes[at] = t
      return
    }
    this.cacheHandles.push(v)
    this.cacheTypes.push(t)
  }

  /**
   * Whether a use of the class schema `v` now sits inside its own fields
   * with no `| null`, array or map between: a value that holds itself.
   */
  reachesItself(v: i32): boolean {
    for (let i = this.frames.length - 1; i >= 0; i--) {
      if (i < this.frames.length) {
        const frame = this.frames[i]
        if (frame === -1) {
          return false
        }
        if (frame === v) {
          return true
        }
      }
    }
    return false
  }

  /**
   * Whether the schema `v` admits `null` beside its type: a `type` list
   * naming `"null"`, `nullable: true`, or a `null` branch of `oneOf` or
   * `anyOf`.
   */
  declaresNull(v: i32): boolean {
    const doc = this.doc
    if (doc.kind(v) !== JSON_VALUE_OBJECT) {
      return false
    }
    if (!valuesTakeNull(doc, v)) {
      return false
    }
    const flag = doc.get(v, "nullable")
    if (flag >= 0 && doc.kind(flag) === JSON_VALUE_BOOLEAN && doc.boolean(flag)) {
      return true
    }
    const type = doc.get(v, "type")
    for (let i = 0; type >= 0 && doc.kind(type) === JSON_VALUE_ARRAY && i < doc.length(type); i++) {
      const entry = doc.at(type, i)
      if (doc.kind(entry) === JSON_VALUE_STRING && doc.string(entry) === "null") {
        return true
      }
    }
    const ones = ["oneOf", "anyOf"]
    for (const onesItem of ones) {
      const list = doc.get(v, onesItem)
      for (let i = 0; list >= 0 && doc.kind(list) === JSON_VALUE_ARRAY && i < doc.length(list); i++) {
        if (this.isNullSchema(doc.at(list, i))) {
          return true
        }
      }
    }
    return false
  }

  /** The `nullable` keyword of `v`: 1 for `true`, 0 for `false` or none, -1 refused. */
  nullableFlag(v: i32, pointer: string): i32 {
    const doc = this.doc
    const flag = doc.get(v, "nullable")
    if (flag < 0) {
      return 0
    }
    if (doc.kind(flag) !== JSON_VALUE_BOOLEAN) {
      this.refuse(`${pointer}/nullable`, "`nullable` is not a boolean")
      return -1
    }
    return doc.boolean(flag) ? 1 : 0
  }

  /** The type of the schema `v`, not yet typed: see `typeOf`. */
  typeOfNew(v: i32, pointer: string, className: string, root: boolean): SchemaType | null {
    const doc = this.doc
    if (doc.kind(v) !== JSON_VALUE_OBJECT) {
      this.refuse(pointer, "a boolean schema (`true` or `false`) has no typed-JSON form")
      return null
    }
    if (!this.checkKeywords(v, pointer, root) || !this.checkAnnotations(v, pointer)) {
      return null
    }
    if (doc.get(v, "$ref") >= 0) {
      return this.refType(v, pointer)
    }
    const flag = this.nullableFlag(v, pointer)
    if (flag < 0) {
      return null
    }
    if (flag > 0 && root) {
      this.refuse(`${pointer}/nullable`, "the root is a class, never `null`")
      return null
    }
    if (!this.checkAlone(v, pointer)) {
      return null
    }
    if (doc.get(v, "allOf") >= 0) {
      if (flag === 0) {
        return this.allOfType(v, pointer, className)
      }
      this.frames.push(-1)
      const merged = this.allOfType(v, pointer, className)
      this.frames.pop()
      return merged === null ? null : this.nullableOf(merged, pointer)
    }
    if (doc.get(v, "oneOf") >= 0) {
      return this.choiceType(v, pointer, className, "oneOf", flag > 0)
    }
    if (doc.get(v, "anyOf") >= 0) {
      return this.choiceType(v, pointer, className, "anyOf", flag > 0)
    }
    if (doc.get(v, "discriminator") >= 0) {
      this.refuse(`${pointer}/discriminator`, "`discriminator` without `oneOf` or `anyOf` names no variants")
      return null
    }
    const type = doc.get(v, "type")
    let name = ""
    let nullable = false
    if (type < 0) {
      const inferred = inferType(doc, v, pointer)
      if (inferred.problem.length > 0) {
        this.refuse(inferred.problemAt, inferred.problem)
        return null
      }
      name = inferred.name
      nullable = inferred.nullable
    } else if (doc.kind(type) === JSON_VALUE_ARRAY) {
      if (doc.length(type) === 0) {
        this.refuse(`${pointer}/type`, "`type` is an empty list, which no value matches")
        return null
      }
      let named = -1
      for (let i = 0; i < doc.length(type); i++) {
        const entry = doc.at(type, i)
        if (doc.kind(entry) !== JSON_VALUE_STRING) {
          this.refuse(`${pointer}/type/${i}`, "a `type` entry is not a string")
          return null
        }
        if (doc.stringEquals(entry, "null")) {
          nullable = true
        } else if (named >= 0) {
          this.refuse(`${pointer}/type`, "two types are an untagged union, which has no typed-JSON form")
          return null
        } else {
          named = i
        }
      }
      // Read after the loop, so no pass of it allocates the name.
      name = named >= 0 ? doc.string(doc.at(type, named)) : ""
    } else if (doc.kind(type) === JSON_VALUE_STRING) {
      name = doc.string(type)
    } else {
      this.refuse(`${pointer}/type`, "`type` is not a string or a list of strings")
      return null
    }
    nullable = nullable || flag > 0
    if (nullable && !valuesTakeNull(doc, v)) {
      nullable = false
    }
    if (name.length === 0 || name === "null") {
      this.refuse(
        `${pointer}/type`,
        'a `null` type alone has no typed-JSON form; `[T, "null"]` is a nullable T'
      )
      return null
    }
    if (nullable && root) {
      this.refuse(`${pointer}/type`, "the root is a class, never `null`")
      return null
    }
    if (!nullable) {
      return this.plainType(v, pointer, className, root, name, nullable)
    }
    this.frames.push(-1)
    const inner = this.plainType(v, pointer, className, root, name, nullable)
    this.frames.pop()
    return inner === null ? null : this.nullableOf(inner, pointer)
  }

  /**
   * Refuses a keyword that says more of the values than the `allOf`, `oneOf`
   * or `anyOf` beside it: no field or class carries it.
   */
  checkAlone(v: i32, pointer: string): boolean {
    const doc = this.doc
    const ones = ["allOf", "oneOf", "anyOf"]
    const checks = VALIDATION_KEYWORDS()
    for (const one of ones) {
      if (doc.get(v, one) >= 0) {
        for (const key of checks) {
          if (doc.get(v, key) >= 0) {
            const step =
              one === "allOf"
                ? "the class it merges carries no rule, so delete it"
                : "move it to a branch whose type carries it, or delete it when none does"
            return this.refuse(
              `${pointer}/${key}`,
              `\`${key}\` beside \`${one}\` has no typed-JSON form; ${step}`
            )
          }
        }
      }
    }
    // `allOfType` refuses its own siblings.
    if (doc.get(v, "allOf") < 0 && doc.get(v, "oneOf") >= 0 && doc.get(v, "anyOf") >= 0) {
      return this.refuse(
        `${pointer}/anyOf`,
        "`anyOf` beside `oneOf` has no typed-JSON form; keep one of them"
      )
    }
    return true
  }

  /**
   * Refuses the first of `properties`, `required`, `additionalProperties` and
   * `items` beside `one` (`oneOf` or `anyOf`) at `v` that says more than its
   * branches do. `kind` is the kind of `SchemaType` the branches gave,
   * `targets` their schemas, and `tag` the union's tag, or "".
   */
  checkChoiceAlone(v: i32, pointer: string, one: string, kind: string, targets: i32[], tag: string): boolean {
    const doc = this.doc
    const shapes = ["properties", "required", "additionalProperties", "items"]
    const objects = kind !== "scalar" && kind !== "array"
    const tagAt = `${pointer}/properties/${jsonPointerEscape(tag)}`
    for (const key of shapes) {
      const x = doc.get(v, key)
      if (x < 0) {
        continue
      }
      if (key === "items") {
        if (kind === "array" && !this.takesAll(x)) {
          return this.refuse(
            `${pointer}/items`,
            `\`items\` beside \`${one}\` has no typed-JSON form; write it in the branch that is an array`
          )
        }
        continue
      }
      if (!objects || this.saysNothing(v, key, targets)) {
        continue
      }
      if (key === "properties" && tag.length > 0 && doc.kind(x) === JSON_VALUE_OBJECT) {
        // Naming the tag a string, as OpenAPI documents do, repeats the branches.
        const named = doc.get(x, tag)
        if (named >= 0 && doc.length(x) === 1 && !this.tagConstrained(v, tag, true)) {
          if (!this.checkAnnotations(named, tagAt)) {
            return false
          }
          continue
        }
      }
      let step = "write it in each branch's object schema"
      if (key === "required") {
        step = `${step}, beside the \`properties\` that declare each name`
      } else if (key === "additionalProperties" && doc.kind(x) === JSON_VALUE_OBJECT) {
        step = "no class carries it, so delete it"
      }
      return this.refuse(`${pointer}/${key}`, `\`${key}\` beside \`${one}\` has no typed-JSON form; ${step}`)
    }
    return true
  }

  /** Whether `x` is a schema every value passes: `true` or `{}`. */
  takesAll(x: i32): boolean {
    const doc = this.doc
    const kind = doc.kind(x)
    return kind === JSON_VALUE_BOOLEAN ? doc.boolean(x) : kind === JSON_VALUE_OBJECT && doc.length(x) === 0
  }

  /**
   * Whether the keyword `key` at `v` says nothing more of an object that
   * already passes one of the object schemas `targets`, so that leaving it
   * out loses nothing. A keyword not known to is taken to say something.
   */
  saysNothing(v: i32, key: string, targets: i32[]): boolean {
    const doc = this.doc
    const x = doc.get(v, key)
    const kind = doc.kind(x)
    if (listHas(NOT_OF_OBJECTS(), key)) {
      return true
    }
    if (key === "additionalProperties" || key === "unevaluatedProperties" || key === "propertyNames") {
      return this.takesAll(x)
    }
    if (key === "properties" || key === "patternProperties" || key.startsWith("dependent")) {
      return kind === JSON_VALUE_OBJECT && doc.length(x) === 0
    }
    if (key === "nullable") {
      return kind === JSON_VALUE_BOOLEAN && !doc.boolean(x)
    }
    if (key === "minProperties") {
      return kind === JSON_VALUE_NUMBER && doc.numberText(x) === "0"
    }
    if (key === "if") {
      return doc.get(v, "then") < 0 && doc.get(v, "else") < 0
    }
    if (key === "then" || key === "else") {
      return doc.get(v, "if") < 0
    }
    if (key === "type" && kind === JSON_VALUE_STRING) {
      return doc.stringEquals(x, "object")
    }
    if (kind !== JSON_VALUE_ARRAY) {
      return false
    }
    if (key === "type") {
      for (let i = 0; i < doc.length(x); i++) {
        const entry = doc.at(x, i)
        if (doc.kind(entry) === JSON_VALUE_STRING && doc.stringEquals(entry, "object")) {
          return true
        }
      }
      return false
    }
    if (key !== "required") {
      return false
    }
    for (let i = 0; i < doc.length(x); i++) {
      const entry = doc.at(x, i)
      if (doc.kind(entry) !== JSON_VALUE_STRING) {
        return false
      }
      const name = doc.string(entry)
      for (const target of targets) {
        if (!this.requires(target, name)) {
          return false
        }
      }
    }
    return true
  }

  /** Warns that the `discriminator` at `v`, which an `allOf` merges, was not used. */
  warnDiscriminator(v: i32, pointer: string): void {
    if (this.doc.get(v, "discriminator") >= 0) {
      this.warn(
        `#${pointer}/discriminator: \`allOf\` merges one class, which has no variants to tell apart, so it was not used`
      )
    }
  }

  /** What the validation keywords at `v` say about the type `base`, or null once one is refused. */
  limitsOf(
    v: i32,
    pointer: string,
    base: string,
    element: string,
    nullable: boolean
  ): SchemaConstraints | null {
    const options = this.options
    const hint = base === "integer" || base === "number" ? this.hintText(v, "type") : ""
    const limits = readConstraints(
      this.doc,
      v,
      pointer,
      base,
      element,
      nullable,
      options.exactNumbers,
      options.formatsAsTags,
      hint
    )
    if (limits.problem.length > 0) {
      this.refuse(limits.problemAt, limits.problem)
      return null
    }
    return limits
  }

  /** The type of the `integer`, `number`, `string` or `boolean` schema at `v`. */
  scalarType(v: i32, pointer: string, name: string, nullable: boolean, t: SchemaType): SchemaType | null {
    const limits = this.limitsOf(v, pointer, name, "", nullable)
    if (limits === null) {
      return null
    }
    t.limits = limits
    if (limits.holds === "JsonNumber") {
      return this.jsonNumberType(t)
    }
    t.text = limits.holds
    t.zero = "0"
    if (name === "string") {
      t.zero = '""'
    } else if (name === "boolean") {
      t.zero = "false"
    }
    return t
  }

  /**
   * Whether `held`, the type of `what`, carries no check: a `constraints`
   * literal names fields only, so one on an element or a value is refused.
   */
  unlimited(held: SchemaType, what: string): boolean {
    const limits = held.limits
    if (limits === null) {
      return true
    }
    if (limits.limits.length > 0) {
      const first = limits.limits[0]
      if (first.at === `${limits.pointer}/type`) {
        const hinted = this.hintText(limits.source, "type").length > 0
        const by = hinted ? "a `JsonNumber` hint" : "--exact-numbers"
        return this.refuse(
          first.at,
          `${by} cannot check that ${what} is an integer: use \`"type": "number"\` or drop the ${hinted ? "hint" : "flag"}`
        )
      }
      const key = first.at.endsWith("/const") ? "const" : first.key
      return this.refuse(first.at, `\`${key}\` on ${what} has no typed-JSON form`)
    }
    if (limits.format.length > 0) {
      return this.refuse(`${limits.pointer}/format`, `\`format\` on ${what} has no field to carry its tag`)
    }
    return true
  }

  /** The type of the schema at `v`, whose `type` is the one name `name`. */
  plainType(
    v: i32,
    pointer: string,
    className: string,
    root: boolean,
    name: string,
    nullable: boolean
  ): SchemaType | null {
    const doc = this.doc
    const t = new SchemaType()
    if (name !== "object" && !root) {
      const structural = ["properties", "required", "additionalProperties"]
      for (const key of structural) {
        if (doc.get(v, key) >= 0) {
          this.refuse(`${pointer}/${key}`, `\`${key}\` on a \`${name}\` schema`)
          return null
        }
      }
    }
    if (name !== "array" && doc.get(v, "items") >= 0) {
      this.refuse(`${pointer}/items`, `\`items\` on a \`${name}\` schema`)
      return null
    }
    if (name === "integer" || name === "number" || name === "string" || name === "boolean") {
      return this.scalarType(v, pointer, name, nullable, t)
    }
    if (name === "array") {
      return this.arrayType(v, pointer, className, t)
    }
    if (name === "object") {
      const extra = doc.get(v, "additionalProperties")
      if (extra >= 0 && doc.kind(extra) === JSON_VALUE_OBJECT) {
        return this.mapType(v, pointer, className, root, t)
      }
      return this.classType(v, pointer, className, [v], [pointer], t, v)
    }
    this.refuse(`${pointer}/type`, `unknown type ${doc.stringify(doc.get(v, "type"))}`)
    return null
  }

  /**
   * The class `allOf` at `v` merges (§4): at most one `$ref` and inline
   * object schemas, their properties apart, copied into one class.
   */
  allOfType(v: i32, pointer: string, className: string): SchemaType | null {
    const doc = this.doc
    const at = `${pointer}/allOf`
    const list = doc.get(v, "allOf")
    if (doc.kind(list) !== JSON_VALUE_ARRAY || doc.length(list) === 0) {
      this.refuse(at, "`allOf` is not a list of schemas")
      return null
    }
    const beside = ["type", "properties", "required", "additionalProperties", "oneOf", "anyOf", "$ref"]
    for (const key of beside) {
      if (doc.get(v, key) >= 0) {
        let step = 'write it in an inline branch with `type: "object"`'
        if (key === "oneOf" || key === "anyOf") {
          step = "keep one of them"
        } else if (key === "required") {
          step =
            "list each name beside the `properties` that declare it, in the branch or in the schema its `$ref` names"
        } else if (key === "additionalProperties") {
          step = "delete it, or write the branches as one schema"
        }
        this.refuse(`${pointer}/${key}`, `\`${key}\` beside \`allOf\` has no typed-JSON form; ${step}`)
        return null
      }
    }
    this.warnDiscriminator(v, pointer)
    const sources: i32[] = []
    const pointers: string[] = []
    let refSeen = false
    let notesFrom = v
    let extraAt = ""
    let closedAt = ""
    const branches = doc.length(list)
    for (let i = 0; i < branches; i++) {
      const branch = doc.at(list, i)
      const bp = `${at}/${i}`
      let source = branch
      let sourcePointer = bp
      if (doc.kind(branch) === JSON_VALUE_OBJECT && doc.get(branch, "$ref") >= 0) {
        if (refSeen) {
          this.refuse(
            bp,
            "a second `$ref` in `allOf` is beyond the flat merge; one `$ref` and inline objects merge"
          )
          return null
        }
        source = this.allOfTarget(branch, bp)
        if (source < 0) {
          return null
        }
        sourcePointer = this.refPointer
        refSeen = true
        const extra = doc.get(source, "additionalProperties")
        if (extra >= 0 && doc.kind(extra) === JSON_VALUE_BOOLEAN && !doc.boolean(extra)) {
          closedAt = sourcePointer
        }
      } else if (!this.isFlatBranch(branch)) {
        this.refuse(
          bp,
          "this `allOf` branch is beyond the flat merge; a branch is one `$ref` or an object schema of `properties`"
        )
        return null
      } else {
        if (!this.checkKeywords(branch, bp, false) || !this.checkAnnotations(branch, bp)) {
          return null
        }
        this.warnDiscriminator(branch, bp)
        const texts = ["title", "description", "additionalProperties"]
        for (let k = 0; k < texts.length; k++) {
          if (doc.get(branch, texts[k]) >= 0 && (doc.get(v, texts[k]) >= 0 || (k < 2 && notesFrom !== v))) {
            this.refuse(`${bp}/${texts[k]}`, `two \`allOf\` branches set \`${texts[k]}\`; one class has one`)
            return null
          }
        }
        if (doc.get(branch, "additionalProperties") >= 0) {
          if (extraAt.length > 0) {
            this.refuse(
              `${bp}/additionalProperties`,
              "two `allOf` branches set `additionalProperties`; one class has one"
            )
            return null
          }
          extraAt = bp
          const extra = doc.get(branch, "additionalProperties")
          if (doc.kind(extra) === JSON_VALUE_BOOLEAN && !doc.boolean(extra)) {
            closedAt = bp
          }
        }
        if (doc.get(branch, "title") >= 0 || doc.get(branch, "description") >= 0) {
          notesFrom = branch
        }
      }
      sources.push(source)
      pointers.push(sourcePointer)
    }
    if (!this.distinctKeys(sources, pointers)) {
      return null
    }
    if (closedAt.length > 0) {
      for (let s = 0; s < sources.length && s < pointers.length; s++) {
        const props = doc.get(sources[s], "properties")
        if (pointers[s] !== closedAt && props >= 0 && doc.length(props) > 0) {
          this.refuse(
            `${closedAt}/additionalProperties`,
            `\`additionalProperties: false\` here refuses #${pointers[s]}'s properties, which JSON Schema validates branch by branch, so no object passes both; drop it, or write the branches as one schema`
          )
          return null
        }
      }
    }
    return this.classType(v, pointer, className, sources, pointers, new SchemaType(), notesFrom)
  }

  /**
   * True when no property of the merge sources `sources` is also an earlier
   * source's; refuses the first one that is.
   */
  distinctKeys(sources: i32[], pointers: string[]): boolean {
    const doc = this.doc
    // The search stores nothing, so each pass's key is released with it; the
    // refusal is built once, after it.
    let later = -1
    let key = -1
    let earlier = -1
    for (let s = 1; s < sources.length && later < 0; s++) {
      const props = doc.get(sources[s], "properties")
      const n = props >= 0 && doc.kind(props) === JSON_VALUE_OBJECT ? doc.length(props) : 0
      for (let p = 0; p < n && later < 0; p++) {
        const name = doc.keyAt(props, p)
        for (let e = 0; e < s && e < sources.length; e++) {
          const before = doc.get(sources[e], "properties")
          if (before >= 0 && doc.kind(before) === JSON_VALUE_OBJECT && doc.get(before, name) >= 0) {
            later = s
            key = p
            earlier = e
            break
          }
        }
      }
    }
    if (
      later < 0 ||
      later >= sources.length ||
      later >= pointers.length ||
      earlier < 0 ||
      earlier >= pointers.length
    ) {
      return true
    }
    const name = doc.keyAt(doc.get(sources[later], "properties"), key)
    this.refuse(
      `${pointers[later]}/properties/${jsonPointerEscape(name)}`,
      `property \`${name}\` is also #${pointers[earlier]}'s; the flat merge takes each property from one branch`
    )
    return false
  }

  /** The object schema the `$ref` branch `branch` of an `allOf` names, or -1. */
  allOfTarget(branch: i32, pointer: string): i32 {
    return this.allOfHop(branch, pointer, pointer, 0)
  }

  /**
   * One hop of `allOfTarget`: `target` is the schema `hops` `$ref`s from the
   * branch at `pointer`, and `at` is where it sits, so a refusal points at the
   * `$ref` it reads rather than the branch's. A call per hop, not a loop,
   * because `resolveRef` keeps each hop's pointer in `refPointer`.
   */
  allOfHop(target: i32, pointer: string, at: string, hops: i32): i32 {
    const doc = this.doc
    if (hops >= 8) {
      this.refuse(pointer, "this `$ref` follows more than 8 `$ref`s")
      return -1
    }
    const ref = doc.get(target, "$ref")
    if (ref < 0) {
      if (!this.isFlatBranch(target) || doc.get(target, "type") < 0) {
        this.refuse(
          pointer,
          "this `$ref` names a schema that is not a plain object schema, which the flat merge copies"
        )
        return -1
      }
      if (!this.checkKeywords(target, at, false) || !this.checkAnnotations(target, at)) {
        return -1
      }
      return target
    }
    if (doc.kind(ref) !== JSON_VALUE_STRING) {
      this.refuse(`${at}/$ref`, "`$ref` is not a string")
      return -1
    }
    if (!this.checkAnnotations(target, at)) {
      return -1
    }
    if (doc.get(target, "x-nish") >= 0) {
      this.refuse(`${at}/x-nish`, "`x-nish` beside a `$ref` the flat merge copies has nothing to apply to")
      return -1
    }
    const next = this.resolveRef(doc.string(ref), `${at}/$ref`)
    if (next < 0) {
      return -1
    }
    if (doc.kind(next) !== JSON_VALUE_OBJECT) {
      this.refuse(
        pointer,
        "this `$ref` names a schema that is not a plain object schema, which the flat merge copies"
      )
      return -1
    }
    const named = this.allOfHop(next, pointer, this.refPointer, hops + 1)
    if (named < 0 || !this.checkRefAlone(target, at, named)) {
      return -1
    }
    this.warnDiscriminator(target, at)
    return named
  }

  /** Whether `v` is an object schema of `properties` that the flat merge copies. */
  isFlatBranch(v: i32): boolean {
    const doc = this.doc
    if (doc.kind(v) !== JSON_VALUE_OBJECT) {
      return false
    }
    const shapes = ["$ref", "oneOf", "anyOf", "allOf", "items", "nullable"]
    for (const shape of shapes) {
      if (doc.get(v, shape) >= 0) {
        return false
      }
    }
    const type = doc.get(v, "type")
    if (type >= 0) {
      return doc.kind(type) === JSON_VALUE_STRING && doc.string(type) === "object"
    }
    return doc.get(v, "properties") >= 0
  }

  /**
   * The tagged union `one` (`oneOf` or `anyOf`) at `v` names (§4): an enum
   * of its tags, each branch a class with a `readonly kind`, and the type of
   * them all.
   */
  unionType(v: i32, pointer: string, className: string, one: string, nullable: boolean): SchemaType | null {
    const doc = this.doc
    const at = `${pointer}/${one}`
    const tags = this.tagsOf(v, one, pointer, true)
    if (this.failure.length > 0) {
      return null
    }
    if (tags.problem.length > 0) {
      this.refuse(tags.problemAt, tags.problem)
      return null
    }
    if (!this.checkChoiceAlone(v, pointer, one, "union", tags.targets, tags.key)) {
      return null
    }
    const given = this.nameOf(v, pointer)
    const cls = new SchemaClass()
    cls.name = given.length > 0 ? given : className
    cls.pointer = pointer
    cls.isUnion = true
    cls.tagEnum = `${cls.name}Tag`
    cls.wires = tags.wires
    if (!this.claimName(cls.name, pointer) || !this.claimName(cls.tagEnum, pointer)) {
      return null
    }
    for (let b = 0; b < tags.wires.length && b < tags.branches.length; b++) {
      const member = pascalOf(tags.wires[b])
      const seen = cls.members.indexOf(member)
      if (seen >= 0 && seen < tags.wires.length) {
        this.refuse(
          `${at}/${tags.branches[b]}`,
          `tags \`${tags.wires[seen]}\` and \`${tags.wires[b]}\` are both \`${cls.tagEnum}.${member}\``
        )
        return null
      }
      cls.members.push(member)
    }
    const notes = this.annotations(v)
    cls.comments = notes.comments
    cls.doc = this.jsdoc(notes, [])
    cls.index = this.classes.length
    this.classes.push(cls)
    const t = new SchemaType()
    t.kind = "union"
    t.cls = cls
    t.text = cls.name
    t.ctorValue = `default${cls.name}()`
    t.zero = t.ctorValue
    this.remember(v, t)
    const list = doc.get(v, one)
    // The default (§5.1) makes the first variant: `checkDefaults` finds a cycle.
    this.frames.push(-1)
    for (let b = 0; b < tags.branches.length && b < tags.wires.length && b < cls.members.length; b++) {
      const i = tags.branches[b]
      const bt = this.typeOf(doc.at(list, i), `${at}/${i}`, `${cls.name}${cls.members[b]}`, false)
      if (bt === null || !this.addVariant(cls, bt, `${at}/${i}`, tags.key, b)) {
        this.frames.pop()
        return null
      }
    }
    this.frames.pop()
    return nullable ? this.nullableOf(t, pointer) : t
  }

  /** Makes the class `bt` names the `b`th variant of the union `cls`. */
  addVariant(cls: SchemaClass, bt: SchemaType, pointer: string, key: string, b: i32): boolean {
    const vc = bt.cls
    if (bt.kind !== "class" || bt.nullable || vc === null) {
      return this.refuse(pointer, "a union's branch is not an object schema; typed JSON tags only classes")
    }
    const tag: SchemaField | null = vc.fields.length > 0 ? vc.fields[0] : null
    if (vc.tag.length > 0 || tag === null || tag.name !== "kind" || !tag.readonly || tag.key !== key) {
      return this.refuse(
        pointer,
        `class \`${vc.name}\` is a branch of two unions, or of a union nish schema did not find first; typed JSON gives a class one tag`
      )
    }
    if (b < 0 || b >= cls.members.length || b >= cls.wires.length) {
      return false
    }
    tag.type = `${cls.tagEnum}.${cls.members[b]}`
    tag.init = tag.type
    tag.t.text = tag.type
    vc.tag = cls.wires[b]
    cls.variants.push(vc)
    return true
  }

  /**
   * The tag key and each branch's wire value of the `oneOf` or `anyOf` at
   * `v`, its first problem in `problem`. Without `report`, a `$ref` that
   * names nothing is not refused: `typeOf` refuses it where it is used.
   */
  tagsOf(v: i32, one: string, pointer: string, report: boolean): UnionTags {
    const doc = this.doc
    const out = new UnionTags()
    const list = doc.get(v, one)
    const at = `${pointer}/${one}`
    const saved = this.failure
    const refs: string[] = []
    const count = doc.length(list)
    for (let i = 0; i < count; i++) {
      const branch = doc.at(list, i)
      if (!this.isNullSchema(branch)) {
        const first = doc.kind(branch) === JSON_VALUE_OBJECT ? doc.get(branch, "$ref") : -1
        const ref = first >= 0 && doc.kind(first) === JSON_VALUE_STRING ? doc.string(first) : ""
        const target = this.tagTarget(branch, `${at}/${i}/$ref`, 0)
        if (!report) {
          this.failure = saved
        }
        if (target < 0) {
          out.problem = "a branch's `$ref` names nothing"
          return out
        }
        out.branches.push(i)
        out.targets.push(target)
        refs.push(ref)
      }
    }
    if (out.targets.length === 0 && out.problem.length === 0) {
      return this.tagProblem(out, at, "every branch is `null`, so the union has no class to tag")
    }
    const disc = doc.get(v, "discriminator")
    let mapping = -1
    if (disc >= 0) {
      const name = doc.kind(disc) === JSON_VALUE_OBJECT ? doc.get(disc, "propertyName") : -1
      if (name < 0 || doc.kind(name) !== JSON_VALUE_STRING) {
        return this.tagProblem(
          out,
          `${pointer}/discriminator`,
          "`discriminator` has no string `propertyName`"
        )
      }
      out.key = doc.string(name)
      mapping = doc.get(disc, "mapping")
      if (mapping >= 0 && doc.kind(mapping) !== JSON_VALUE_OBJECT) {
        return this.tagProblem(out, `${pointer}/discriminator/mapping`, "`mapping` is not an object")
      }
      const entries = mapping >= 0 ? doc.length(mapping) : 0
      let stray = -1
      for (let m = 0; m < entries && stray < 0; m++) {
        if (!this.namesOneOf(doc.at(mapping, m), refs)) {
          stray = m
        }
      }
      if (stray >= 0) {
        return this.mappingProblem(
          out,
          pointer,
          mapping,
          stray,
          `this \`mapping\` entry names no \`$ref\` of \`${one}\``
        )
      }
    } else if (out.targets.length > 0) {
      const first = doc.get(out.targets[0], "properties")
      for (let p = 0; first >= 0 && doc.kind(first) === JSON_VALUE_OBJECT && p < doc.length(first); p++) {
        const key = doc.keyAt(first, p)
        let everyOne = out.key.length === 0
        for (let b = 0; b < out.targets.length && everyOne; b++) {
          everyOne = this.tagValue(out.targets[b], key) !== null
        }
        if (everyOne) {
          out.key = key
        }
      }
    }
    if (out.key.length === 0) {
      return this.tagProblem(
        out,
        at,
        "an untagged union has no typed-JSON form; give every branch one property with a `const`, or a `discriminator`"
      )
    }
    const entries = mapping >= 0 ? doc.length(mapping) : 0
    for (let b = 0; b < out.targets.length && b < refs.length && b < out.branches.length; b++) {
      const bp = `${at}/${out.branches[b]}`
      const ref = refs[b]
      let named = -1
      let again = -1
      for (let m = 0; m < entries && again < 0; m++) {
        if (doc.stringEquals(doc.at(mapping, m), ref)) {
          if (named < 0) {
            named = m
          } else {
            again = m
          }
        }
      }
      if (again >= 0) {
        return this.mappingProblem(
          out,
          pointer,
          mapping,
          again,
          `a second \`mapping\` key names \`${ref}\`; typed JSON gives a class one tag`
        )
      }
      let wire: string | null = named >= 0 ? doc.keyAt(mapping, named) : null
      const own = this.tagValue(out.targets[b], out.key)
      if (wire === null) {
        wire = own
      }
      if (wire === null && disc >= 0 && ref.length > 0) {
        // OpenAPI's implicit mapping: the schema's name is its tag
        wire = lastSegment(ref)
      }
      if (wire === null) {
        return this.tagProblem(out, bp, `this branch gives the tag \`${out.key}\` no value`)
      }
      if (this.tagConstrained(out.targets[b], out.key, own === null || own !== wire)) {
        return this.tagProblem(
          out,
          bp,
          `this branch's \`${out.key}\` does not hold just the tag \`${wire}\` it is given; make it \`const\` that tag, or leave it unconstrained`
        )
      }
      if (!this.requires(out.targets[b], out.key)) {
        return this.tagProblem(out, bp, `this branch does not list its tag \`${out.key}\` in \`required\``)
      }
      if (wire.length === 0) {
        return this.tagProblem(out, bp, "an empty tag names no enum member")
      }
      if (out.wires.indexOf(wire) >= 0) {
        return this.tagProblem(out, bp, `two branches carry the tag \`${wire}\``)
      }
      out.wires.push(wire)
    }
    return out
  }

  /**
   * Where the union branch `target` lands once its `$ref`s are followed, up
   * to 8 of them, or -1 when one names nothing. `at` is the branch's
   * `$ref`, for a refusal.
   */
  tagTarget(target: i32, at: string, hops: i32): i32 {
    const doc = this.doc
    if (hops >= 8 || target < 0 || doc.kind(target) !== JSON_VALUE_OBJECT) {
      return target
    }
    const next = doc.get(target, "$ref")
    if (next < 0 || doc.kind(next) !== JSON_VALUE_STRING) {
      return target
    }
    return this.tagTarget(this.resolveRef(doc.string(next), at), at, hops + 1)
  }

  /** Whether the `mapping` value `value` is a string one of `refs` spells. */
  namesOneOf(value: i32, refs: string[]): boolean {
    const doc = this.doc
    if (doc.kind(value) !== JSON_VALUE_STRING) {
      return false
    }
    for (const ref of refs) {
      if (doc.stringEquals(value, ref)) {
        return true
      }
    }
    return false
  }

  /** `tagProblem` at entry `m` of `mapping`, the `discriminator` mapping of the union at `pointer`. */
  mappingProblem(out: UnionTags, pointer: string, mapping: i32, m: i32, problem: string): UnionTags {
    return this.tagProblem(
      out,
      `${pointer}/discriminator/mapping/${jsonPointerEscape(this.doc.keyAt(mapping, m))}`,
      problem
    )
  }

  /** Sets `out`'s problem, the first only, and gives `out` back. */
  tagProblem(out: UnionTags, pointer: string, problem: string): UnionTags {
    if (out.problem.length === 0) {
      out.problem = problem
      out.problemAt = pointer
    }
    return out
  }

  /** The tag the object schema `v` gives `key`: a string `const`, or an `enum` of one string. */
  tagValue(v: i32, key: string): string | null {
    const doc = this.doc
    const props = doc.kind(v) === JSON_VALUE_OBJECT ? doc.get(v, "properties") : -1
    const p = props >= 0 && doc.kind(props) === JSON_VALUE_OBJECT ? doc.get(props, key) : -1
    if (p < 0 || doc.kind(p) !== JSON_VALUE_OBJECT) {
      return null
    }
    const value = doc.get(p, "const")
    if (value >= 0 && doc.kind(value) === JSON_VALUE_STRING) {
      return doc.string(value)
    }
    const list = doc.get(p, "enum")
    if (list >= 0 && doc.kind(list) === JSON_VALUE_ARRAY && doc.length(list) === 1) {
      const only = doc.at(list, 0)
      return doc.kind(only) === JSON_VALUE_STRING ? doc.string(only) : null
    }
    return null
  }

  /**
   * Whether the object schema `v`'s property `key` says more than that it
   * holds the branch's tag: anything but annotations, `"type": "string"`
   * and, unless `valueOff` (its `const` or `enum` is not the tag), a
   * `const` or an `enum`, or both when the `enum` holds the `const`. The tag
   * field drops the property's schema, so a `$ref`, a `pattern` or another
   * `type` there would go unchecked.
   */
  tagConstrained(v: i32, key: string, valueOff: boolean): boolean {
    const doc = this.doc
    const props = doc.kind(v) === JSON_VALUE_OBJECT ? doc.get(v, "properties") : -1
    const p = props >= 0 && doc.kind(props) === JSON_VALUE_OBJECT ? doc.get(props, key) : -1
    if (p < 0) {
      return false
    }
    if (doc.kind(p) !== JSON_VALUE_OBJECT) {
      return true
    }
    const held = doc.get(p, "const")
    const list = doc.get(p, "enum")
    if (held >= 0 && list >= 0) {
      // Pydantic writes both. Only an `enum` without the `const` says more.
      let holds = false
      for (let i = 0; doc.kind(list) === JSON_VALUE_ARRAY && i < doc.length(list) && !holds; i++) {
        const entry = doc.at(list, i)
        holds =
          doc.kind(entry) === JSON_VALUE_STRING &&
          doc.kind(held) === JSON_VALUE_STRING &&
          doc.stringEquals(entry, doc.string(held))
      }
      if (!holds) {
        return true
      }
    }
    const notes = ITEM_NOTES()
    for (let i = 0; i < doc.length(p); i++) {
      const k = doc.keyAt(p, i)
      const typeString =
        k === "type" &&
        doc.kind(doc.get(p, k)) === JSON_VALUE_STRING &&
        doc.stringEquals(doc.get(p, k), "string")
      const value = k === "const" || k === "enum"
      if (
        !typeString &&
        !listHas(notes, k) &&
        !k.startsWith("x-") &&
        !listHas(this.options.allowUnknown, k) &&
        (valueOff || !value)
      ) {
        return true
      }
    }
    return false
  }

  /** Whether the object schema `v` lists `key` in its `required`. */
  requires(v: i32, key: string): boolean {
    const doc = this.doc
    const list = doc.kind(v) === JSON_VALUE_OBJECT ? doc.get(v, "required") : -1
    for (let i = 0; list >= 0 && doc.kind(list) === JSON_VALUE_ARRAY && i < doc.length(list); i++) {
      const r = doc.at(list, i)
      if (doc.kind(r) === JSON_VALUE_STRING && doc.stringEquals(r, key)) {
        return true
      }
    }
    return false
  }

  /**
   * Registers the branches of every tagged union under `v` and under the
   * schemas its `$ref`s name, so a variant's class gets its `kind` field
   * however it is first reached.
   */
  findVariants(v: i32): void {
    this.variantsUnder(v, 0, true)
    let next = this.refsScanned
    while (next >= 0 && next < this.refTargets.length) {
      const target = this.refTargets[next]
      next++
      this.variantsUnder(target, 0, true)
    }
    this.refsScanned = next
  }

  /** Adds the schema the `$ref` of `v` names to `refTargets`; `typeOf` refuses one that names none. */
  followRef(v: i32): void {
    const doc = this.doc
    const ref = doc.get(v, "$ref")
    if (ref < 0 || doc.kind(ref) !== JSON_VALUE_STRING) {
      return
    }
    const { failure, refPointer } = this
    const target = this.resolveRef(doc.string(ref), "")
    this.failure = failure
    this.refPointer = refPointer
    if (target >= 0 && this.refTargets.indexOf(target) < 0) {
      this.refTargets.push(target)
    }
  }

  /** Whether an `--omit` names the property schema `v`: no field needs what its `$ref`s name. */
  isOmitted(v: i32): boolean {
    const { doc, rootHandle } = this
    return this.omitAt.some((at) => jsonPointerResolve(doc, rootHandle, at.substring(1)) === v)
  }

  /** `findVariants` for the unions written under `v`, which is `depth` schemas in; `follow` is off inside an omitted property. */
  variantsUnder(v: i32, depth: i32, follow: boolean): void {
    const doc = this.doc
    if (depth > 64 || doc.kind(v) !== JSON_VALUE_OBJECT) {
      return
    }
    if (follow) {
      this.followRef(v)
    }
    const ones = ["oneOf", "anyOf"]
    for (const one of ones) {
      const list = doc.get(v, one)
      if (list >= 0 && doc.kind(list) === JSON_VALUE_ARRAY && !this.isNullable(list)) {
        const tags = this.tagsOf(v, one, "", false)
        for (let b = 0; tags.problem.length === 0 && b < tags.targets.length; b++) {
          if (this.variantHandles.indexOf(tags.targets[b]) < 0) {
            this.variantHandles.push(tags.targets[b])
            this.variantKeys.push(tags.key)
          }
        }
      }
    }
    const maps = ["properties", "$defs", "definitions"]
    for (const mapsItem of maps) {
      const map = doc.get(v, mapsItem)
      for (let i = 0; map >= 0 && doc.kind(map) === JSON_VALUE_OBJECT && i < doc.length(map); i++) {
        const entry = doc.at(map, i)
        const read = mapsItem !== "properties" || !this.isOmitted(entry)
        this.variantsUnder(entry, depth + 1, follow && read)
      }
    }
    const lists = ["oneOf", "anyOf", "allOf"]
    for (const listsItem of lists) {
      const list = doc.get(v, listsItem)
      for (let i = 0; list >= 0 && doc.kind(list) === JSON_VALUE_ARRAY && i < doc.length(list); i++) {
        this.variantsUnder(doc.at(list, i), depth + 1, follow)
      }
    }
    this.variantsUnder(doc.get(v, "items"), depth + 1, follow)
    this.variantsUnder(doc.get(v, "additionalProperties"), depth + 1, follow)
  }

  /** Whether the list `list` is one `null` schema and one other: a nullable, not a union. */
  isNullable(list: i32): boolean {
    const doc = this.doc
    if (doc.length(list) !== 2) {
      return false
    }
    return this.isNullSchema(doc.at(list, 0)) !== this.isNullSchema(doc.at(list, 1))
  }

  /**
   * The class a non-null field of type `t` builds in its constructor: the
   * class, or a union's first variant; -1 for any other field.
   */
  builds(t: SchemaType): i32 {
    const cls = t.cls
    if (t.nullable || cls === null) {
      return -1
    }
    if (t.kind === "class") {
      return cls.index
    }
    if (t.kind === "union" && cls.variants.length > 0) {
      return cls.variants[0].index
    }
    return -1
  }

  /**
   * Refuses what the classes cannot construct (§5.1): a default that builds
   * its own class again through a union's first variant, an optional field
   * whose class holds a required union, and a variant no union typed.
   */
  checkDefaults(): void {
    const state: i32[] = []
    for (let i = 0; i < this.classes.length; i++) {
      state.push(0)
    }
    for (let i = 0; i < this.classes.length; i++) {
      if (!this.buildsOnce(i, state)) {
        return
      }
    }
    // Shared by every walk below: one that found a field refused it and stopped,
    // so a class a walk has seen holds none.
    const unions: boolean[] = []
    const placeholders: boolean[] = []
    for (let i = 0; i < this.classes.length; i++) {
      unions.push(false)
      placeholders.push(false)
    }
    for (let i = 0; i < this.classes.length; i++) {
      const cls = this.classes[i]
      if (
        cls.fields.length > 0 &&
        cls.fields[0].name === "kind" &&
        cls.fields[0].readonly &&
        cls.tag.length === 0
      ) {
        this.refuse(
          cls.fields[0].pointer,
          `class \`${cls.name}\` is a union's branch that nish schema did not reach`
        )
        return
      }
      for (const f of cls.fields) {
        const held = f.optional && f.t.kind === "class" ? this.builds(f.t) : -1
        const union: SchemaField | null = held >= 0 ? this.unionHeld(held, unions) : null
        if (union !== null) {
          this.refuse(
            f.pointer,
            `an optional field of class \`${f.t.text}\`, which holds the union field #${union.pointer}, has no typed-JSON form: a missing key resets the class, and no variant is the one to reset to; list it in \`required\` or allow \`null\``
          )
          return
        }
        const reset: SchemaField | null = f.optional
          ? this.placeholderIn(this.builds(f.t), placeholders)
          : null
        if (reset !== null) {
          this.refuse(
            f.pointer,
            `an optional field of class \`${f.t.text}\`, whose field #${reset.pointer} has no valid initial value, has no typed-JSON form: a missing key would decode to it; list it in \`required\` or allow \`null\``
          )
          return
        }
      }
    }
  }

  /** The first field the class `i` builds, through its class and union fields, whose initial value is not valid. */
  placeholderIn(i: i32, seen: boolean[]): SchemaField | null {
    if (i < 0 || i >= seen.length || i >= this.classes.length || seen[i]) {
      return null
    }
    seen[i] = true
    const cls = this.classes[i]
    for (const f of cls.fields) {
      if (f.placeholder) {
        return f
      }
      const inner = this.placeholderIn(this.builds(f.t), seen)
      if (inner !== null) {
        return inner
      }
    }
    return null
  }

  /** Walks the constructor of class `i`; false once it refuses a default that never returns. */
  buildsOnce(i: i32, state: i32[]): boolean {
    if (i < 0 || i >= state.length || i >= this.classes.length || state[i] === 2) {
      return true
    }
    state[i] = 1
    const cls = this.classes[i]
    for (const f of cls.fields) {
      const next = this.builds(f.t)
      if (next >= 0 && next < state.length && next < this.classes.length && state[next] === 1) {
        return this.refuse(
          f.pointer,
          `the default of \`${f.t.text}\` here builds a \`${this.classes[next].name}\` that builds one again, so it never returns; allow \`null\`, or make another variant the union's first`
        )
      }
      if (!this.buildsOnce(next, state)) {
        return false
      }
    }
    state[i] = 2
    return true
  }

  /** The first required non-null union field the class `i` builds, through its class fields; else null. */
  unionHeld(i: i32, seen: boolean[]): SchemaField | null {
    if (i < 0 || i >= seen.length || i >= this.classes.length || seen[i]) {
      return null
    }
    seen[i] = true
    const cls = this.classes[i]
    for (const f of cls.fields) {
      if (f.t.kind === "union" && !f.t.nullable) {
        return f
      }
      const inner: SchemaField | null = f.t.kind === "class" ? this.unionHeld(this.builds(f.t), seen) : null
      if (inner !== null) {
        return inner
      }
    }
    return null
  }

  /** Refuses `name` when no class may take it; else true. */
  claimName(name: string, pointer: string): boolean {
    if (name.length === 0) {
      return this.refuse(
        pointer,
        `a schema a \`$ref\` names here needs a class name; --name #${pointer}=<Name> names it`
      )
    }
    if (this.classes.length >= SCHEMA_MAX_CLASSES) {
      return this.refuse(pointer, `more than ${SCHEMA_MAX_CLASSES} classes; nish schema stops there`)
    }
    const taken = listHas(TAKEN_CLASS_NAMES(), name)
    if (taken || isReservedClassName(name)) {
      return this.refuse(
        pointer,
        `class \`${name}\` is a name ${taken ? "a decoding program already has" : "the language keeps for itself"}; ${pointer.length === 0 ? "--root <Name>" : `--name #${pointer}=<Name>`} settles it`
      )
    }
    for (const cls of this.classes) {
      if (cls.name === name || cls.tagEnum === name) {
        return this.refuse(
          pointer,
          `class \`${name}\` is also #${cls.pointer}'s; --name ${`#${pointer}`}=<Name> settles it`
        )
      }
    }
    return true
  }

  /** `inner | null`, which typed JSON decodes from `null` or from `inner`'s form. */
  nullableOf(inner: SchemaType, pointer: string): SchemaType | null {
    if (inner.nullable) {
      return inner
    }
    if (inner.text === "boolean") {
      this.refuse(
        pointer,
        "a nullable `boolean` has no typed-JSON form; a string enum names its three states"
      )
      return null
    }
    const t = new SchemaType()
    t.kind = inner.kind
    t.cls = inner.cls
    t.held = inner.held
    t.nullable = true
    t.text = `${inner.text} | null`
    t.limits = inner.limits
    if (inner.text === "f64" || isIntegerType(inner.text)) {
      // typed JSON holds a nullable number only as a JsonNumber
      t.text = "JsonNumber | null"
      const limits = inner.limits
      if (limits !== null) {
        const again = this.limitsOf(limits.source, limits.pointer, limits.base, "", true)
        if (again === null) {
          return null
        }
        t.limits = again
      }
    }
    t.zero = "null"
    return t
  }

  /**
   * The type of `oneOf` or `anyOf` at `v`: a nullable when one branch is
   * `{ "type": "null" }` and there is one other, else a tagged union.
   */
  choiceType(v: i32, pointer: string, className: string, one: string, nullable: boolean): SchemaType | null {
    const doc = this.doc
    const list = doc.get(v, one)
    const at = `${pointer}/${one}`
    if (doc.kind(list) !== JSON_VALUE_ARRAY || doc.length(list) === 0) {
      this.refuse(at, `\`${one}\` is not a list of schemas`)
      return null
    }
    if (doc.get(v, "type") >= 0) {
      this.refuse(
        `${pointer}/type`,
        `\`type\` beside \`${one}\` has no typed-JSON form; write it in each branch's own schema`
      )
      return null
    }
    let nulls = -1
    for (let i = 0; i < doc.length(list); i++) {
      if (this.isNullSchema(doc.at(list, i))) {
        nulls = i
      }
    }
    if (nulls < 0 || doc.length(list) !== 2) {
      return this.unionType(v, pointer, className, one, nullable || nulls >= 0)
    }
    if (doc.get(v, "discriminator") >= 0) {
      this.refuse(`${pointer}/discriminator`, "`discriminator` on a nullable names no variants")
      return null
    }
    const other = nulls === 0 ? 1 : 0
    this.frames.push(-1)
    const inner = this.typeOf(doc.at(list, other), `${at}/${other}`, className, false)
    this.frames.pop()
    if (inner === null) {
      return null
    }
    const target = this.tagTarget(doc.at(list, other), `${at}/${other}/$ref`, 0)
    if (target < 0 || !this.checkChoiceAlone(v, pointer, one, inner.kind, [target], "")) {
      return null
    }
    return this.nullableOf(inner, `${at}/${other}`)
  }

  /** Whether `v` is the schema `{ "type": "null" }`. */
  isNullSchema(v: i32): boolean {
    const doc = this.doc
    if (doc.kind(v) !== JSON_VALUE_OBJECT || doc.length(v) !== 1) {
      return false
    }
    const type = doc.get(v, "type")
    return type >= 0 && doc.kind(type) === JSON_VALUE_STRING && doc.string(type) === "null"
  }

  /** A map from `additionalProperties` at `v`: `Map<string, V>`. */
  mapType(v: i32, pointer: string, className: string, root: boolean, t: SchemaType): SchemaType | null {
    const doc = this.doc
    const at = `${pointer}/additionalProperties`
    if (root) {
      this.refuse(at, "the root is a map; typed JSON decodes a class, so wrap the map in a property")
      return null
    }
    const keys = ["properties", "required"]
    for (const key of keys) {
      if (doc.get(v, key) >= 0) {
        this.refuse(
          `${pointer}/${key}`,
          `\`${key}\` beside an \`additionalProperties\` schema: a class with a map of the rest has no typed-JSON form`
        )
        return null
      }
    }
    this.frames.push(-1)
    const value = this.typeOf(doc.get(v, "additionalProperties"), at, `${className}Value`, false)
    this.frames.pop()
    if (value === null || !this.unlimited(value, "a map's value")) {
      return null
    }
    t.limits = this.limitsOf(v, pointer, "map", "", false)
    if (t.limits === null) {
      return null
    }
    t.kind = "map"
    t.held = value.cls ?? value.held
    t.text = `Map<string, ${value.text}>`
    t.ctorValue = `new ${t.text}()`
    t.zero = "an empty map"
    return t
  }

  /**
   * Refuses the first keyword beside the `$ref` at `v` that is not an
   * annotation. For a branch of an `allOf`, `named` is the object schema its
   * `$ref` leads to, and a keyword that adds nothing to it is let by; else -1.
   */
  checkRefAlone(v: i32, pointer: string, named: i32): boolean {
    const doc = this.doc
    const notes = ITEM_NOTES()
    const roots: string[] = v === this.rootHandle ? ROOT_REF_KEYS() : []
    const keys = doc.length(v)
    let stray = -1
    for (let i = 0; i < keys && stray < 0; i++) {
      const key = doc.keyAt(v, i)
      if (
        key !== "$ref" &&
        !listHas(roots, key) &&
        !listHas(notes, key) &&
        !key.startsWith("x-") &&
        !listHas(this.options.allowUnknown, key) &&
        (named < 0 || (key !== "discriminator" && !this.saysNothing(v, key, [named])))
      ) {
        stray = i
      }
    }
    if (stray >= 0) {
      const key = doc.keyAt(v, stray)
      return this.refuse(
        `${pointer}/${jsonPointerEscape(key)}`,
        `\`${key}\` beside \`$ref\` would change the schema it names; only annotations are read there`
      )
    }
    return true
  }

  /**
   * The type of the `$ref` holder at `v`: the type of the schema it names,
   * each class reused, its annotations kept for the field.
   */
  refType(v: i32, pointer: string): SchemaType | null {
    const doc = this.doc
    const ref = doc.get(v, "$ref")
    const at = `${pointer}/$ref`
    if (doc.kind(ref) !== JSON_VALUE_STRING) {
      this.refuse(at, "`$ref` is not a string")
      return null
    }
    if (!this.checkRefAlone(v, pointer, -1)) {
      return null
    }
    // A cycle names no schema only when no class was entered since `v`'s
    // `$ref` was followed: a class between them is a recursive type.
    let cycle = false
    for (let i = this.refStack.length - 1; i >= 0 && i < this.refStack.length; i--) {
      const seen = this.refStack[i]
      if (seen === v) {
        cycle = true
      }
      if (seen === v || seen < 0) {
        break
      }
    }
    if (cycle) {
      this.refuse(at, "this `$ref` is part of a cycle of `$ref`s that names no schema")
      return null
    }
    const target = this.resolveRef(doc.string(ref), at)
    if (target < 0) {
      return null
    }
    if (this.options.defsOnly && this.refPointer.length === 0) {
      this.refuse(at, "this `$ref` names the root, and --defs-only writes no class for it")
      return null
    }
    this.refStack.push(v)
    this.refSite = pointer
    const t = this.typeAt(target, this.refPointer)
    this.refStack.pop()
    return t
  }

  /** The type of the schema `target`, at `targetPointer`, which a `$ref` names. */
  typeAt(target: i32, targetPointer: string): SchemaType | null {
    return this.typeOf(target, targetPointer, this.walkName(targetPointer), targetPointer.length === 0)
  }

  /**
   * The class name of the schema at `pointer`: its `--name`, its key under
   * `$defs`, `definitions` or `components.schemas`, the root's name, or "".
   */
  walkName(pointer: string): string {
    const given = this.nameFor(pointer)
    if (given.length > 0) {
      return given
    }
    if (pointer.length === 0) {
      return this.rootName
    }
    const parts = jsonPointerParse(pointer)
    if (parts === null) {
      return ""
    }
    if (parts.length === 2 && (parts[0] === "$defs" || parts[0] === "definitions")) {
      return pascalOf(parts[1])
    }
    if (parts.length === 3 && parts[0] === "components" && parts[1] === "schemas") {
      return pascalOf(parts[2])
    }
    return ""
  }

  /** The pointer the last `resolveRef` read, without its `#`. */
  refPointer: string = ""
  /** The pointer of the schema the last `defaultOf` stopped at. */
  defaultAt: string = ""
  /** Why the last value tried is not valid, as `limitText` says it, or "". */
  unmet: string = ""
  /** The document's root, which a `$ref` pointer starts from. */
  rootHandle: i32 = -1

  /**
   * The schema the `$ref` text `text` names, refused at `at` (-1) when it
   * is outside this document, an anchor, or names no schema.
   */
  resolveRef(text: string, at: string): i32 {
    const quoted = `\`${text}\``
    if (!text.startsWith("#")) {
      this.refuse(
        at,
        `${quoted} is outside this document; nish schema follows only a \`$ref\` within the one document`
      )
      return -1
    }
    const fragment = text.substring(1)
    if (fragment.length > 0 && !fragment.startsWith("/")) {
      this.refuse(
        at,
        `${quoted} names an anchor, which is not read; a JSON pointer such as \`#/$defs/Name\` names the schema`
      )
      return -1
    }
    const pointer = percentDecode(fragment)
    if (pointer === null) {
      this.refuse(at, `${quoted} has a \`%\` escape that is not one ASCII byte`)
      return -1
    }
    const parts = jsonPointerParse(pointer)
    if (parts === null) {
      this.refuse(at, `${quoted} is not a JSON pointer`)
      return -1
    }
    const values = ["const", "enum", "default", "examples", "example"]
    const holders = ["properties", "$defs", "definitions", "schemas"]
    for (let i = 0; i < parts.length; i++) {
      if (listHas(values, parts[i]) && (i === 0 || !listHas(holders, parts[i - 1]))) {
        this.refuse(at, `${quoted} points into \`${parts[i]}\`, which holds a value, not a schema`)
        return -1
      }
    }
    const target = jsonPointerResolve(this.doc, this.rootHandle, pointer)
    if (target < 0) {
      this.refuse(at, `${quoted} names nothing in this document`)
      return -1
    }
    this.refPointer = pointer
    return target
  }

  jsonNumberType(t: SchemaType): SchemaType {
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
      this.refuse(pointer, "an array without `items` has no element type")
      return null
    }
    if (doc.kind(items) !== JSON_VALUE_OBJECT) {
      this.refuse(at, "`items` that is not a schema object has no element type")
      return null
    }
    if (!this.isObjectSchema(items)) {
      const notes = ITEM_NOTES()
      for (let i = 0; i < doc.length(items); i++) {
        if (!this.itemKey(items, i, at, notes)) {
          return null
        }
      }
    }
    this.frames.push(-1)
    const element = this.typeOf(items, at, className, false)
    this.frames.pop()
    if (element === null) {
      return null
    }
    if (element.kind === "array" || element.kind === "map" || element.nullable) {
      let what = "arrays"
      if (element.nullable) {
        what = "nullables"
      } else if (element.kind === "map") {
        what = "maps"
      }
      this.refuse(at, `an array of ${what} has no typed-JSON form; an array of classes that hold one does`)
      return null
    }
    if (!this.unlimited(element, "an array's element")) {
      return null
    }
    t.limits = this.limitsOf(v, pointer, "array", element.text, false)
    if (t.limits === null) {
      return null
    }
    t.kind = "array"
    t.held = element.cls
    t.text = `${element.text}[]`
    t.ctorValue = "[]"
    t.zero = "[]"
    return t
  }

  /**
   * Refuses the `i`th key of the non-object `items` at `v` when it is an
   * annotation, which such an `items` has no class or field to carry.
   * `x-nish` is not one: a hint nothing reads is refused by its own pointer.
   */
  itemKey(v: i32, i: i32, at: string, notes: string[]): boolean {
    const key = this.doc.keyAt(v, i)
    if (listHas(notes, key) || this.keptAsTag(key)) {
      return this.refuse(
        `${at}/${jsonPointerEscape(key)}`,
        "an annotation on a non-object `items` has nowhere to go; move it to the array"
      )
    }
    return true
  }

  /**
   * The class for the object schema `v` at `pointer`, its properties read
   * from each of `sources` (the schema itself, or each branch of an
   * `allOf`). The class is remembered before its fields are typed, so a
   * `$ref` back to it from a field reuses it.
   */
  classType(
    v: i32,
    pointer: string,
    defaultName: string,
    sources: i32[],
    pointers: string[],
    t: SchemaType,
    notesFrom: i32
  ): SchemaType | null {
    const doc = this.doc
    const given = this.nameOf(v, pointer)
    const cls = new SchemaClass()
    cls.name = given.length > 0 ? given : defaultName
    cls.pointer = pointer
    if (!this.claimName(cls.name, pointer) || !this.readCoerce(cls, v)) {
      return null
    }
    const notes = this.annotations(notesFrom)
    cls.comments = notes.comments
    cls.doc = this.jsdoc(notes, [])
    cls.index = this.classes.length
    this.classes.push(cls)
    t.kind = "class"
    t.cls = cls
    t.text = cls.name
    t.ctorValue = `new ${cls.name}()`
    t.zero = t.ctorValue
    this.remember(v, t)
    const required: string[] = []
    // A `$ref` met inside the class's keys or fields is a recursive type,
    // not a cycle of `$ref`s: `refType` stops its search at this marker.
    this.refStack.push(-1)
    for (let s = 0; s < sources.length && s < pointers.length; s++) {
      if (!this.readClassKeys(cls, sources[s], pointers[s], required)) {
        this.refStack.pop()
        return null
      }
    }
    // A union's variant decodes its tag into `kind`, which `unionType` types.
    const variant = this.variantHandles.indexOf(v)
    const tagKey = variant >= 0 && variant < this.variantKeys.length ? this.variantKeys[variant] : ""
    if (variant >= 0) {
      const tag = new SchemaField()
      tag.name = "kind"
      tag.key = tagKey
      tag.pointer = pointer
      tag.readonly = true
      let last = -1
      for (let s = 0; s < sources.length; s++) {
        const props = doc.get(sources[s], "properties")
        if (props >= 0 && doc.get(props, tagKey) >= 0) {
          last = s
        }
      }
      if (last >= 0 && last < pointers.length) {
        tag.pointer = `${pointers[last]}/properties/${jsonPointerEscape(tagKey)}`
      }
      cls.fields.push(tag)
    }
    this.frames.push(v)
    for (let s = 0; s < sources.length && s < pointers.length; s++) {
      const props = doc.get(sources[s], "properties")
      const n = props >= 0 ? doc.length(props) : 0
      // Handles name values, so the tag's member is the one `get` finds.
      const own = variant >= 0 && props >= 0 ? doc.get(props, tagKey) : -1
      const at = pointers[s]
      for (let i = 0; i < n; i++) {
        if (own >= 0 && doc.at(props, i) === own) {
          if (!this.checkTag(own, `${at}/properties`, tagKey)) {
            this.frames.pop()
            this.refStack.pop()
            return null
          }
          continue
        }
        if (!this.property(cls, props, i, at, required)) {
          this.frames.pop()
          this.refStack.pop()
          return null
        }
      }
    }
    this.frames.pop()
    this.refStack.pop()
    return t
  }

  /** Sets `cls.coerce` from `--coerce` and the `coerce` hint of its schema `v`, which may not disagree. */
  readCoerce(cls: SchemaClass, v: i32): boolean {
    const hint = this.hintAt(v, "coerce")
    const marked = hint >= 0 && this.doc.kind(hint) === JSON_VALUE_BOOLEAN && this.doc.boolean(hint)
    if (this.options.coerce && hint >= 0 && !marked) {
      return this.refuse(
        `${cls.pointer}/x-nish/coerce`,
        `--coerce marks every class, and this leaves class \`${cls.name}\` strict; drop one of them`
      )
    }
    cls.coerce = marked || this.options.coerce
    return true
  }

  /**
   * Checks `additionalProperties`, `properties` and `required` of the class
   * source `v`, an `allOf` branch's `$ref` target among them, and adds its
   * required keys to `required`.
   */
  readClassKeys(cls: SchemaClass, v: i32, pointer: string, required: string[]): boolean {
    const doc = this.doc
    for (const key of VALIDATION_KEYWORDS()) {
      if (doc.get(v, key) >= 0) {
        return this.refuse(
          `${pointer}/${key}`,
          `\`${key}\` on an \`object\` schema with named properties has no typed-JSON form`
        )
      }
    }
    const extra = doc.get(v, "additionalProperties")
    if (extra >= 0) {
      if (doc.kind(extra) === JSON_VALUE_OBJECT) {
        return this.refuse(
          `${pointer}/additionalProperties`,
          "an `additionalProperties` schema in a merged class: a class with a map of the rest has no typed-JSON form"
        )
      }
      if (doc.kind(extra) !== JSON_VALUE_BOOLEAN) {
        return this.refuse(
          `${pointer}/additionalProperties`,
          "`additionalProperties` is not a boolean or a schema"
        )
      }
      cls.unknownError = cls.unknownError || !doc.boolean(extra)
    }
    const props = doc.get(v, "properties")
    if (props >= 0 && doc.kind(props) !== JSON_VALUE_OBJECT) {
      return this.refuse(`${pointer}/properties`, "`properties` is not an object")
    }
    const list = doc.get(v, "required")
    if (list < 0) {
      return true
    }
    if (doc.kind(list) !== JSON_VALUE_ARRAY) {
      return this.refuse(`${pointer}/required`, "`required` is not an array")
    }
    for (let i = 0; i < doc.length(list); i++) {
      const r = doc.at(list, i)
      if (doc.kind(r) !== JSON_VALUE_STRING) {
        return this.refuse(`${pointer}/required/${i}`, "a `required` entry is not a string")
      }
      if (props < 0 || doc.get(props, doc.string(r)) < 0) {
        return this.refuse(
          `${pointer}/required/${i}`,
          `${doc.stringify(r)} is required but not declared in \`properties\``
        )
      }
      required.push(doc.string(r))
    }
    return true
  }

  /** Adds the field for the `i`th property of `props`, in the schema at `pointer`. */
  property(cls: SchemaClass, props: i32, i: i32, pointer: string, required: string[]): boolean {
    const key = this.doc.keyAt(props, i)
    const at = `${pointer}/properties/${jsonPointerEscape(key)}`
    const omitted = this.omitAt.indexOf(`#${at}`)
    if (omitted >= 0) {
      if (omitted < this.omitUsed.length) {
        this.omitUsed[omitted] = true
      }
      if (cls.unknownError) {
        return this.refuse(
          at,
          `--omit #${at}: the class refuses unknown keys (\`additionalProperties: false\`), so it cannot leave a property out`
        )
      }
      return true
    }
    return this.field(cls, this.doc.at(props, i), key, at, listHas(required, key))
  }

  /** Adds the field for property `key`, schema `v`, to `cls`. */
  field(cls: SchemaClass, v: i32, key: string, pointer: string, required: boolean): boolean {
    const doc = this.doc
    const f = new SchemaField()
    f.key = key
    f.pointer = pointer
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
    // A hint on the schema of a class written in place names the class alone, which classType
    // read. `--name` names the field too, unless the schema is a plain object one.
    const written = t.cls
    const ownClass = t.kind === "class" && written !== null && written.pointer === pointer
    const flagged = ownClass && !this.isObjectSchema(v) ? this.nameFor(pointer) : ""
    const given = ownClass ? flagged : this.nameOf(v, pointer)
    let name = given.length > 0 ? given : identifierOf(key, this.options.camel)
    if (listHas(RESERVED(), name)) {
      if (given.length > 0) {
        return this.refuse(
          pointer,
          `${this.nameFor(pointer).length > 0 ? "--name" : "`x-nish`"} gives the field \`${name}\`, a reserved word`
        )
      }
      name = `${name}_`
    }
    f.name = name
    if (this.options.presence && !required && this.defaultOf(v, pointer) < 0) {
      f.presence = `has${pascalOf(name)}`
    }
    const clash = fieldNamed(cls.fields, name)
    if (clash !== null) {
      return this.refuse(
        pointer,
        `field \`${name}\` is also ${usedBy(clash, name)}; --name #${pointer}=<name> settles it`
      )
    }
    if (f.presence.length > 0) {
      const taken = fieldNamed(cls.fields, f.presence)
      if (taken !== null) {
        return this.refuse(
          pointer,
          `its --presence field \`${f.presence}\` is also ${usedBy(taken, f.presence)}; --name #${pointer}=<name> settles it`
        )
      }
    }
    if (cls.coerce && !this.coerceForm(cls, t, pointer)) {
      return false
    }
    f.type = t.text
    f.ctorValue = t.ctorValue
    f.optional = !required
    const union = t.cls
    if (t.kind === "union" && !t.nullable && union !== null) {
      if (f.optional) {
        // §5.1: an absent field keeps its initializer, and no variant is the one to keep
        return this.refuse(
          pointer,
          `an optional field of union \`${t.text}\` has no typed-JSON form; list it in \`required\` or allow \`null\``
        )
      }
      union.defaultUsed = true
    }
    // The class carries an object schema's own annotations; a map has no class.
    const notes = this.isObjectSchema(v) && t.kind === "class" ? new SchemaDoc() : this.annotations(v)
    const limits = t.limits
    if (limits !== null && limits.format.length > 0) {
      notes.tags.push(`@format ${schemaDocText(limits.format)}`)
    }
    f.comments = notes.comments
    f.t = t
    let value = this.defaultValue(v, pointer, t)
    if (this.failure.length > 0) {
      return false
    }
    if (value.length === 0) {
      // a constructor only builds an empty value, so no `default` settles one it assigns
      const settable = t.ctorValue.length === 0 ? "give it a valid `default`, " : ""
      if (cls.coerce && !this.probe) {
        return this.refuse(
          pointer,
          `no initial value is valid (${this.unmet}), and coerce class \`${cls.name}\` repairs a bad value to it; ${settable}allow \`null\`, or leave the class strict`
        )
      }
      if (f.optional && !this.probe) {
        return this.refuse(
          pointer,
          `an optional field whose initial value is not valid (${this.unmet}) has no typed-JSON form: a missing key would decode to it; ${settable}list it in \`required\` or allow \`null\``
        )
      }
      value = t.zero
      f.placeholder = true
      f.comments.push(`${PLACEHOLDER_NOTE}${commentLines(this.unmet).join(" ")}`)
    }
    if (t.ctorValue.length === 0) {
      f.init = value
    }
    const extra: string[] = []
    if (f.optional && this.defaultOf(v, pointer) < 0) {
      extra.push(WRITTEN_NOTE)
    }
    f.doc = this.jsdoc(notes, extra)
    cls.fields.push(f)
    return true
  }

  /** Refuses a field type a coerce class cannot repair (NL2903): a union with no `null` to fall back to. */
  coerceForm(cls: SchemaClass, t: SchemaType, pointer: string): boolean {
    const held = t.held
    if (held !== null && held.isUnion) {
      return this.refuse(
        pointer,
        `coerce class \`${cls.name}\` cannot repair \`${t.text}\`: only a \`| null\` field of its own holds a union there; leave the class strict`
      )
    }
    if (t.kind === "union" && !t.nullable) {
      return this.refuse(
        pointer,
        `coerce class \`${cls.name}\` cannot repair union \`${t.text}\`, which has no default; allow \`null\` or leave the class strict`
      )
    }
    return true
  }

  /**
   * Refuses a coerce class that reaches a strict one and a strict class that
   * reaches a coerce one (§5.5), which the compiler refuses as NL2903, naming
   * both schemas and the fields between them.
   */
  checkCoerce(): void {
    // One walk marks both kinds: it stops at the first class of the other
    // kind, so what an earlier walk of a class's own kind saw reaches none.
    const seen: boolean[] = new Array<boolean>(this.classes.length)
    for (const cls of this.classes) {
      if (!cls.isUnion && !this.sameCoerce(cls, cls, "", seen)) {
        return
      }
    }
  }

  /** Whether every class `at` reaches is `start`'s kind; `path` is the fields from `start` to `at`. */
  sameCoerce(start: SchemaClass, at: SchemaClass, path: string, seen: boolean[]): boolean {
    if (at.isUnion) {
      for (const variant of at.variants) {
        if (!this.sameCoerce(start, variant, path, seen)) {
          return false
        }
      }
      return true
    }
    if (at.coerce !== start.coerce) {
      const ends = `class \`${at.name}\` (#${at.pointer}) through \`${path}\``
      return this.refuse(
        start.pointer,
        start.coerce
          ? `coerce class \`${start.name}\` reaches strict ${ends}; mark it \`"x-nish": { "coerce": true }\` too, or mark every class with --coerce`
          : `strict class \`${start.name}\` reaches coerce ${ends}; mark \`${start.name}\` \`"x-nish": { "coerce": true }\` too, or mark every class with --coerce`
      )
    }
    if (at.index < 0 || at.index >= seen.length || seen[at.index]) {
      return true
    }
    seen[at.index] = true
    for (const f of at.fields) {
      const next = f.t.cls ?? f.t.held
      if (
        next !== null &&
        !this.sameCoerce(start, next, path.length === 0 ? f.name : `${path}.${f.name}`, seen)
      ) {
        return false
      }
    }
    return true
  }

  /**
   * The `default` of the schema `v`, or of the schema its `$ref` names
   * when `v` has none: the field starts as the schema it uses would.
   */
  defaultOf(v: i32, pointer: string): i32 {
    return this.annotated(v, pointer, "default")
  }

  /** The annotation `key` of `v`, or of the schema its `$ref` names, whose pointer `defaultAt` is. */
  annotated(v: i32, pointer: string, key: string): i32 {
    this.defaultAt = pointer
    // resolveRef sets refPointer and refuses a bad `$ref`; the type walk
    // reads and refuses those itself, so this lookup leaves both as it found them
    const refPointer = this.refPointer
    const failure = this.failure
    const found = this.annotatedHop(v, 0, key)
    this.refPointer = refPointer
    this.failure = failure
    return found
  }

  /** `annotated`'s search from `at`, `hops` `$ref`s in: at most 8 are followed. */
  annotatedHop(at: i32, hops: i32, key: string): i32 {
    const doc = this.doc
    if (hops >= 8 || at < 0 || doc.kind(at) !== JSON_VALUE_OBJECT) {
      return -1
    }
    const found = doc.get(at, key)
    const ref = doc.get(at, "$ref")
    if (found >= 0 || ref < 0 || doc.kind(ref) !== JSON_VALUE_STRING) {
      return found
    }
    const next = this.resolveRef(doc.string(ref), "")
    this.defaultAt = this.refPointer
    return this.annotatedHop(next, hops + 1, key)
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
   * can hold it, else, with a warning, the derived one. "" when no value
   * derived meets the schema, with the reason in `unmet`.
   */
  defaultValue(v: i32, pointer: string, t: SchemaType): string {
    const doc = this.doc
    const dflt = this.defaultOf(v, pointer)
    const dfltAt = this.defaultAt
    let why = ""
    if (dflt >= 0) {
      this.defaultsRead.push(dflt)
      if (
        doc.kind(dflt) === JSON_VALUE_NUMBER &&
        isIntegerType(t.text) &&
        !isPlainInteger(doc.numberText(dflt))
      ) {
        this.refuse(
          `${dfltAt}/default`,
          `an integer default is spelled in digits, not ${doc.numberText(dflt)}`
        )
        return t.zero
      }
      const held = this.heldLiteral(dflt, t)
      if (held.length > 0) {
        return held
      }
      why = this.unmet.length > 0 ? ` (${this.unmet})` : ""
    }
    const derived = this.derivedValue(v, pointer, t)
    if (dflt >= 0) {
      const start = derived.length > 0 ? derived : t.zero
      this.warn(
        `#${dfltAt}/default: a \`${t.text}\` field cannot hold ${this.jsonText(dflt)}${why}; it starts at ${start}`
      )
    }
    return derived
  }

  /** The first of the `const` or `enum` values, the examples and the type's zero that the field can hold. */
  derivedValue(v: i32, pointer: string, t: SchemaType): string {
    const doc = this.doc
    const limits = t.limits
    if (limits !== null && limits.values.length > 0) {
      const list = doc.get(limits.source, "enum")
      if (
        t.nullable &&
        list >= 0 &&
        doc.kind(list) === JSON_VALUE_ARRAY &&
        doc.length(list) > 0 &&
        doc.kind(doc.at(list, 0)) === JSON_VALUE_NULL
      ) {
        return "null"
      }
      for (const value of limits.values) {
        if (brokenLimit(limits, value) === null) {
          return limits.base === "string" ? jsonQuote(value) : value
        }
      }
    }
    const examples = this.annotated(v, pointer, "examples")
    if (examples >= 0 && doc.kind(examples) === JSON_VALUE_ARRAY) {
      for (let i = 0; i < doc.length(examples); i++) {
        const held = this.heldLiteral(doc.at(examples, i), t)
        if (held.length > 0) {
          return held
        }
      }
    }
    const example = this.annotated(v, pointer, "example")
    if (example >= 0) {
      const held = this.heldLiteral(example, t)
      if (held.length > 0) {
        return held
      }
    }
    if (t.nullable || limits === null) {
      return t.zero
    }
    const zero = nudgedZero(limits)
    const number = isNumberBase(limits.base)
    if (zero === null) {
      const broken = brokenLimit(limits, number ? "0" : "")
      this.unmet = broken === null ? "no value tried meets every keyword" : limitText(limits, broken)
      return ""
    }
    if (limits.base === "string") {
      return jsonQuote(zero)
    }
    return number && t.ctorValue.length === 0 ? zero : t.zero
  }

  /** `v` as a literal the field type `t` holds and its checks allow, or "", with a broken check in `unmet`. */
  heldLiteral(v: i32, t: SchemaType): string {
    const doc = this.doc
    const literal = this.literalOf(v, t)
    const limits = t.limits
    this.unmet = ""
    if (literal.length === 0 || literal === "null" || limits === null) {
      return literal
    }
    const raw = doc.kind(v) === JSON_VALUE_STRING ? doc.string(v) : doc.numberText(v)
    const broken = brokenLimit(limits, raw)
    if (broken === null) {
      return literal
    }
    this.unmet = limitText(limits, broken)
    return ""
  }

  /**
   * Whether the object default `v` is what a new value of the class or map
   * type `t` holds: `{}`, or for a class each member its field starts at.
   */
  holdsObject(v: i32, t: SchemaType): boolean {
    const doc = this.doc
    if (doc.length(v) === 0) {
      return true
    }
    const cls = t.cls
    if (t.kind !== "class" || cls === null) {
      return false
    }
    const members = doc.length(v)
    for (let i = 0; i < members; i++) {
      if (!this.holdsMember(v, i, cls)) {
        return false
      }
    }
    return true
  }

  /** Whether member `i` of the object default `v` is what its field of `cls` starts at. */
  holdsMember(v: i32, i: i32, cls: SchemaClass): boolean {
    const doc = this.doc
    const key = doc.keyAt(v, i)
    for (const f of cls.fields) {
      if (f.key === key) {
        const literal = this.literalOf(doc.at(v, i), f.t)
        return literal.length > 0 && (f.ctorValue.length > 0 ? literal === f.ctorValue : literal === f.init)
      }
    }
    return false
  }

  /** `v` as a literal of the field type `t`, or "" when the field cannot hold it. */
  literalOf(v: i32, t: SchemaType): string {
    const doc = this.doc
    const kind = doc.kind(v)
    const type = t.text
    if (t.nullable) {
      if (kind === JSON_VALUE_NULL) {
        return "null"
      }
      const inner = new SchemaType()
      inner.text = type.substring(0, type.length - " | null".length)
      return inner.text === "JsonNumber" || t.kind !== "scalar" ? "" : this.literalOf(v, inner)
    }
    if (t.kind === "class" || t.kind === "map") {
      return kind === JSON_VALUE_OBJECT && this.holdsObject(v, t) ? t.ctorValue : ""
    }
    if (t.kind === "union") {
      return ""
    }
    if (type.endsWith("[]")) {
      return kind === JSON_VALUE_ARRAY && doc.length(v) === 0 ? "[]" : ""
    }
    if (type === "string") {
      return kind === JSON_VALUE_STRING ? this.jsonText(v) : ""
    }
    if (type === "boolean") {
      return kind === JSON_VALUE_BOOLEAN ? this.jsonText(v) : ""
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
    if (!isPlainInteger(text) || !integerHolds(type, text)) {
      return ""
    }
    return doc.isI64(v) ? `${doc.i64(v)}` : `${doc.u64(v)}`
  }

  /** The JSDoc lines (without `/**`) for `notes`, with `extra` after the body. */
  jsdoc(notes: SchemaDoc, extra: string[]): string[] {
    const out: string[] = []
    for (const headItem of notes.head) {
      out.push(headItem)
    }
    const body: string[] = []
    for (const bodyItem of notes.body) {
      body.push(bodyItem)
    }
    for (const extraItem of extra) {
      body.push(extraItem)
    }
    if (body.length > 0) {
      if (out.length > 0) {
        out.push("")
      }
      for (const item of body) {
        out.push(item)
      }
    }
    if (notes.tags.length > 0) {
      if (out.length > 0) {
        out.push("")
      }
      for (const el of notes.tags) {
        out.push(el)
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
  gen.rootHandle = root
  const openapi = doc.kind(root) === JSON_VALUE_OBJECT && doc.get(root, "openapi") >= 0
  if (openapi) {
    const components = doc.get(root, "components")
    const schemas =
      components >= 0 && doc.kind(components) === JSON_VALUE_OBJECT ? doc.get(components, "schemas") : -1
    findEntryVariants(gen, schemas)
    gen.openapi = true
    generateComponents(gen, root)
  } else if (gen.options.defsOnly) {
    generateDefs(gen, root)
  } else {
    gen.findVariants(root)
    generateRoot(gen, root, fileStem)
  }
  if (gen.failure.length > 0) {
    return
  }
  gen.checkHintsRead()
  if (gen.failure.length === 0) {
    gen.checkCoerce()
  }
  if (gen.failure.length === 0) {
    gen.checkDefaults()
  }
  gen.warnUncarried()
  if (gen.failure.length > 0) {
    return
  }
  for (let i = 0; i < gen.nameUsed.length && i < gen.options.namePointers.length; i++) {
    if (!gen.nameUsed[i]) {
      gen.refuse("", `--name ${gen.options.namePointers[i]} names no object schema or property`)
      return
    }
  }
  for (let i = 0; i < gen.omitUsed.length && i < gen.options.omit.length; i++) {
    if (!gen.omitUsed[i]) {
      gen.refuse("", `--omit ${gen.options.omit[i]} names no property`)
      return
    }
  }
}

/** Checks the root's `$schema` and keeps its `$id` for the module's header. */
const readHeader = (gen: SchemaGen, root: i32): boolean => {
  const doc = gen.doc
  const version = doc.get(root, "$schema")
  if (
    version >= 0 &&
    (doc.kind(version) !== JSON_VALUE_STRING || !listHas(SCHEMA_2020(), doc.string(version)))
  ) {
    gen.refuse("/$schema", `${doc.stringify(version)} is not draft 2020-12 or draft-07`)
    return false
  }
  const id = doc.get(root, "$id")
  if (id >= 0) {
    if (doc.kind(id) !== JSON_VALUE_STRING) {
      gen.refuse("/$id", "`$id` is not a string")
      return false
    }
    gen.schemaId = commentLines(doc.string(id)).join(" ")
  }
  return true
}

/** The classes of the schema document `root`: its root, then each `$defs` entry. */
const generateRoot = (gen: SchemaGen, root: i32, fileStem: string): void => {
  const doc = gen.doc
  if (
    doc.kind(root) !== JSON_VALUE_OBJECT ||
    (!gen.isObjectSchema(root) && doc.get(root, "$ref") < 0 && doc.get(root, "allOf") < 0)
  ) {
    gen.refuse("", 'the root is not an object schema (`"type": "object"`)')
    return
  }
  if (!readHeader(gen, root)) {
    return
  }
  let name = gen.options.root
  const title = doc.get(root, "title")
  if (name.length === 0 && title >= 0 && doc.kind(title) === JSON_VALUE_STRING) {
    name = pascalOf(doc.string(title))
  }
  if (name.length === 0) {
    name = pascalOf(fileStem)
  }
  gen.rootName = name
  const t = gen.typeOf(root, "", name, true)
  if (t === null) {
    return
  }
  if (t.kind !== "class" || t.nullable) {
    gen.refuse("", "the root names a schema that is not a class; typed JSON decodes a class")
    return
  }
  const holders = ["$defs", "definitions"]
  for (const holder of holders) {
    generateEntries(gen, doc.get(root, holder), `/${holder}`, holder)
  }
}

/** Whether the key of member `i` of the object `v` is one of `keys`. */
const memberNamed = (doc: JsonDocument, v: i32, i: i32, keys: string[]): boolean =>
  listHas(keys, doc.keyAt(v, i))

/** The classes of the schema document `root`'s `$defs` and `definitions` (`--defs-only`). */
const generateDefs = (gen: SchemaGen, root: i32): void => {
  const doc = gen.doc
  if (doc.kind(root) !== JSON_VALUE_OBJECT) {
    gen.refuse("", "the root is not an object, so it has no `$defs` for --defs-only to read")
    return
  }
  if (!readHeader(gen, root)) {
    return
  }
  if (doc.get(root, "x-nish") >= 0) {
    gen.refuse("/x-nish", "--defs-only writes no class for the root; `x-nish` goes on an entry of `$defs`")
    return
  }
  const refKeys = ROOT_REF_KEYS()
  const annotations = TEXT_ANNOTATIONS()
  for (let i = 0; i < doc.length(root); i++) {
    if (!memberNamed(doc, root, i, refKeys) && !memberNamed(doc, root, i, annotations)) {
      gen.warn(
        `${memberPointer(doc, root, i, "#")}: --defs-only writes no class for the root, so this is read only where a \`$ref\` points into it`
      )
    }
  }
  const holders = ["$defs", "definitions"]
  for (const holder of holders) {
    findEntryVariants(gen, doc.get(root, holder))
  }
  for (const holder of holders) {
    generateEntries(gen, doc.get(root, holder), `/${holder}`, holder)
  }
  if (gen.failure.length === 0 && gen.classes.length === 0) {
    gen.refuse("", "no entry of `$defs` is an object schema, so --defs-only has no class to write")
  }
}

/** The classes of an OpenAPI document's `components.schemas`. */
const generateComponents = (gen: SchemaGen, root: i32): void => {
  const doc = gen.doc
  if (gen.options.root.length > 0) {
    gen.refuse(
      "",
      "--root names the root schema, and an OpenAPI document has none; each `components.schemas` key names its class"
    )
    return
  }
  if (gen.options.defsOnly) {
    gen.refuse("", "--defs-only leaves out the root's class, and an OpenAPI document has none; drop the flag")
    return
  }
  if (doc.get(root, "x-nish") >= 0) {
    gen.refuse(
      "/x-nish",
      "an OpenAPI document is no schema; `x-nish` goes on an entry of `components.schemas`"
    )
    return
  }
  const components = doc.get(root, "components")
  const schemas =
    components >= 0 && doc.kind(components) === JSON_VALUE_OBJECT ? doc.get(components, "schemas") : -1
  if (schemas < 0 || doc.kind(schemas) !== JSON_VALUE_OBJECT || doc.length(schemas) === 0) {
    gen.refuse(
      "/components/schemas",
      "an OpenAPI document with no `components.schemas` has no class to write"
    )
    return
  }
  generateEntries(gen, schemas, "/components/schemas", "schemas")
  if (gen.failure.length === 0 && gen.classes.length === 0) {
    gen.refuse(
      "/components/schemas",
      "no entry of `components.schemas` is an object schema, so there is no class to write"
    )
  }
}

/** Finds the union variants in each schema of the `$defs`-like object `holder`, before any class is typed. */
const findEntryVariants = (gen: SchemaGen, holder: i32): void => {
  const doc = gen.doc
  if (holder < 0 || doc.kind(holder) !== JSON_VALUE_OBJECT) {
    return
  }
  for (let i = 0; i < doc.length(holder); i++) {
    gen.findVariants(doc.at(holder, i))
  }
}

/** Types each schema of the `$defs`-like object `holder`, at `pointer`. */
const generateEntries = (gen: SchemaGen, holder: i32, pointer: string, key: string): void => {
  const doc = gen.doc
  if (holder < 0) {
    return
  }
  if (doc.kind(holder) !== JSON_VALUE_OBJECT) {
    gen.refuse(pointer, `\`${key}\` is not an object of schemas`)
    return
  }
  const count = doc.length(holder)
  for (let i = 0; i < count && gen.failure.length === 0; i++) {
    gen.typeAt(doc.at(holder, i), memberPointer(doc, holder, i, pointer))
  }
}

/** The JSON Pointer of member `i` of the object `holder`, which is at `pointer`. */
const memberPointer = (doc: JsonDocument, holder: i32, i: i32, pointer: string): string =>
  `${pointer}/${jsonPointerEscape(doc.keyAt(holder, i))}`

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
  for (const line of lines) {
    out.add(line.length === 0 ? `${indent} *\n` : `${indent} * ${line}\n`)
  }
  out.add(`${indent} */\n`)
}

const addComments = (out: StringBuilder, lines: string[], indent: string): void => {
  for (const line of lines) {
    out.add(line.length === 0 ? `${indent}//\n` : `${indent}// ${line}\n`)
  }
}

/** The class's `static readonly json` options: `rename`, `optional`, `presence`, `tag`, `unknown`, `constraints`, `coerce`. */
const addOptions = (out: StringBuilder, cls: SchemaClass): void => {
  out.add("  static readonly json = {\n")
  let renames = 0
  for (const f of cls.fields) {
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
  for (const f of cls.fields) {
    if (f.optional) {
      out.add(optional === 0 ? "    optional: [" : ", ")
      out.add(`"${f.name}"`)
      optional++
    }
  }
  if (optional > 0) {
    out.add("],\n")
  }
  let recorded = 0
  for (const f of cls.fields) {
    if (f.presence.length > 0) {
      out.add(recorded === 0 ? "    presence: { " : ", ")
      out.add(`${f.name}: "${f.presence}"`)
      recorded++
    }
  }
  if (recorded > 0) {
    out.add(" },\n")
  }
  if (cls.tag.length > 0) {
    out.add("    tag: ")
    addJsonQuoted(out, cls.tag)
    out.add(",\n")
  }
  // A coerce class repairs an unknown key by skipping it, so it takes no `unknown`.
  if (!cls.coerce) {
    out.add(cls.unknownError ? '    unknown: "error",\n' : '    unknown: "ignore",\n')
  }
  let open = false
  for (const f of cls.fields) {
    const limits = f.t.limits
    if (limits !== null && limits.limits.length > 0) {
      if (!open) {
        out.add("    constraints: {\n")
        open = true
      }
      out.add(`      ${f.name}: `)
      addLimits(out, limits)
      out.add(",\n")
    }
  }
  if (open) {
    out.add("    },\n")
  }
  if (cls.coerce) {
    out.add("    coerce: true,\n")
  }
  out.add("  };\n")
}

/** The union `cls`: its tag enum, its type, and the default a required field of it takes. */
const addUnion = (out: StringBuilder, cls: SchemaClass): void => {
  out.add(`export type ${cls.name} = ${variantNames(cls).join(" | ")};\n`)
  out.add(`export enum ${cls.tagEnum} {\n`)
  for (const member of cls.members) {
    out.add(`  ${member},\n`)
  }
  out.add("}\n")
  if (cls.defaultUsed && cls.variants.length > 0) {
    out.add(`export const default${cls.name} = (): ${cls.name} => new ${cls.variants[0].name}();\n`)
  }
}

/** The class names of the union `cls`'s variants, in its branches' order. */
const variantNames = (cls: SchemaClass): string[] => {
  const names: string[] = []
  for (const variant of cls.variants) {
    names.push(variant.name)
  }
  return names
}

/**
 * Whether a field of `classes` holds a `JsonNumber`. A `$defs` entry that is no
 * class can be one too, and it is written nowhere unless a field refers to it.
 */
const importsJsonNumber = (classes: SchemaClass[]): boolean => {
  for (const cls of classes) {
    for (const f of cls.fields) {
      const type = f.type.startsWith("Map<string, ") ? f.type.substring(12) : f.type
      // What follows the name tells the type from a class whose name starts with it.
      if (type.startsWith("JsonNumber") && ">[ ".indexOf(type.substring(10, 11)) >= 0) {
        return true
      }
    }
  }
  return false
}

/**
 * The module for `gen`'s classes, headed with the schema's file name, `$id`,
 * hash and the flags that shaped it (§9.3). Every name in it is an ASCII
 * identifier, so what `plainText` escapes is in a comment or a string literal.
 */
export const emitSchema = (gen: SchemaGen, file: string, sha256: string, flags: string): string => {
  const out = new StringBuilder()
  out.add(`// Generated by nish schema from ${commentLines(file).join(" ")}; do not edit.\n`)
  if (gen.openapi) {
    out.add(`${OPENAPI_HEADER}\n`)
  }
  if (gen.schemaId.length > 0) {
    out.add(`// Schema id: ${gen.schemaId}\n`)
  }
  out.add(`// Schema sha256: ${sha256}\n`)
  out.add(`// Flags: ${flags.length > 0 ? commentLines(flags).join(" ") : "(none)"}\n`)
  if (importsJsonNumber(gen.classes)) {
    out.add('\nimport { JsonNumber } from "nish/json-typed";\n')
  }
  for (const cls of gen.classes) {
    out.add("\n")
    addComments(out, cls.comments, "")
    addJsdoc(out, cls.doc, "")
    if (cls.isUnion) {
      addUnion(out, cls)
      continue
    }
    out.add(`export class ${cls.name} {\n`)
    addOptions(out, cls)
    let assigned = 0
    for (const f of cls.fields) {
      addComments(out, f.comments, "  ")
      addJsdoc(out, f.doc, "  ")
      if (f.ctorValue.length > 0) {
        out.add(`  ${f.name}: ${f.type};\n`)
        assigned++
      } else {
        out.add(`  ${f.readonly ? "readonly " : ""}${f.name}: ${f.type} = ${f.init};\n`)
      }
      if (f.presence.length > 0) {
        out.add(`  /** Whether the input gave \`${f.name}\`. */\n`)
        out.add(`  ${f.presence}: boolean = false;\n`)
      }
    }
    if (assigned > 0) {
      out.add("\n  constructor() {\n")
      for (const f of cls.fields) {
        if (f.ctorValue.length > 0) {
          out.add(`    this.${f.name} = ${f.ctorValue};\n`)
        }
      }
      out.add("  }\n")
    }
    out.add("}\n")
  }
  return plainText(out.toText(), true)
}
