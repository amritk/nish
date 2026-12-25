// Reads back a module `nish schema` wrote, for `nish schema --emit-schema`
// (docs/wp62-json-schema-classes.md §8.1): its header, and each class's
// options, fields, comments and JSDoc. The generator's layout is fixed to the
// byte, so this matches it line by line instead of parsing TypeScript, which
// also keeps the comments the compiler's lexer drops: `title`, `description`
// and every tag live in them. A line it does not expect refuses the module.
// What it skips (an enum's members, a constructor's values) is still checked:
// `reverse.ts` writes the module again and compares every byte.

import { JSON_DEFAULT_MAX_DEPTH } from "nish/json-tokenizer"
import { splitByte, StringBuilder } from "../../support/strings"
import {
  FLAGS_HEADER,
  HASH_HEADER,
  ID_HEADER,
  NUMBER_IMPORT,
  OPENAPI_HEADER,
  plainText,
  presenceField,
  presenceNote,
  SchemaOptions,
  SOURCE_HEADER,
  SOURCE_HEADER_END,
} from "./emit"

/** The names and values of one `{ name: value, … }` literal, each value as the module spells it. */
export class ReadPairs {
  names: string[] = []
  values: string[] = []

  /** The value of `name`, or "". */
  valueOf(name: string): string {
    const values = this.values
    const i = this.names.indexOf(name)
    return i >= 0 && i < values.length ? values[i] : ""
  }
}

/** One field of a class. */
export class ReadField {
  name: string = ""
  /** Its JSON key: its `rename` entry, else its name. */
  key: string = ""
  type: string = ""
  /** Its initializer, or "" when the constructor assigns it. */
  init: string = ""
  optional: boolean = false
  limits: ReadPairs = new ReadPairs()
  /** Set by `reverse.ts`: the keyword behind a `$ref` that gives its initial value, or "". */
  carried: string = ""
  comments: string[] = []
  doc: string[] = []
}

/** One class, or one union of them. */
export class ReadClass {
  name: string = ""
  /** A union's variants, in its branches' order. */
  variants: string[] = []
  comments: string[] = []
  doc: string[] = []
  fields: ReadField[] = []
  /** A variant's wire value as a JSON string, or "". */
  tag: string = ""
  isUnion: boolean = false
  unknownError: boolean = false
  coerce: boolean = false
}

/** Whether `c` can be in a generated name: every one is an ASCII identifier. */
const isIdentifierByte = (c: i32): boolean =>
  (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36

/** A cursor over one option line. `ok` turns false at the first thing it does not expect. */
class LineScan {
  text: string
  at: i32 = 0
  ok: boolean = true

  constructor(text: string) {
    this.text = text
  }

  byte(): i32 {
    const i = this.at
    return i >= 0 && i < this.text.length ? this.text.charCodeAt(i) : -1
  }

  /** Steps over `s` when it is next. */
  takes(s: string): boolean {
    if (this.text.substring(this.at, this.at + s.length) !== s) {
      return false
    }
    this.at += s.length
    return true
  }

  expect(s: string): void {
    if (!this.takes(s)) {
      this.ok = false
    }
  }

  name(): string {
    const start = this.at
    while (isIdentifierByte(this.byte())) {
      this.at += 1
    }
    if (this.at === start) {
      this.ok = false
    }
    return this.text.substring(start, this.at)
  }

  /** The text of the JSON value here: to its closing quote or bracket, or to the byte that ends a number. */
  json(): string {
    const start = this.at
    let depth = 0
    let quoted = false
    while (this.at < this.text.length) {
      const c = this.byte()
      if (quoted) {
        if (c === 92) {
          this.at += 1
        }
        quoted = c !== 34
      } else if (c === 34) {
        quoted = true
      } else if (c === 91) {
        depth++
      } else if (depth === 0 && (c === 44 || c === 32 || c === 93)) {
        break
      } else if (c === 93) {
        depth--
      }
      this.at += 1
    }
    if (this.at === start || quoted || depth !== 0) {
      this.ok = false
    }
    return this.text.substring(start, this.at)
  }

  /** Steps over `{ name: value, … },`, into `into`. */
  pairs(into: ReadPairs): void {
    this.expect("{ ")
    let more = true
    while (more && this.ok) {
      into.names.push(this.name())
      this.expect(": ")
      into.values.push(this.json())
      more = this.takes(", ")
    }
    this.expect(" },")
  }

  done(): boolean {
    return this.ok && this.at === this.text.length
  }
}

/**
 * How many arrays and maps `type` nests. `reverse.ts` calls itself once for
 * each, so the reader bounds them. No schema of the generator's comes near the
 * bound: each level is one or more of its JSON, which stops at the same depth.
 */
const typeLevels = (type: string): i32 => {
  let levels: i32 = 0
  for (let i = 0; i < type.length; i++) {
    const c = type.charCodeAt(i)
    // `[` and `<`
    if (c === 91 || c === 60) {
      levels++
    }
  }
  return levels
}

/** The words of a header's `Flags:` line, or an empty list when a quote or a `\\` is left open. */
const flagWords = (text: string): string[] => {
  const words: string[] = []
  let word = new StringBuilder()
  let quoted = false
  let escaped = false
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (escaped) {
      word.addChar(c)
      escaped = false
    } else if (c === 39) {
      quoted = !quoted
    } else if (quoted) {
      word.addChar(c)
    } else if (c === 32) {
      words.push(word.toText())
      word = new StringBuilder()
    } else if (c === 92) {
      escaped = true
    } else {
      word.addChar(c)
    }
  }
  words.push(word.toText())
  return quoted || escaped ? [] : words
}

/** The flags whose next word is their value. */
const VALUE_FLAGS = (): string[] => ["--root", "--name", "--omit", "--allow-unknown"]

/** What is between `prefix` and `suffix` when `line` is exactly that, or "". */
const textBetween = (line: string, prefix: string, suffix: string): string =>
  line.length > prefix.length + suffix.length && line.startsWith(prefix) && line.endsWith(suffix)
    ? line.substring(prefix.length, line.length - suffix.length)
    : ""

/** The text a comment starts with at one indent, built once: each declaration and field is read against it. */
class NoteForm {
  slashes: string
  comment: string
  open: string
  only: string
  star: string
  text: string
  end: string

  constructor(indent: string) {
    this.slashes = `${indent}//`
    this.comment = `${indent}// `
    this.open = `${indent}/**`
    this.only = `${indent}/** `
    this.star = `${indent} *`
    this.text = `${indent} * `
    this.end = `${indent} */`
  }
}

/** Reads one module. `failure` is the first refusal, `line N: <why>`, or "". */
export class ModuleReader {
  lines: string[]
  at: i32 = 0
  failure: string = ""
  /** The header's `Schema id`, or "". */
  id: string = ""
  /**
   * The flags of the header that a rerun over the reverse schema needs: those
   * that change the module's text and that no schema can say. Without
   * `defsOnly`, the module's first class is the schema's root.
   */
  options: SchemaOptions = new SchemaOptions()
  classes: ReadClass[] = []
  classNotes: NoteForm = new NoteForm("")
  fieldNotes: NoteForm = new NoteForm("  ")

  constructor(text: string) {
    this.lines = splitByte(text, 10)
  }

  /** Refuses the module at the current line. `why` never quotes it, so nothing raw reaches the terminal. */
  refuse(why: string): boolean {
    if (this.failure.length === 0) {
      this.failure = `line ${this.at + 1}: ${why}`
    }
    return false
  }

  line(): string {
    const i = this.at
    return i >= 0 && i < this.lines.length ? this.lines[i] : ""
  }

  /** Whether only the empty text after the last line break is left. */
  atEnd(): boolean {
    return this.at >= this.lines.length - 1
  }

  /** Steps over the line `text`, or refuses. */
  expect(text: string): boolean {
    if (this.line() !== text) {
      return this.refuse(
        `nish schema writes ${text.length > 0 ? `\`${plainText(text, false)}\`` : "an empty line"} here`
      )
    }
    this.at += 1
    return true
  }

  read(): boolean {
    if (!this.header()) {
      return false
    }
    if (this.line() === "") {
      this.at += 1
      if (this.line() === NUMBER_IMPORT) {
        this.at += 1
      } else {
        this.at -= 1
      }
    }
    while (!this.atEnd()) {
      if (!this.expect("") || !this.declaration()) {
        return false
      }
    }
    return this.classes.length > 0 || this.refuse("the module has no class")
  }

  header(): boolean {
    if (textBetween(this.line(), SOURCE_HEADER, SOURCE_HEADER_END) === "") {
      return this.refuse("no `Generated by nish schema` header, so nish schema did not write this module")
    }
    this.at += 1
    if (this.line() === OPENAPI_HEADER) {
      this.options.defsOnly = true
      this.at += 1
    }
    this.id = textBetween(this.line(), ID_HEADER, "")
    if (this.id.length > 0) {
      this.at += 1
    }
    if (textBetween(this.line(), HASH_HEADER, "").length !== 64) {
      return this.refuse("the header has no `Schema sha256` line")
    }
    this.at += 1
    const flags = textBetween(this.line(), FLAGS_HEADER, "")
    if (flags.length === 0 || (flags !== "(none)" && !this.flags(flagWords(flags)))) {
      return this.refuse("the header's `Flags` line is not one nish schema writes")
    }
    this.at += 1
    return true
  }

  /** Reads the header's flags into `options`; whether each is one the header can hold. */
  flags(words: string[]): boolean {
    const opts = this.options
    const valued = VALUE_FLAGS()
    let flag = ""
    for (const word of words) {
      if (flag.length > 0) {
        if (flag === "--allow-unknown") {
          opts.allowUnknown.push(word)
        }
        flag = ""
      } else if (valued.indexOf(word) >= 0) {
        flag = word
      } else if (word === "--defs-only") {
        opts.defsOnly = true
      } else if (word === "--exact-numbers") {
        opts.exactNumbers = true
      } else if (word === "--presence") {
        opts.presence = true
      } else if (word === "--camel") {
        opts.camel = true
      } else if (word === "--coerce") {
        opts.coerce = true
      } else if (word === "--formats-as-tags") {
        opts.formatsAsTags = true
      } else if (word !== "--drop-vendor") {
        return false
      }
    }
    return words.length > 0 && flag.length === 0
  }

  /** The `//` comment and the JSDoc in the form `form`, either of which may be absent. */
  notes(form: NoteForm, comments: string[], doc: string[]): boolean {
    const lines = this.lines.length
    for (let k = this.at; k < lines && this.line().startsWith(form.slashes); k++) {
      const line = this.line()
      if (line !== form.slashes && !line.startsWith(form.comment)) {
        return this.refuse("nish schema writes a space after `//`")
      }
      comments.push(line.substring(form.comment.length))
      this.at += 1
    }
    if (this.line() !== form.open) {
      const only = textBetween(this.line(), form.only, " */")
      if (only.length > 0) {
        doc.push(only)
        this.at += 1
      }
      return true
    }
    this.at += 1
    let ours = true
    for (let k = this.at; k < lines && ours && this.line() !== form.end; k++) {
      const line = this.line()
      ours = !this.atEnd() && (line === form.star || line.startsWith(form.text))
      if (ours) {
        doc.push(line.substring(form.text.length))
        this.at += 1
      }
    }
    if (!ours) {
      return this.refuse("this is not a line of a JSDoc comment nish schema writes")
    }
    this.at += 1
    return true
  }

  /** One class or union, with the comments above it. */
  declaration(): boolean {
    const cls = new ReadClass()
    if (!this.notes(this.classNotes, cls.comments, cls.doc)) {
      return false
    }
    this.classes.push(cls)
    const scan = new LineScan(this.line())
    if (!scan.takes("export class ")) {
      return this.union(cls)
    }
    cls.name = scan.name()
    scan.expect(" {")
    if (!scan.done()) {
      return this.refuse("this is not a class or a union nish schema writes")
    }
    this.at += 1
    return this.classBody(cls)
  }

  union(cls: ReadClass): boolean {
    const scan = new LineScan(this.line())
    scan.expect("export type ")
    cls.name = scan.name()
    scan.expect(" = ")
    cls.variants.push(scan.name())
    while (scan.ok && scan.takes(" | ")) {
      cls.variants.push(scan.name())
    }
    scan.expect(";")
    if (!scan.done()) {
      return this.refuse("this is not a class or a union nish schema writes")
    }
    cls.isUnion = true
    this.at += 1
    if (!this.expect(`export enum ${cls.name}Tag {`)) {
      return false
    }
    for (
      let k = this.at;
      k < this.lines.length && this.line().startsWith("  ") && this.line().endsWith(",");
      k++
    ) {
      this.at += 1
    }
    if (!this.expect("}")) {
      return false
    }
    if (this.line().startsWith(`export const default${cls.name} = `)) {
      this.at += 1
    }
    return true
  }

  /** Steps over the line `scan` read, when it read all of it. */
  stepped(scan: LineScan): boolean {
    if (scan.done()) {
      this.at += 1
      return true
    }
    return false
  }

  /** Steps over the `name: { name: value, … },` line whose start is `open`, into `into`. */
  pairs(open: string, into: ReadPairs): boolean {
    const scan = new LineScan(this.line())
    scan.expect(open)
    scan.pairs(into)
    return this.stepped(scan)
  }

  /** Steps over the `optional: ["name", …],` line, the names into `into`. */
  optionals(into: string[]): boolean {
    const scan = new LineScan(this.line())
    scan.expect("    optional: [")
    let more = true
    while (more && scan.ok) {
      scan.expect('"')
      into.push(scan.name())
      scan.expect('"')
      more = scan.takes(", ")
    }
    scan.expect("],")
    return this.stepped(scan)
  }

  classBody(cls: ReadClass): boolean {
    if (!this.expect("  static readonly json = {")) {
      return false
    }
    const renames = new ReadPairs()
    const optional: string[] = []
    const presence = new ReadPairs()
    const limitNames: string[] = []
    const limits: ReadPairs[] = []
    for (let k = this.at; k < this.lines.length && this.line() !== "  };"; k++) {
      const line = this.line()
      let known = true
      if (line.startsWith("    rename: ")) {
        known = this.pairs("    rename: ", renames)
      } else if (line.startsWith("    optional: ")) {
        known = this.optionals(optional)
      } else if (line.startsWith("    presence: ")) {
        known = this.pairs("    presence: ", presence)
      } else if (line.startsWith("    tag: ")) {
        cls.tag = textBetween(line, "    tag: ", ",")
        this.at += 1
      } else if (line === '    unknown: "error",') {
        cls.unknownError = true
        this.at += 1
      } else if (line === '    unknown: "ignore",') {
        this.at += 1
      } else if (line === "    coerce: true,") {
        cls.coerce = true
        this.at += 1
      } else if (line === "    constraints: {") {
        this.at += 1
        known = this.constraints(limitNames, limits)
      } else {
        known = false
      }
      if (!known) {
        return this.refuse("this is not an option nish schema writes")
      }
    }
    this.at += 1
    while (this.line() !== "" && this.line() !== "}") {
      const f = this.field()
      if (f === null) {
        return false
      }
      const renamed = renames.valueOf(f.name)
      f.key = renamed.length > 0 ? renamed : `"${f.name}"`
      f.optional = optional.indexOf(f.name) >= 0
      const at = limitNames.indexOf(f.name)
      if (at >= 0 && at < limits.length) {
        f.limits = limits[at]
      }
      cls.fields.push(f)
      const has = presence.valueOf(f.name)
      if (has.length > 2) {
        if (!this.expect(presenceNote(f.name)) || !this.presenceFlag(has)) {
          return false
        }
      }
    }
    if (this.line() === "") {
      this.at += 1
      if (!this.expect("  constructor() {")) {
        return false
      }
      while (this.line().startsWith("    this.")) {
        this.at += 1
      }
      if (!this.expect("  }")) {
        return false
      }
    }
    return this.expect("}")
  }

  /** Steps over the field that says whether the input gave another, named between the quotes of `quoted`. */
  presenceFlag(quoted: string): boolean {
    let same = false
    {
      using _a = arena()
      same = this.line() === presenceField(quoted.substring(1, quoted.length - 1))
    }
    if (!same) {
      return this.expect(presenceField(quoted.substring(1, quoted.length - 1)))
    }
    this.at += 1
    return true
  }

  /** The lines of a `constraints` literal, each a field's name and its limits. */
  constraints(names: string[], limits: ReadPairs[]): boolean {
    while (this.line() !== "    },") {
      const scan = new LineScan(this.line())
      scan.expect("      ")
      names.push(scan.name())
      scan.expect(": ")
      const held = new ReadPairs()
      scan.pairs(held)
      limits.push(held)
      if (!scan.done()) {
        return false
      }
      this.at += 1
    }
    this.at += 1
    return true
  }

  /** One field with the comments above it. */
  field(): ReadField | null {
    const f = new ReadField()
    if (!this.notes(this.fieldNotes, f.comments, f.doc)) {
      return null
    }
    const scan = new LineScan(this.line())
    scan.expect("  ")
    scan.takes("readonly ")
    f.name = scan.name()
    scan.expect(": ")
    if (!scan.ok || !scan.text.endsWith(";")) {
      this.refuse("this is not a field nish schema writes")
      return null
    }
    const rest = scan.text.substring(scan.at, scan.text.length - 1)
    const start = rest.indexOf(" = ")
    f.type = start < 0 ? rest : rest.substring(0, start)
    f.init = start < 0 ? "" : rest.substring(start + 3)
    if (typeLevels(f.type) > JSON_DEFAULT_MAX_DEPTH) {
      this.refuse(`the type of \`${f.name}\` is nested more than ${JSON_DEFAULT_MAX_DEPTH} levels deep`)
      return null
    }
    this.at += 1
    return f
  }
}
