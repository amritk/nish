// Writes the 2020-12 schema a generated module came from, for
// `nish schema --emit-schema` (docs/wp62-json-schema-classes.md §8.1).
//
// The module alone decides the schema. What the forward direction derives (a
// class's name, an integer's type) is left out where it would derive the same
// again, and is an `x-nish` hint where it would not. Nothing is trusted to be
// complete: the module is generated again from the schema just written, and one
// that differs below the header is refused with the first line that does. So a
// comment, an option or a value this file does not carry can never be dropped
// silently, and a module nish schema did not write cannot pass for one.

import { JsonLimits } from "nish/json-tokenizer"
import { JSON_VALUE_STRING, JsonDocument } from "nish/json-value"

import { jsonQuote, splitByte, StringBuilder } from "../../support/strings"
import { integerHolds, isIntegerType, narrowed } from "./constraints"
import { integerAbove, integerBelow } from "./decimal"
import {
  derivedFieldName,
  emitSchema,
  generateSchema,
  isBlankSchemaText,
  MAP_PREFIX,
  pascalOf,
  PLACEHOLDER_NOTE,
  plainText,
  SchemaGen,
  schemaDocText,
  WRITTEN_NOTE,
} from "./emit"
import { ModuleReader, ReadClass, ReadField, ReadPairs } from "./read-module"

const LINE_SEPARATOR: string = "\u2028"

/** One JSON object being written, a key at a time. */
class ObjectText {
  out: StringBuilder = new StringBuilder()

  /** Adds `key`, already a JSON string, with the JSON text `value`. */
  quoted(key: string, value: string): void {
    this.out.add(this.out.isEmpty() ? "{" : ",")
    this.out.add(key)
    this.out.add(":")
    this.out.add(value)
  }

  add(key: string, value: string): void {
    this.quoted(jsonQuote(key), value)
  }

  isEmpty(): boolean {
    return this.out.isEmpty()
  }

  /** Adds every key of `other`. */
  addAll(other: ObjectText): void {
    if (!other.isEmpty()) {
      this.out.add(this.out.isEmpty() ? "{" : ",")
      this.out.add(other.out.toText().substring(1))
    }
  }

  toText(): string {
    return this.out.isEmpty() ? "{}" : `${this.out.toText()}}`
  }
}

/** Whether `text` is one JSON value. */
const isJson = (text: string): boolean => new JsonDocument(new JsonLimits()).parseText(text) >= 0

/** The string the JSON string `raw` spells, or "" when it is none. */
const stringOf = (raw: string): string => {
  const doc = new JsonDocument(new JsonLimits())
  const v = doc.parseText(raw)
  return v >= 0 && doc.kind(v) === JSON_VALUE_STRING ? doc.string(v) : ""
}

/** `text` with every `from` written `to`. */
const replaced = (text: string, from: string, to: string): string => {
  const out = new StringBuilder()
  const first = from.charCodeAt(0)
  let i = 0
  while (i >= 0 && i < text.length) {
    const c = text.charCodeAt(i)
    if (c === first && text.substring(i, i + from.length) === from) {
      out.add(to)
      i += from.length
    } else {
      out.addChar(c)
      i++
    }
  }
  return out.toText()
}

/** `line` without the `\` that keeps a leading `@` from reading as a tag. */
const unescapedTag = (line: string): string => {
  let i = 0
  while (i >= 0 && i < line.length && (line.charCodeAt(i) === 32 || line.charCodeAt(i) === 9)) {
    i++
  }
  return line.substring(i, i + 2) === "\\@" ? line.substring(0, i) + line.substring(i + 1) : line
}

/** The JSON string of the comment text in `lines`. */
const proseJson = (lines: string[]): string => {
  const plain = lines.map((line: string): string => replaced(unescapedTag(line), "*\\/", "*/"))
  return jsonQuote(plain.join("\n"))
}

/**
 * The JSON text of a one-line tag, or "" when it is none. A line separator in a
 * string was written as a space, and the `@` after one as `\@`, which is no
 * JSON escape: that one is put back, so the text parses.
 */
const tagJson = (text: string): string => {
  if (isJson(text)) {
    return text
  }
  const repaired = replaced(text, " \\@", `${LINE_SEPARATOR}@`)
  return isJson(repaired) ? repaired : ""
}

/** Whether a JSON string is open after `line`, given whether one was before it. */
const endsQuoted = (line: string, before: boolean): boolean => {
  let quoted = before
  let i = 0
  while (i >= 0 && i < line.length) {
    const c = line.charCodeAt(i)
    if (c === 34) {
      quoted = !quoted
    } else if (c === 92 && quoted) {
      i++
    }
    i++
  }
  return quoted
}

/** What one JSDoc holds, each part as JSON text or "". */
class DocParts {
  title: string = ""
  description: string = ""
  /** Whether it says that `encode` writes the field (`WRITTEN_NOTE`). */
  written: boolean = false
  /** The `@default` tag's text, or "". */
  defaultText: string = ""
  /** The other tags as schema keys and values, in order. */
  keys: string[] = []
  values: string[] = []

  tag(key: string, value: string): void {
    this.keys.push(key)
    this.values.push(value)
  }
}

/** The most places in one tag line tried as the end of its key. */
const TAG_TRIES: i32 = 4

/** The index of the last space in `line`, or -1. */
const lastSpace = (line: string): i32 => {
  let i = line.length - 1
  while (i >= 0 && i < line.length && line.charCodeAt(i) !== 32) {
    i--
  }
  return i
}

/** Whether a JSON string, array or object could start at `i`: only these hold a space. */
const opensJson = (line: string, i: i32): boolean => {
  const c = i >= 0 && i < line.length ? line.charCodeAt(i) : 0
  return c === 34 || c === 91 || c === 123
}

/** An `--allow-unknown` name and what the line of its tag starts with. */
class AllowedTag {
  name: string
  lead: string

  constructor(name: string) {
    this.name = name
    this.lead = `@${schemaDocText(name)} `
  }
}

/**
 * Reads a tag whose key is an `--allow-unknown` one, of `allowed`, an `x-` one
 * or the schema's own. A key may hold spaces, so where it ends is a guess that
 * the value's parse settles. Each parse reads the rest of the line, so a line
 * that takes more than `TAG_TRIES` of them is refused: the module may be hostile.
 */
const readKeyTag = (parts: DocParts, line: string, allowed: AllowedTag[]): boolean => {
  let tries = 0
  for (const tag of allowed) {
    if (tries < TAG_TRIES && line.startsWith(tag.lead)) {
      tries++
      const value = tagJson(line.substring(tag.lead.length))
      if (value.length > 0) {
        parts.tag(tag.name, value)
        return true
      }
    }
  }
  const last = lastSpace(line)
  for (let i = 1; i >= 0 && i < line.length && tries < TAG_TRIES; i++) {
    if (line.charCodeAt(i) === 32 && (i === last || opensJson(line, i + 1))) {
      tries++
      const value = tagJson(line.substring(i + 1))
      if (value.length > 0) {
        parts.tag(replaced(line.substring(1, i), "*\\/", "*/"), value)
        return true
      }
    }
  }
  return false
}

/** Reads the tag `line` into `parts`; whether it is one nish schema writes. */
const readTag = (parts: DocParts, line: string, allowed: AllowedTag[]): boolean => {
  if (line === "@deprecated" || line === "@readOnly" || line === "@writeOnly") {
    parts.tag(line.substring(1), "true")
  } else if (line.startsWith("@default ")) {
    parts.defaultText = line.substring(9)
  } else if (line.startsWith("@format ")) {
    parts.tag("format", proseJson([line.substring(8)]))
  } else if (line === "@see" || line.startsWith("@see ")) {
    const text = line.substring(5)
    const space = text.indexOf(" ")
    const see = new ObjectText()
    if (line.length > 4) {
      see.add("url", proseJson([space < 0 ? text : text.substring(0, space)]))
    }
    if (space >= 0) {
      see.add("description", proseJson([text.substring(space + 1)]))
    }
    parts.tag("externalDocs", see.toText())
  } else {
    return readKeyTag(parts, line, allowed)
  }
  return true
}

/** The first of `lines` from `from` on that starts a tag, or their count. */
const nextTag = (lines: string[], from: i32): i32 => {
  let i = from
  while (i >= 0 && i < lines.length && !lines[i].startsWith("@")) {
    i++
  }
  return i
}

/** The JSON text of the `@example` whose lines are `lines` from `from` to `to`. */
const exampleJson = (lines: string[], from: i32, to: i32): string => {
  const out = new StringBuilder()
  let quoted = false
  for (let i = from; i >= 0 && i < to && i < lines.length; i++) {
    const line = unescapedTag(lines[i])
    if (i > from) {
      // Only a line separator inside a string breaks a line there.
      out.add(quoted ? LINE_SEPARATOR : "\n")
    }
    out.add(line)
    quoted = endsQuoted(line, quoted)
  }
  return out.toText()
}

/**
 * The lines from `from` up to `to`. An array `slice` or an indexed `filter`
 * here would be the compiler's first, and change what every build of it loads
 * from `std/array.ts`.
 */
const linesOf = (lines: string[], from: i32, to: i32): string[] => {
  const out: string[] = []
  for (let i = from; i >= 0 && i < to && i < lines.length; i++) {
    out.push(lines[i])
  }
  return out
}

/** The text of `doc` before its tags: the title, a blank line, the description. */
const readProse = (parts: DocParts, prose: string[], optional: boolean, name: string): void => {
  let titled = false
  if (optional && prose.length > 0 && prose[prose.length - 1] === WRITTEN_NOTE) {
    prose.pop()
    parts.written = true
    // The note ends the description, so a blank line before it ended the title.
    titled = prose.length > 0 && prose[prose.length - 1].length === 0
    if (titled) {
      prose.pop()
    }
  }
  if (prose.length === 0) {
    return
  }
  const text = proseJson(prose)
  // A title alone reads as a description alone does: the class's name decides.
  if (titled || (name.length > 0 && pascalOf(stringOf(text)) === name)) {
    parts.title = text
    return
  }
  const blank = prose.indexOf("")
  if (blank > 0) {
    const head = linesOf(prose, 0, blank)
    const body = linesOf(prose, blank + 1, prose.length)
    if (!isBlankSchemaText(head.join("")) && !isBlankSchemaText(body.join(""))) {
      parts.title = proseJson(head)
      parts.description = proseJson(body)
      return
    }
  }
  parts.description = text
}

/**
 * `doc` taken apart, or null when a tag is not one nish schema writes. `name`
 * is a class's, or "", and `allowed` holds the `--allow-unknown` names.
 */
const docParts = (doc: string[], optional: boolean, name: string, allowed: AllowedTag[]): DocParts | null => {
  const parts = new DocParts()
  let at = nextTag(doc, 0)
  const prose = linesOf(doc, 0, at)
  if (at < doc.length && prose.length > 0 && prose[prose.length - 1].length === 0) {
    prose.pop()
  }
  // A default of the field's own is written instead of the note, so the note's
  // words beside one are the schema's.
  readProse(parts, prose, optional && !hasDefaultTag(doc), name)
  const examples: string[] = []
  while (at >= 0 && at < doc.length) {
    const line = doc[at]
    const next = nextTag(doc, at + 1)
    if (line === "@example") {
      examples.push(exampleJson(doc, at + 1, next))
    } else if (next !== at + 1 || !readTag(parts, line, allowed)) {
      return null
    }
    at = next
  }
  if (examples.length > 0) {
    parts.tag("examples", `[${examples.join(",")}]`)
  }
  return parts
}

/** The integer type a schema with `limits` gets when no hint names one, or "". */
const derivedInteger = (limits: ReadPairs, low: string): string => {
  const values = limits.valueOf("enum")
  if (values.length > 2) {
    for (const value of splitByte(values.substring(1, values.length - 1), 44)) {
      if (!integerHolds("i32", value.startsWith(" ") ? value.substring(1) : value)) {
        return "i64"
      }
    }
    return "i32"
  }
  const above = limits.valueOf("exclusiveMinimum")
  const high = limits.valueOf("maximum")
  const below = limits.valueOf("exclusiveMaximum")
  if ((low.length > 0 && above.length > 0) || (high.length > 0 && below.length > 0)) {
    return ""
  }
  return narrowed(
    above.length > 0 ? integerAbove(above, true) : low,
    below.length > 0 ? integerBelow(below, true) : high
  )
}

/** The value a field with no default of its own starts as, as JSON. */
const initialJson = (f: ReadField): string => {
  if (f.init.length > 0) {
    return f.init
  }
  if (f.type.endsWith("[]")) {
    return "[]"
  }
  return f.type === "JsonNumber" ? "0" : "{}"
}

/** Writes the schema of the module `reader` read. `failure` is its first refusal, or "". */
export class SchemaWriter {
  reader: ModuleReader
  /** The names of the module's classes and unions. */
  names: string[] = []
  /** The `$defs` entries that carry a default to the `$ref` that takes it. */
  carriers: ObjectText = new ObjectText()
  /** The `--allow-unknown` names of the module's `Flags:` line. */
  allowed: AllowedTag[] = []
  failure: string = ""

  constructor(reader: ModuleReader) {
    this.reader = reader
    this.allowed = reader.options.allowUnknown.map((name: string): AllowedTag => new AllowedTag(name))
    this.names = reader.classes.map((cls: ReadClass): string => cls.name)
  }

  refuse(why: string): string {
    if (this.failure.length === 0) {
      this.failure = why
    }
    return ""
  }

  /** The JSON of a `$ref` to the class `name`: the root is the document itself. */
  refTo(name: string): string {
    const names = this.names
    const root = !this.reader.options.defsOnly && names.length > 0 && names[0] === name
    return jsonQuote(root ? "#" : `#/$defs/${name}`)
  }

  /**
   * Adds the keywords of the type `type` with `limits` to `into`, and answers
   * the `x-nish` type it needs, or "". `init` is what a nullable field starts as.
   */
  addType(into: ObjectText, type: string, limits: ReadPairs, init: string): string {
    const nullable = type.endsWith(" | null")
    const inner = nullable ? type.substring(0, type.length - 7) : type
    if (this.names.indexOf(inner) >= 0) {
      if (nullable) {
        into.add("oneOf", `[{"$ref":${this.refTo(inner)}},{"type":"null"}]`)
      } else {
        into.add("$ref", this.refTo(inner))
      }
      return ""
    }
    const array = inner.endsWith("[]")
    const map = !array && inner.startsWith(MAP_PREFIX) && inner.endsWith(">")
    const integer = isIntegerType(inner)
    const exact = inner === "JsonNumber"
    // An exact integer is a number that is a multiple of 1.
    const whole = exact && limits.valueOf("multipleOf") === "1"
    let base = inner
    if (array) {
      base = "array"
    } else if (map) {
      base = "object"
    } else if (integer || whole) {
      base = "integer"
    } else if (exact || inner === "f64") {
      base = "number"
    }
    into.add("type", nullable ? `["${base}","null"]` : `"${base}"`)
    if (array) {
      into.add("items", this.element(inner.substring(0, inner.length - 2)))
    } else if (map) {
      into.add("additionalProperties", this.element(inner.substring(MAP_PREFIX.length, inner.length - 1)))
    }
    let low = limits.valueOf("minimum")
    if (
      integer &&
      inner.startsWith("u") &&
      low.length === 0 &&
      limits.valueOf("exclusiveMinimum").length === 0 &&
      limits.valueOf("enum").length === 0
    ) {
      // The generator drops a bound the type itself keeps.
      low = "0"
      into.add("minimum", low)
    }
    for (let i = 0; i < limits.names.length && i < limits.values.length; i++) {
      const key = limits.names[i]
      const raw = limits.values[i]
      if (key === "enum" && nullable) {
        const values = raw.substring(1, raw.length - 1)
        into.add("enum", init === "null" ? `[null,${values}]` : `[${values},null]`)
      } else if (!whole || key !== "multipleOf") {
        into.add(key, raw)
      }
    }
    const exactNumbers = this.reader.options.exactNumbers
    if (exact) {
      return nullable || exactNumbers ? "" : inner
    }
    if (integer) {
      return exactNumbers || derivedInteger(limits, low) !== inner ? inner : ""
    }
    return exactNumbers && inner === "f64" ? inner : ""
  }

  /** The schema of an array's or a map's values. */
  element(type: string): string {
    const o = new ObjectText()
    const hint = this.addType(o, type, new ReadPairs(), "")
    if (hint.length > 0) {
      o.add("x-nish", `{"type":"${hint}"}`)
    }
    return o.toText()
  }

  /**
   * Adds the `$comment` and what `parts` holds, `@default` apart. A format is a
   * constraint, so it goes to `holder`, which has the field's type.
   */
  addNotes(into: ObjectText, holder: ObjectText, comments: string[], parts: DocParts): void {
    if (parts.title.length > 0) {
      into.add("title", parts.title)
    }
    if (parts.description.length > 0) {
      into.add("description", parts.description)
    }
    if (comments.length > 0) {
      into.add("$comment", jsonQuote(comments.join("\n")))
    }
    for (let i = 0; i < parts.keys.length && i < parts.values.length; i++) {
      const to = parts.keys[i] === "format" ? holder : into
      to.add(parts.keys[i], parts.values[i])
    }
  }

  /** The schema of the field `f` of the class `owner`. */
  property(owner: ReadClass, f: ReadField): string {
    const parts = docParts(f.doc, f.optional, "", this.allowed)
    if (parts === null) {
      return this.refuse(`the JSDoc of ${owner.name}.${f.name} has a tag nish schema does not write`)
    }
    const o = new ObjectText()
    const carried = f.carried.length > 0
    const holder = carried ? new ObjectText() : o
    const hints = new ObjectText()
    const key = stringOf(f.key)
    if (derivedFieldName(key, this.reader.options.camel) !== f.name) {
      hints.add("name", jsonQuote(f.name))
    }
    const comments = f.comments.filter((line: string): boolean => !line.startsWith(PLACEHOLDER_NOTE))
    this.addNotes(o, holder, comments, parts)
    if (parts.defaultText.length > 0) {
      // The initializer keeps the line separators the tag wrote as spaces.
      const same = f.init.length > 0 && schemaDocText(f.init) === parts.defaultText
      o.add("default", same ? f.init : tagJson(parts.defaultText))
    }
    const type = this.addType(holder, f.type, f.limits, f.init)
    if (type.length > 0) {
      if (carried) {
        holder.add("x-nish", `{"type":${jsonQuote(type)}}`)
      } else {
        hints.add("type", jsonQuote(type))
      }
    }
    if (carried) {
      holder.add(f.carried, initialJson(f))
      this.carriers.add(`${owner.name}.${f.name}`, holder.toText())
      o.add("$ref", jsonQuote(`#/$defs/${owner.name}.${f.name}`))
    }
    if (!hints.isEmpty()) {
      o.add("x-nish", hints.toText())
    }
    return o.toText()
  }

  /** Adds the keywords of `cls` to `into`. `root` is whether it is the document's own schema. */
  addClass(into: ObjectText, cls: ReadClass, root: boolean): void {
    const parts = docParts(cls.doc, false, cls.name, this.allowed)
    if (parts === null) {
      this.refuse(`the JSDoc of ${cls.name} has a tag nish schema does not write`)
      return
    }
    this.addNotes(into, into, cls.comments, parts)
    if (parts.defaultText.length > 0) {
      into.add("default", tagJson(parts.defaultText))
    }
    if (cls.isUnion) {
      this.addUnion(into, cls)
    } else {
      this.addFields(into, cls)
    }
    const hints = new ObjectText()
    // A root with no title is named after the schema's file, which can change.
    const named = root ? stringOf(parts.title) : cls.name
    if ((root && parts.title.length === 0) || pascalOf(named) !== cls.name) {
      hints.add("name", jsonQuote(cls.name))
    }
    if (cls.coerce && !this.reader.options.coerce) {
      hints.add("coerce", "true")
    }
    if (!hints.isEmpty()) {
      into.add("x-nish", hints.toText())
    }
  }

  addUnion(into: ObjectText, cls: ReadClass): void {
    const branches: string[] = []
    const classes = this.reader.classes
    let tagKey = ""
    for (const variant of cls.variants) {
      branches.push(`{"$ref":${this.refTo(variant)}}`)
      const at = this.names.indexOf(variant)
      if (at >= 0 && at < classes.length && classes[at].fields.length > 0) {
        tagKey = classes[at].fields[0].key
      }
    }
    into.add("oneOf", `[${branches.join(",")}]`)
    into.add("discriminator", `{"propertyName":${tagKey}}`)
  }

  addFields(into: ObjectText, cls: ReadClass): void {
    into.add("type", '"object"')
    const properties = new ObjectText()
    const required: string[] = []
    let tag = cls.tag
    for (const f of cls.fields) {
      // A variant's first field is its tag.
      properties.quoted(f.key, tag.length > 0 ? `{"const":${tag}}` : this.property(cls, f))
      tag = ""
      if (!f.optional) {
        required.push(f.key)
      }
    }
    into.add("properties", properties.toText())
    if (required.length > 0) {
      into.add("required", `[${required.join(",")}]`)
    }
    if (cls.unknownError) {
      into.add("additionalProperties", "false")
    }
  }

  /** The whole schema as compact JSON. */
  document(): string {
    const reader = this.reader
    this.carriers = new ObjectText()
    const out = new ObjectText()
    out.add("$schema", '"https://json-schema.org/draft/2020-12/schema"')
    if (reader.id.length > 0) {
      out.add("$id", jsonQuote(reader.id))
    }
    const defs = new ObjectText()
    let root = !reader.options.defsOnly
    for (const cls of reader.classes) {
      if (root) {
        this.addClass(out, cls, true)
        root = false
      } else {
        const o = new ObjectText()
        this.addClass(o, cls, false)
        defs.add(cls.name, o.toText())
      }
    }
    defs.addAll(this.carriers)
    if (!defs.isEmpty()) {
      out.add("$defs", defs.toText())
    }
    return out.toText()
  }

  /** The field whose schema keeps the document from being read as JSON, or "the module" when none does alone. */
  brokenPlace(): string {
    const classes = this.reader.classes
    for (let i = 0; i < classes.length; i++) {
      const cls = classes[i]
      // What is open around a class's `properties`, which counts toward the depth JSON may have.
      const root = i === 0 && !this.reader.options.defsOnly
      const open = root ? "[" : "[[["
      const close = root ? "]" : "]]]"
      let tag = cls.tag
      for (const f of cls.fields) {
        let value = tag
        if (value.length === 0) {
          value = f.carried.length > 0 ? initialJson(f) : this.property(cls, f)
        }
        tag = ""
        if (!isJson(`${open}[${f.key},${value}]${close}`)) {
          return `${cls.name}.${f.name}`
        }
      }
    }
    return "the module"
  }

  /** The classes the generator makes of `text`, or null after a refusal. */
  generated(text: string, probe: boolean): SchemaGen | null {
    const doc = new JsonDocument(new JsonLimits())
    const root = doc.parseText(text)
    if (root < 0) {
      this.refuse(`a key or a value of ${this.brokenPlace()} is not one nish schema writes`)
      return null
    }
    const gen = new SchemaGen(doc, this.reader.options)
    gen.probe = probe
    generateSchema(gen, root, "Root")
    if (gen.failure.length > 0) {
      // What follows names a flag, and `--emit-schema` takes none.
      const advice = gen.failure.indexOf("; --")
      const why = advice >= 0 ? gen.failure.substring(0, advice) : gen.failure
      this.refuse(`its schema is refused at ${why}`)
      return null
    }
    return gen
  }

  /**
   * Finds the fields whose initial value `gen`, made of the schema without it,
   * does not give. The module holds no tag for it, or one with another value,
   * so it reached the field through a `$ref`: `carried` says as which keyword.
   */
  findCarried(gen: SchemaGen): boolean {
    const classes = this.reader.classes
    let found = false
    for (let i = 0; i < classes.length && i < gen.classes.length; i++) {
      const fields = classes[i].fields
      const made = gen.classes[i].fields
      // A variant's tag field comes first, and has no value of the schema's.
      const first = classes[i].tag.length > 0 ? 1 : 0
      for (let j = 0; j < fields.length && j < made.length; j++) {
        if (j < first) {
          continue
        }
        const f = fields[j]
        const again = made[j]
        const written = f.doc.indexOf(WRITTEN_NOTE) >= 0
        const tagged = hasDefaultTag(f.doc)
        const moved = !startsAs(f, again.init)
        if (f.optional && !written && !tagged && again.doc.indexOf(WRITTEN_NOTE) >= 0) {
          f.carried = "default"
        } else if (moved && !isPlaceholder(f)) {
          f.carried = written || tagged ? "example" : "default"
        }
        found = found || f.carried.length > 0
      }
    }
    return found
  }

  /** The schema of the module whose text is `module`, or "" after a refusal. */
  write(module: string): string {
    const first = this.document()
    if (this.failure.length > 0) {
      return ""
    }
    const probe = this.generated(first, true)
    if (probe === null) {
      return ""
    }
    const text = this.findCarried(probe) ? this.document() : first
    const gen = this.generated(text, false)
    if (gen === null) {
      return ""
    }
    const line = differsAt(module, emitSchema(gen, "schema.json", "", ""))
    if (line > 0) {
      return this.refuse(
        `line ${line}: nish schema does not write this line from the module's own schema, so the module was edited or another version wrote it`
      )
    }
    const out = new StringBuilder()
    gen.pretty(out, gen.rootHandle, 0)
    out.add("\n")
    // A bidirectional character shows a reader another order than the file has.
    return plainText(out.toText(), true)
  }
}

/** Whether one of `lines` starts with `start`. */
const anyStarts = (lines: string[], start: string): boolean =>
  lines.some((line: string): boolean => line.startsWith(start))

const hasDefaultTag = (doc: string[]): boolean => anyStarts(doc, "@default ")

/** Whether `f` starts at `init`, a value as the generator holds it: the module has it escaped. */
const startsAs = (f: ReadField, init: string): boolean => f.init === plainText(init, true)

/** Whether `f` starts as a value its own schema refuses, which its comment says. */
const isPlaceholder = (f: ReadField): boolean => anyStarts(f.comments, PLACEHOLDER_NOTE)

/** The first line of `module` below its header that `again` does not have, or 0. */
const differsAt = (module: string, again: string): i32 => {
  const old = splitByte(module, 10)
  const made = splitByte(again, 10)
  // Neither header has a blank line, and only they may differ.
  let i = old.indexOf("")
  let j = made.indexOf("")
  while (i >= 0 && j >= 0 && i < old.length && j < made.length && old[i] === made[j]) {
    i++
    j++
  }
  return i === old.length && j === made.length ? 0 : i + 1
}
