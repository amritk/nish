// The functions `jsonDecodeTable` is lowered to: one per class, list, map and
// union a root reaches, each writing its words into the `JsonTableWriter` the
// root's table hands out and answering the row it wrote.
//
// A body here follows the one `src/features/json/emit.ts` writes for
// `jsonDecode` step for step, through the same decoder methods in the same
// order, so both accept, repair and refuse the same JSON. Only where a value
// goes differs: a string is the place of its bytes, and an object is a row.
//
// The words are the format of `docs/json-views.md`. `tableLayout` is the one
// place a slot is placed, and `tableWords` and `tablePresent` are the switches
// every kind of field passes through; a kind with no row stops the compiler
// there rather than leaving words a reader would misread.

import { Emitter } from "../../codegen/emit"
import { FieldInfo, FunctionSig, StructInfo } from "../../checker/program"
import { initializerValue, loadField, structInfoOf } from "../../codegen/classes"
import { IRBlock, IRFunction, IRParam } from "../../codegen/ir"
import { NodeKind } from "../../syntax/nodes"
import { T_BOOL, T_F64, T_I64, T_STRING, T_U32, T_U64 } from "../../checker/types"
import {
  JsonDispatch,
  JsonPart,
  PART_TABLE,
  PART_TABLE_IN,
  PART_TABLE_LIST,
  PART_TABLE_MAP,
  PART_TABLE_NEW,
  PART_TABLE_UNION,
  emitJsonChecks,
  emitJsonDispatch,
  emitJsonEnumRead,
  jsonBranch,
  jsonCallMethod,
  jsonDecoderOk,
  jsonFail,
  jsonInnerDecoder,
  jsonIsArrayField,
  jsonMapValue,
  jsonObjectType,
  jsonPartInfo,
  jsonPartName,
  jsonPartValue,
  jsonQueuePart,
  jsonStrictDecoder,
  jsonUnionSubject,
  jsonValueClass,
  jsonValueMap,
} from "./emit"
import {
  JSON_COERCE_DECODER,
  JSON_FIELD_ARRAY,
  JSON_FIELD_CLASS,
  JSON_FIELD_CLASS_ARRAY,
  JSON_FIELD_ENUM,
  JSON_FIELD_ENUM_ARRAY,
  JSON_FIELD_MAP,
  JSON_FIELD_SCALAR,
  JSON_FIELD_TAG,
  JSON_FIELD_UNION,
  JSON_FIELD_UNION_ARRAY,
  JSON_KEYWORD_UNIQUE_ITEMS,
  JsonUnknown,
  JsonField,
  jsonFieldOf,
  jsonIsTextClass,
  jsonOnWire,
  jsonScalarMethod,
  jsonTableWriter,
  jsonUnknownPolicy,
  jsonUnwrapKind,
  jsonWireTag,
} from "./typed"

/**
 * What every function written for one root shares. A string default's number
 * comes from the walk of the root, so a class two roots reach has a function
 * for each.
 */
export class JsonTableRoot {
  info: StructInfo
  writer: StructInfo
  /** The fields whose default is a text that is not in the JSON; a field's place here is its number. */
  texts: FieldInfo[] = []

  constructor(info: StructInfo, writer: StructInfo) {
    this.info = info
    this.writer = writer
  }
}

/** Where a field lives in its class's record. */
class JsonTableSlot {
  field: FieldInfo
  f: JsonField
  /** Words from the record's start. */
  at: i32 = 0
  /** The bit a boolean has in the word at `at`; 0 for a field with words of its own. */
  mask: i32 = 0
  /** 0 for a boolean, which is a bit, and for a tag, which has no slot. */
  words: i32

  constructor(field: FieldInfo, f: JsonField, words: i32) {
    this.field = field
    this.f = f
    this.words = words
  }
}

class JsonTableLayout {
  slots: JsonTableSlot[] = []
  size: i32 = 0
}

/** One value as the words it is written in. */
class JsonWords {
  a: string
  /** `""` for a value of one word. */
  b: string
  /** The value a keyword is checked against, for a number, a boolean or an enum; `""` for the rest. */
  value: string

  constructor(a: string, b: string, value: string) {
    this.a = a
    this.b = b
    this.value = value
  }
}

/** FNV-1a over the words and texts of the layout. */
class JsonTableHash {
  state: u32 = 2166136261

  byte(b: i32): void {
    this.state = (this.state ^ toU32(b)) * 16777619
  }

  word(v: i32): void {
    this.byte(v & 255)
    this.byte((v >> 8) & 255)
    this.byte((v >> 16) & 255)
    this.byte((v >> 24) & 255)
  }

  /** Its length first, so two texts in a row never read as two others. */
  text(s: string): void {
    this.word(s.length)
    let i = 0
    while (i < s.length) {
      const c = s.charCodeAt(i)
      i = i + 1
      this.byte(c)
    }
  }
}

// ---- The layout ---------------------------------------------------------------------------

/** Whether `f` is a class read as the text it was written in: `JsonRaw` or `JsonNumber`. */
const isTextClass = (f: JsonField): boolean => jsonIsTextClass(f.cls)

const isBit = (f: JsonField): boolean => f.kind === JSON_FIELD_SCALAR && f.scalar === T_BOOL

/** The words a value of `f` takes; a boolean's one is a list's or a map's, and a record gives it a bit. */
const tableWords = (emitter: Emitter, f: JsonField): i32 => {
  switch (f.kind) {
    case JSON_FIELD_SCALAR:
      return f.scalar === T_STRING || f.scalar === T_F64 || f.scalar === T_I64 || f.scalar === T_U64 ? 2 : 1
    case JSON_FIELD_CLASS:
      return isTextClass(f) ? 2 : 1
    case JSON_FIELD_ARRAY:
    case JSON_FIELD_CLASS_ARRAY:
    case JSON_FIELD_ENUM:
    case JSON_FIELD_ENUM_ARRAY:
    case JSON_FIELD_MAP:
    case JSON_FIELD_UNION:
    case JSON_FIELD_UNION_ARRAY:
      return 1
    case JSON_FIELD_TAG:
      return 0
    default:
      jsonFail(emitter, "a field of a kind a JSON table has no row for")
      return 0
  }
}

/** Two-word slots first, so that each is at an even word; then the bits, then the one-word slots. */
const tableLayout = (emitter: Emitter, info: StructInfo): JsonTableLayout => {
  const layout = new JsonTableLayout()
  for (const field of info.fields) {
    const f = jsonFieldOf(emitter.program, emitter.table, field)
    if (f === null) {
      jsonFail(emitter, `\`${info.name}.${field.name}\` is not a typed JSON field`)
      return layout
    }
    layout.slots.push(new JsonTableSlot(field, f, isBit(f) ? 0 : tableWords(emitter, f)))
  }
  let size = 0
  for (const slot of layout.slots) {
    if (slot.words === 2) {
      slot.at = size
      size = size + 2
    }
  }
  let bits = 0
  for (const slot of layout.slots) {
    if (isBit(slot.f)) {
      slot.at = size + (bits >> 5)
      slot.mask = 1 << (bits & 31)
      bits = bits + 1
    }
  }
  size = size + ((bits + 31) >> 5)
  for (const slot of layout.slots) {
    if (slot.words === 1) {
      slot.at = size
      size = size + 1
    }
  }
  layout.size = size
  return layout
}

const jsonTableSlotOf = (layout: JsonTableLayout, field: FieldInfo): JsonTableSlot | null => {
  for (const slot of layout.slots) {
    if (slot.field === field) {
      return slot
    }
  }
  return null
}

/** The text a `JsonRaw` or a `JsonNumber` holds before anything is read into it. */
const freshText = (f: JsonField): string => {
  const cls = f.cls
  return cls !== null && cls.jsonNumber ? "0" : "null"
}

/**
 * The text `f`'s default is, or the one its items or values start from, when
 * it has to have a number: nowhere in the JSON, so a slot can not hold where
 * it is. `null` when the default is ordinary words.
 */
const jsonTableText = (f: JsonField): string | null => {
  const field = f.field
  if (field === null) {
    return null
  }
  const init = field.initializer
  if (f.kind === JSON_FIELD_SCALAR && f.scalar === T_STRING) {
    if (init === null || init.kind === NodeKind.Null) {
      return null
    }
    let text = init.text
    if (init.kind === NodeKind.Template) {
      text = init.children.length > 0 ? init.children[0].text : ""
    }
    return text.length === 0 && !f.nullable ? null : text
  }
  if (f.kind === JSON_FIELD_CLASS && isTextClass(f)) {
    return init !== null && init.kind === NodeKind.Null ? null : freshText(f)
  }
  if (f.kind === JSON_FIELD_CLASS_ARRAY && isTextClass(f)) {
    return freshText(f)
  }
  const value = f.value
  if (f.kind === JSON_FIELD_MAP && value !== null && value.kind === JSON_FIELD_CLASS && isTextClass(value)) {
    return freshText(value)
  }
  return null
}

const textNumber = (emitter: Emitter, part: JsonPart, field: FieldInfo): i32 => {
  const root = part.table
  let i = 0
  if (root !== null) {
    for (const held of root.texts) {
      if (held === field) {
        return i
      }
      i = i + 1
    }
  }
  jsonFail(emitter, `the default of \`${field.name}\` has no number`)
  return 0
}

// ---- The layout hash ----------------------------------------------------------------------

/** What a value of `f` rests on past its type's name: an enum's members, a union's variants, a map's value. */
const hashValue = (emitter: Emitter, h: JsonTableHash, f: JsonField): void => {
  h.word(f.kind)
  if (f.kind === JSON_FIELD_ENUM || f.kind === JSON_FIELD_ENUM_ARRAY) {
    const members = emitter.program.enumNamed(emitter.table.nameOf(f.enumType))
    if (members === null) {
      jsonFail(emitter, `\`${emitter.table.typeName(f.enumType)}\` is not an enum this module can see`)
      return
    }
    h.word(members.memberNames.length)
    for (const name of members.memberNames) {
      h.text(name)
    }
    for (const v of members.memberValues) {
      h.word(v)
    }
    for (const text of members.memberStrings) {
      h.text(text)
    }
  } else if (f.kind === JSON_FIELD_UNION || f.kind === JSON_FIELD_UNION_ARRAY) {
    h.word(f.variants.length)
    for (const variant of f.variants) {
      h.text(variant.name)
      const tag = variant.field(emitter.table.tagNameOf(f.union))
      if (variant.jsonUnwrap.length > 0 || tag === null) {
        h.word(jsonUnwrapKind(emitter.program, emitter.table, variant))
      } else {
        h.text(jsonWireTag(emitter.table, variant, tag))
      }
    }
  } else if (f.kind === JSON_FIELD_MAP) {
    const value = jsonMapValue(emitter, f)
    h.word(value.nullable ? 1 : 0)
    hashValue(emitter, h, value)
  }
}

/** The classes a value of `f` reaches. */
const hashReached = (
  emitter: Emitter,
  root: JsonTableRoot,
  h: JsonTableHash,
  seen: StructInfo[],
  f: JsonField
): void => {
  const cls = f.cls
  if ((f.kind === JSON_FIELD_CLASS || f.kind === JSON_FIELD_CLASS_ARRAY) && cls !== null && !isTextClass(f)) {
    hashClass(emitter, root, h, seen, cls)
  } else if (f.kind === JSON_FIELD_MAP) {
    hashReached(emitter, root, h, seen, jsonMapValue(emitter, f))
  } else if (f.kind === JSON_FIELD_UNION || f.kind === JSON_FIELD_UNION_ARRAY) {
    for (const variant of f.variants) {
      hashClass(emitter, root, h, seen, variant)
    }
  }
}

/** A type's name, whose text is released here: `hashClass` keeps memory in its loop, so nothing there could be. */
const hashType = (emitter: Emitter, h: JsonTableHash, type: i32): void => {
  h.text(emitter.table.typeName(type))
}

/** The walk `docs/json-views.md` describes, which also numbers the default texts. */
const hashClass = (
  emitter: Emitter,
  root: JsonTableRoot,
  h: JsonTableHash,
  seen: StructInfo[],
  info: StructInfo
): void => {
  let number = 0
  for (const other of seen) {
    if (other === info) {
      h.word(2)
      h.word(number)
      return
    }
    number = number + 1
  }
  h.word(1)
  seen.push(info)
  for (const slot of tableLayout(emitter, info).slots) {
    const field = slot.field
    h.text(field.name)
    // A field off the wire keeps its own name as its wire name, which is no key.
    if (jsonOnWire(info, field)) {
      h.word(1)
      h.text(field.wireName)
    } else {
      h.word(0)
    }
    h.word(slot.f.nullable ? 1 : 0)
    hashType(emitter, h, field.type)
    if (slot.f.kind === JSON_FIELD_TAG) {
      h.text(jsonWireTag(emitter.table, info, field))
    }
    h.word(slot.at)
    h.word(slot.mask)
    const text = jsonTableText(slot.f)
    if (text === null) {
      h.word(0)
    } else {
      h.word(1)
      h.text(text)
      root.texts.push(field)
    }
    hashValue(emitter, h, slot.f)
    hashReached(emitter, root, h, seen, slot.f)
  }
}

// ---- Calls --------------------------------------------------------------------------------

const writerOf = (emitter: Emitter, part: JsonPart): StructInfo => {
  const root = part.table
  if (root === null) {
    jsonFail(emitter, "a table's function with no root")
    return part.receiver
  }
  return root.writer
}

/** A call of a method of the table's writer, `%w` in every function written here. */
export const jsonTableCall = (emitter: Emitter, part: JsonPart, name: string, args: string[]): string =>
  jsonCallMethod(emitter, writerOf(emitter, part), name, "%w", args)

const decoderCall = (emitter: Emitter, part: JsonPart, name: string, args: string[]): string =>
  jsonCallMethod(emitter, part.receiver, name, "%r", args)

const tableRequest = (
  emitter: Emitter,
  part: JsonPart,
  kind: i32,
  info: StructInfo | null,
  value: JsonField | null,
  subject: string,
  tag: string
): string => {
  const root = part.table
  const name = jsonPartName(kind, `${root === null ? "" : root.info.symbol}.${subject}`)
  return jsonQueuePart(emitter, kind, info, value, part, name, tag)
}

/** The row a function written here answers; `extra` is what it takes past the decoder and the writer. */
const tableRow = (emitter: Emitter, part: JsonPart, name: string, extra: string): string => {
  const writer = jsonObjectType(writerOf(emitter, part))
  return emitter.fn.emitValue(`call i32 @${name}(${jsonObjectType(part.receiver)} %r, ${writer} %w${extra})`)
}

/** The row of the function of `kind` that `tableRequest` asks for. */
const rowOf = (
  emitter: Emitter,
  part: JsonPart,
  kind: i32,
  info: StructInfo | null,
  value: JsonField | null,
  subject: string
): string => tableRow(emitter, part, tableRequest(emitter, part, kind, info, value, subject, ""), "")

const listSubject = (emitter: Emitter, f: JsonField): string => {
  let subject = ""
  if (f.kind === JSON_FIELD_ARRAY) {
    subject = emitter.table.typeName(f.scalar)
  } else if (f.kind === JSON_FIELD_CLASS_ARRAY) {
    subject = jsonValueClass(emitter, f).symbol
  } else if (f.kind === JSON_FIELD_ENUM_ARRAY) {
    subject = `enum.${emitter.table.nameOf(f.enumType)}`
  } else {
    subject = jsonUnionSubject(f)
  }
  // An empty list is row 0 only where nothing else has to be told from it.
  return f.nullable ? `${subject}.null` : subject
}

// ---- Words --------------------------------------------------------------------------------

const splitWords = (emitter: Emitter, bits: string, value: string): JsonWords => {
  const fn = emitter.fn
  const low = fn.emitValue(`trunc i64 ${bits} to i32`)
  const high = fn.emitValue(`lshr i64 ${bits}, 32`)
  return new JsonWords(low, fn.emitValue(`trunc i64 ${high} to i32`), value)
}

const scalarWords = (emitter: Emitter, type: i32, value: string): JsonWords => {
  if (type === T_BOOL) {
    return new JsonWords("", "", value)
  }
  if (type === T_F64) {
    return splitWords(emitter, emitter.fn.emitValue(`bitcast double ${value} to i64`), value)
  }
  if (type === T_I64 || type === T_U64) {
    return splitWords(emitter, value, value)
  }
  return new JsonWords(value, "", value)
}

const zeroWords = (emitter: Emitter, f: JsonField): JsonWords => {
  if (isBit(f)) {
    return new JsonWords("", "", "false")
  }
  return new JsonWords("0", tableWords(emitter, f) === 2 ? "0" : "", "")
}

const writerField = (emitter: Emitter, part: JsonPart, name: string): string => {
  const writer = writerOf(emitter, part)
  const field = writer.field(name)
  if (field === null) {
    jsonFail(emitter, `\`${writer.name}\` has no \`${name}\``)
    return "0"
  }
  return loadField(emitter, writer, "%w", field)
}

/**
 * Read a text through `method`, which leaves its two words in the writer: the
 * writer's own, or the coerce decoder's where it has one that converts.
 */
const spanWords = (emitter: Emitter, part: JsonPart, method: string): JsonWords => {
  if (part.receiver.method(method) !== null) {
    decoderCall(emitter, part, method, [`${jsonObjectType(writerOf(emitter, part))} %w`])
  } else {
    jsonTableCall(emitter, part, method, [jsonStrictDecoder(emitter, part)])
  }
  const at = writerField(emitter, part, "spanAt")
  return new JsonWords(at, writerField(emitter, part, "spanWord"), "")
}

const storeWords = (
  emitter: Emitter,
  part: JsonPart,
  row: string,
  slot: JsonTableSlot,
  w: JsonWords
): void => {
  const fn = emitter.fn
  if (slot.mask === 0 && slot.words === 0) {
    return
  }
  const at = fn.emitValue(`add i32 ${row}, ${slot.at}`)
  if (slot.mask !== 0) {
    jsonTableCall(emitter, part, "flag", [`i32 ${at}`, `i32 ${slot.mask}`, `i1 ${w.value}`])
    return
  }
  jsonTableCall(emitter, part, "set", [`i32 ${at}`, `i32 ${w.a}`])
  if (slot.words === 2) {
    const next = fn.emitValue(`add i32 ${row}, ${slot.at + 1}`)
    jsonTableCall(emitter, part, "set", [`i32 ${next}`, `i32 ${w.b}`])
  }
}

/** A list's item or a map's value, on the writer's scratch stack until the list or the map closes. */
const pushWords = (emitter: Emitter, part: JsonPart, w: JsonWords): void => {
  if (w.a.length === 0) {
    const word = emitter.fn.emitValue(`zext i1 ${w.value} to i32`)
    jsonTableCall(emitter, part, "push", [`i32 ${word}`])
    return
  }
  jsonTableCall(emitter, part, "push", [`i32 ${w.a}`])
  if (w.b.length > 0) {
    jsonTableCall(emitter, part, "push", [`i32 ${w.b}`])
  }
}

// ---- Reading one value --------------------------------------------------------------------

/** The index of the member a numeric enum's `read` is the value of. */
const emitMemberIndex = (emitter: Emitter, f: JsonField, read: string): string => {
  const fn = emitter.fn
  const members = emitter.program.enumNamed(emitter.table.nameOf(f.enumType))
  if (members === null || members.isString) {
    return read
  }
  const values = members.memberValues
  let inOrder = true
  let i = 0
  for (const v of values) {
    inOrder = inOrder && v === i
    i = i + 1
  }
  if (inOrder) {
    return read
  }
  const found = fn.newBlock("json.index")
  const blocks: IRBlock[] = []
  const cases: string[] = []
  const incoming: string[] = []
  i = 0
  for (const v of values) {
    if (values.indexOf(v) === i) {
      const block = fn.newBlock("json.nth")
      blocks.push(block)
      cases.push(`i32 ${v}, label %${block.label}`)
      incoming.push(`[ ${i}, %${block.label} ]`)
    }
    i = i + 1
  }
  // The read has checked that the value is a member's, so the default is never taken.
  const first = blocks.length > 0 ? blocks[0].label : found.label
  fn.emit(`switch i32 ${read}, label %${first} [ ${cases.join(" ")} ]`)
  for (const block of blocks) {
    fn.placeBlock(block)
    fn.emit(`br label %${found.label}`)
  }
  fn.placeBlock(found)
  return fn.emitValue(`phi i32 ${incoming.join(", ")}`)
}

const enumWords = (emitter: Emitter, part: JsonPart, f: JsonField, raw: boolean): JsonWords => {
  const fn = emitter.fn
  const member = fn.newBlock("json.member")
  const other = fn.newBlock("json.other")
  const failed = fn.newBlock("json.failed")
  const stored = fn.newBlock("json.stored")
  const read = emitJsonEnumRead(emitter, part, f, member, other.label, failed.label)
  const index = emitMemberIndex(emitter, f, read)
  const edge = fn.currentBlock().label
  fn.emit(`br label %${stored.label}`)
  fn.placeBlock(other)
  decoderCall(emitter, part, "wrongType", [])
  fn.emit(`br label %${stored.label}`)
  fn.placeBlock(failed)
  fn.emit(`br label %${stored.label}`)
  fn.placeBlock(stored)
  const none = `[ 0, %${other.label} ], [ 0, %${failed.label} ]`
  const word = fn.emitValue(`phi i32 [ ${index}, %${edge} ], ${none}`)
  return new JsonWords(word, "", raw ? fn.emitValue(`phi i32 [ ${read}, %${edge} ], ${none}`) : "")
}

/** Read a value of `f` that is not `null`: the switch over every kind but those with no `null` to take. */
const tablePresent = (emitter: Emitter, part: JsonPart, f: JsonField): JsonWords => {
  switch (f.kind) {
    case JSON_FIELD_SCALAR:
      return spanWords(emitter, part, "stringSpan")
    case JSON_FIELD_CLASS: {
      const cls = jsonValueClass(emitter, f)
      if (isTextClass(f)) {
        return spanWords(emitter, part, cls.jsonRaw ? "rawSpan" : "numberSpan")
      }
      return new JsonWords(rowOf(emitter, part, PART_TABLE, cls, null, cls.symbol), "", "")
    }
    case JSON_FIELD_ARRAY:
    case JSON_FIELD_CLASS_ARRAY:
    case JSON_FIELD_ENUM_ARRAY:
    case JSON_FIELD_UNION_ARRAY: {
      return new JsonWords(rowOf(emitter, part, PART_TABLE_LIST, null, f, listSubject(emitter, f)), "", "")
    }
    case JSON_FIELD_MAP: {
      const map = jsonValueMap(emitter, f)
      return new JsonWords(rowOf(emitter, part, PART_TABLE_MAP, map, f, map.symbol), "", "")
    }
    case JSON_FIELD_UNION: {
      return new JsonWords(rowOf(emitter, part, PART_TABLE_UNION, null, f, jsonUnionSubject(f)), "", "")
    }
    default:
      jsonFail(emitter, "a field of a kind a JSON table has no row for")
      return new JsonWords("0", "", "")
  }
}

/** Read one value. `owner` is the class it is a field of, which a tag's text comes from. */
const tableValue = (
  emitter: Emitter,
  part: JsonPart,
  owner: StructInfo | null,
  f: JsonField,
  raw: boolean
): JsonWords => {
  const fn = emitter.fn
  if (f.kind === JSON_FIELD_SCALAR && f.scalar !== T_STRING) {
    return scalarWords(emitter, f.scalar, decoderCall(emitter, part, jsonScalarMethod(f.scalar), []))
  }
  if (f.kind === JSON_FIELD_ENUM) {
    return enumWords(emitter, part, f, raw)
  }
  const field = f.field
  if (f.kind === JSON_FIELD_TAG && owner !== null && field !== null) {
    const tag = emitter.stringConstant(jsonWireTag(emitter.table, owner, field))
    decoderCall(emitter, part, "tagValue", [`i8* ${tag}`])
    return new JsonWords("", "", "")
  }
  if (!f.nullable) {
    return tablePresent(emitter, part, f)
  }
  const none = fn.newBlock("json.null")
  const some = fn.newBlock("json.value")
  const stored = fn.newBlock("json.stored")
  jsonBranch(emitter, decoderCall(emitter, part, "takeNull", []), none.label, some.label)
  fn.placeBlock(none)
  fn.emit(`br label %${stored.label}`)
  fn.placeBlock(some)
  const w = tablePresent(emitter, part, f)
  const edge = fn.currentBlock().label
  fn.emit(`br label %${stored.label}`)
  fn.placeBlock(stored)
  const a = fn.emitValue(`phi i32 [ 0, %${none.label} ], [ ${w.a}, %${edge} ]`)
  if (w.b.length === 0) {
    return new JsonWords(a, "", "")
  }
  return new JsonWords(a, fn.emitValue(`phi i32 [ 0, %${none.label} ], [ ${w.b}, %${edge} ]`), "")
}

/** The writer's method that answers the list `f` is, for the keyword that compares a list's items. */
const listMethod = (f: JsonField): string => {
  if (f.kind !== JSON_FIELD_ARRAY) {
    return "listI32"
  }
  switch (f.scalar) {
    case T_STRING:
      return "listString"
    case T_BOOL:
      return "listBoolean"
    case T_I64:
      return "listI64"
    case T_U64:
      return "listU64"
    case T_U32:
      return "listU32"
    default:
      return "listI32"
  }
}

/** The value the keywords of `field` are checked against, made only for a field that has one that looks at it. */
const constrainedValue = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  field: FieldInfo,
  w: JsonWords
): string => {
  if (f.kind === JSON_FIELD_SCALAR && f.scalar === T_STRING) {
    return jsonTableCall(emitter, part, "text", [`i32 ${w.a}`, `i32 ${w.b}`])
  }
  if (f.kind === JSON_FIELD_CLASS) {
    return jsonTableCall(emitter, part, "numberAt", [`i32 ${w.a}`, `i32 ${w.b}`])
  }
  if (jsonIsArrayField(f)) {
    for (const c of field.jsonConstraints) {
      if (c.keyword === JSON_KEYWORD_UNIQUE_ITEMS) {
        return jsonTableCall(emitter, part, listMethod(f), [`i32 ${w.a}`])
      }
    }
    return ""
  }
  return w.value
}

/** Read a field and check its keywords, as `emitJsonDecodeField` does for an object's. */
const tableField = (emitter: Emitter, part: JsonPart, owner: StructInfo, f: JsonField): JsonWords => {
  const field = f.field
  if (field === null || field.jsonConstraints.length === 0) {
    return tableValue(emitter, part, owner, f, false)
  }
  const fn = emitter.fn
  const listed = f.kind === JSON_FIELD_MAP || jsonIsArrayField(f)
  const at = listed ? decoderCall(emitter, part, "valueAt", []) : ""
  const w = tableValue(emitter, part, owner, f, true)
  const checks = fn.newBlock("json.check")
  const done = fn.newBlock("json.checked")
  const fits = fn.newBlock("json.fits")
  jsonBranch(emitter, jsonDecoderOk(emitter, part), fits.label, done.label)
  fn.placeBlock(fits)
  // Past its limit the table's rows are not the input's: a list there has no count to check.
  jsonBranch(emitter, writerField(emitter, part, "full"), done.label, checks.label)
  fn.placeBlock(checks)
  if (f.nullable) {
    const present = fn.newBlock("json.present")
    jsonBranch(emitter, fn.emitValue(`icmp eq i32 ${w.a}, 0`), done.label, present.label)
    fn.placeBlock(present)
  }
  const value = constrainedValue(emitter, part, f, field, w)
  const row = listed ? w.a : ""
  emitJsonChecks(emitter, part, f, field, value, emitter.table.stripNull(field.type), at, row)
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  return w
}

// ---- Defaults -----------------------------------------------------------------------------

/** The words of a default written as a literal. */
const literalWords = (emitter: Emitter, part: JsonPart, f: JsonField, field: FieldInfo): JsonWords => {
  const init = field.initializer
  if (init === null || init.kind === NodeKind.Null) {
    return zeroWords(emitter, f)
  }
  if (f.kind === JSON_FIELD_ENUM) {
    const members = emitter.program.enumNamed(emitter.table.nameOf(f.enumType))
    if (members === null || members.isString) {
      return new JsonWords(`${field.initializerValue}`, "", "")
    }
    return new JsonWords(`${members.memberValues.indexOf(field.initializerValue)}`, "", "")
  }
  if (f.kind === JSON_FIELD_SCALAR && f.scalar === T_STRING) {
    return jsonTableText(f) === null
      ? zeroWords(emitter, f)
      : new JsonWords(`${textNumber(emitter, part, field)}`, "-1", "")
  }
  return scalarWords(emitter, f.scalar, initializerValue(emitter, field))
}

/**
 * The words of `field`'s default. `giveUp` is for a field a coerce class could
 * not read or did not find, where a nullable one with no literal default is
 * `null`, as in `emitJsonDefault`.
 */
const tableDefault = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  field: FieldInfo,
  giveUp: boolean
): JsonWords => {
  const init = field.initializer
  if (f.kind === JSON_FIELD_TAG) {
    return new JsonWords("", "", "")
  }
  if (init !== null && init.kind !== NodeKind.Array && init.kind !== NodeKind.New) {
    return literalWords(emitter, part, f, field)
  }
  if (giveUp && f.nullable) {
    return zeroWords(emitter, f)
  }
  if (jsonIsArrayField(f)) {
    if (!f.nullable) {
      return new JsonWords("0", "", "")
    }
    const base = jsonTableCall(emitter, part, "mark", [])
    return new JsonWords(
      jsonTableCall(emitter, part, "closeList", [`i32 ${base}`, "i1 false", "i1 true"]),
      "",
      ""
    )
  }
  if (f.kind === JSON_FIELD_MAP) {
    return new JsonWords("1", "", "")
  }
  if (f.kind === JSON_FIELD_CLASS) {
    if (isTextClass(f)) {
      return new JsonWords(`${textNumber(emitter, part, field)}`, "-1", "")
    }
    const cls = jsonValueClass(emitter, f)
    return new JsonWords(rowOf(emitter, part, PART_TABLE_NEW, cls, null, cls.symbol), "", "")
  }
  if (f.kind === JSON_FIELD_UNION) {
    const made = field.initNew
    let index = 0
    for (const variant of f.variants) {
      if (made !== null && variant === made) {
        const record = rowOf(emitter, part, PART_TABLE_NEW, variant, null, variant.symbol)
        return new JsonWords(unionRow(emitter, part, index, record), "", "")
      }
      index = index + 1
    }
    jsonFail(emitter, `the default of \`${field.name}\` is no variant`)
  }
  return zeroWords(emitter, f)
}

const unionRow = (emitter: Emitter, part: JsonPart, index: i32, record: string): string => {
  const row = jsonTableCall(emitter, part, "alloc", ["i32 2"])
  jsonTableCall(emitter, part, "set", [`i32 ${row}`, `i32 ${index}`])
  const next = emitter.fn.emitValue(`add i32 ${row}, 1`)
  jsonTableCall(emitter, part, "set", [`i32 ${next}`, `i32 ${record}`])
  return row
}

// ---- The bodies ---------------------------------------------------------------------------

/** A class's record with nothing read into it: what `new C()` is. */
const emitTableNewBody = (emitter: Emitter, part: JsonPart): void => {
  const info = jsonPartInfo(emitter, part)
  const layout = tableLayout(emitter, info)
  const row = jsonTableCall(emitter, part, "alloc", [`i32 ${layout.size}`])
  for (const slot of layout.slots) {
    storeWords(emitter, part, row, slot, tableDefault(emitter, part, slot.f, slot.field, false))
  }
  emitter.fn.emit(`ret i32 ${row}`)
}

/** An unwrapped variant: its one field's value alone, with no object around it. */
const emitTableUnwrapBody = (emitter: Emitter, part: JsonPart, info: StructInfo): void => {
  const layout = tableLayout(emitter, info)
  const row = jsonTableCall(emitter, part, "alloc", [`i32 ${layout.size}`])
  for (const slot of layout.slots) {
    if (jsonOnWire(info, slot.field)) {
      storeWords(emitter, part, row, slot, tableField(emitter, part, info, slot.f))
    }
  }
  emitter.fn.emit(`ret i32 ${row}`)
}

/** Keep the key just read, whose field the class does not have, with its value's text in the rest map. */
const emitTableRestKey = (
  emitter: Emitter,
  part: JsonPart,
  map: string,
  base: string,
  duplicate: string,
  loop: string
): void => {
  const fn = emitter.fn
  const key = spanWords(emitter, part, "textSpan")
  const fresh = fn.newBlock("json.rest.new")
  const room = fn.newBlock("json.rest.room")
  const has = jsonTableCall(emitter, part, "hasKey", [`i32 ${map}`, `i32 ${key.a}`, `i32 ${key.b}`])
  jsonBranch(emitter, has, duplicate, fresh.label)
  fn.placeBlock(fresh)
  jsonBranch(emitter, decoderCall(emitter, part, "mapRoom", []), room.label, loop)
  fn.placeBlock(room)
  const text = spanWords(emitter, part, "rawSpan")
  // A value reading stopped inside has no span: the words are still the key's.
  const whole = fn.newBlock("json.rest.whole")
  const lost = fn.newBlock("json.rest.lost")
  jsonBranch(emitter, jsonDecoderOk(emitter, part), whole.label, lost.label)
  fn.placeBlock(lost)
  jsonTableCall(emitter, part, "restLost", [`i32 ${base}`, `i32 ${key.a}`, `i32 ${key.b}`])
  fn.emit(`br label %${loop}`)
  fn.placeBlock(whole)
  jsonTableCall(emitter, part, "entry", [`i32 ${map}`, `i32 ${key.a}`, `i32 ${key.b}`])
  pushWords(emitter, part, text)
  fn.emit(`br label %${loop}`)
}

/**
 * A class's record. Every field is written once, by its key's block or by the
 * check at the end, so a default is only ever written for a field that was
 * missing or given up on; a decoding that fails leaves the header's root 0.
 */
const emitTableRecordBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const info = jsonPartInfo(emitter, part)
  if (info.jsonUnwrap.length > 0) {
    emitTableUnwrapBody(emitter, part, info)
    return
  }
  const coerce = part.receiver.name === JSON_COERCE_DECODER
  const layout = tableLayout(emitter, info)
  const row = jsonTableCall(emitter, part, "alloc", [`i32 ${layout.size}`])

  const slots: JsonTableSlot[] = []
  const seen: string[] = []
  const names: string[] = []
  const targets: string[] = []
  const blocks: IRBlock[] = []
  for (const slot of layout.slots) {
    const field = slot.field
    if (jsonOnWire(info, field)) {
      const given = fn.emitAlloca("seen", "i1", 1)
      const tag = part.tag.length > 0 && field.name === part.tag
      fn.emit(`store i1 ${tag ? "%first" : "false"}, i1* ${given}, align 1`)
      slots.push(slot)
      seen.push(given)
      names.push(field.wireName)
    }
  }
  const loop = fn.newBlock("json.loop")
  const keyed = fn.newBlock("json.key")
  const unknown = fn.newBlock("json.unknown")
  const check = fn.newBlock("json.check")
  const duplicate = fn.newBlock("json.duplicate")
  const done = fn.newBlock("json.done")

  const restField: FieldInfo | null = info.jsonRest.length === 0 ? null : info.field(info.jsonRest)
  let restMap = ""
  let restBase = ""
  if (restField !== null) {
    restMap = jsonTableCall(emitter, part, "openMap", [])
    restBase = jsonTableCall(emitter, part, "mark", [])
  }

  if (part.kind === PART_TABLE_IN) {
    fn.emit(`br label %${loop.label}`)
  } else if (coerce) {
    const mark = decoderCall(emitter, part, "coerceMark", [])
    const notObject = fn.newBlock("json.notobject")
    jsonBranch(emitter, decoderCall(emitter, part, "beginObject", []), loop.label, notObject.label)
    fn.placeBlock(notObject)
    decoderCall(emitter, part, "coerceRecover", [`i32 ${mark}`])
    for (const slot of slots) {
      storeWords(emitter, part, row, slot, tableDefault(emitter, part, slot.f, slot.field, true))
    }
    fn.emit(`br label %${done.label}`)
  } else {
    jsonBranch(emitter, decoderCall(emitter, part, "beginObject", []), loop.label, done.label)
  }

  fn.placeBlock(loop)
  jsonBranch(emitter, decoderCall(emitter, part, "nextField", []), keyed.label, check.label)
  fn.placeBlock(keyed)
  while (blocks.length < slots.length) {
    const block = fn.newBlock("json.field")
    blocks.push(block)
    targets.push(block.label)
  }
  emitJsonDispatch(emitter, part, new JsonDispatch(names, targets, unknown.label))

  let i = 0
  while (i < slots.length && i < blocks.length && i < seen.length) {
    // All read before any call, which ends what the loop's test proved.
    const slot = slots[i]
    const block = blocks[i]
    const flag = seen[i]
    i = i + 1
    fn.placeBlock(block)
    const take = fn.newBlock("json.take")
    jsonBranch(emitter, fn.emitValue(`load i1, i1* ${flag}, align 1`), duplicate.label, take.label)
    fn.placeBlock(take)
    fn.emit(`store i1 true, i1* ${flag}, align 1`)
    if (!coerce) {
      storeWords(emitter, part, row, slot, tableField(emitter, part, info, slot.f))
      fn.emit(`br label %${loop.label}`)
    } else {
      const mark = decoderCall(emitter, part, "coerceMark", [])
      const w = tableField(emitter, part, info, slot.f)
      const keep = fn.newBlock("json.keep")
      const repair = fn.newBlock("json.repair")
      const kept = decoderCall(emitter, part, "coerceRecover", [`i32 ${mark}`])
      jsonBranch(emitter, kept, keep.label, repair.label)
      fn.placeBlock(keep)
      storeWords(emitter, part, row, slot, w)
      fn.emit(`br label %${loop.label}`)
      fn.placeBlock(repair)
      storeWords(emitter, part, row, slot, tableDefault(emitter, part, slot.f, slot.field, true))
      fn.emit(`br label %${loop.label}`)
    }
  }

  fn.placeBlock(unknown)
  if (restField !== null) {
    emitTableRestKey(emitter, part, restMap, restBase, duplicate.label, loop.label)
  } else {
    const policy = jsonUnknownPolicy(info)
    if (coerce) {
      decoderCall(emitter, part, "unknownFieldAs", ["i1 true"])
    } else if (policy === JsonUnknown.Decoder) {
      decoderCall(emitter, part, "unknownField", [])
    } else {
      decoderCall(emitter, part, "unknownFieldAs", [`i1 ${policy === JsonUnknown.Ignore}`])
    }
    fn.emit(`br label %${loop.label}`)
  }

  fn.placeBlock(duplicate)
  decoderCall(emitter, part, coerce ? "coerceDuplicate" : "duplicateField", [])
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(check)
  const missing = fn.newBlock("json.missing")
  i = 0
  while (i < slots.length && i < seen.length) {
    const slot = slots[i]
    const flag = seen[i]
    i = i + 1
    const field = slot.field
    const next = fn.newBlock("json.given")
    const given = fn.emitValue(`load i1, i1* ${flag}, align 1`)
    const presence = field.jsonPresence
    const bit: JsonTableSlot | null = presence === null ? null : jsonTableSlotOf(layout, presence)
    if (bit !== null) {
      storeWords(emitter, part, row, bit, new JsonWords("", "", given))
    }
    if (field.jsonOptional || coerce) {
      const absent = fn.newBlock("json.default")
      jsonBranch(emitter, given, next.label, absent.label)
      fn.placeBlock(absent)
      if (!field.jsonOptional) {
        decoderCall(emitter, part, "coerceMissing", [])
      }
      storeWords(emitter, part, row, slot, tableDefault(emitter, part, slot.f, field, !field.jsonOptional))
      fn.emit(`br label %${next.label}`)
    } else {
      jsonBranch(emitter, given, next.label, missing.label)
    }
    fn.placeBlock(next)
  }
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(missing)
  decoderCall(emitter, part, "missingField", [])
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
  if (restField !== null) {
    const rest = jsonTableCall(emitter, part, "closeMap", [`i32 ${restBase}`, "i32 4"])
    const slot = jsonTableSlotOf(layout, restField)
    if (slot !== null) {
      storeWords(emitter, part, row, slot, new JsonWords(rest, "", ""))
    }
  }
  fn.emit(`ret i32 ${row}`)
}

/** What one item of the list `f` is. */
const itemOf = (f: JsonField): JsonField => {
  let kind = JSON_FIELD_SCALAR
  if (f.kind === JSON_FIELD_CLASS_ARRAY) {
    kind = JSON_FIELD_CLASS
  } else if (f.kind === JSON_FIELD_ENUM_ARRAY) {
    kind = JSON_FIELD_ENUM
  } else if (f.kind === JSON_FIELD_UNION_ARRAY) {
    kind = JSON_FIELD_UNION
  }
  const item = new JsonField(null, f.type, kind, false)
  item.scalar = f.scalar
  item.cls = f.cls
  item.enumType = f.enumType
  item.union = f.union
  item.variants = f.variants
  return item
}

/** A list: its items wait on the scratch stack, since an item's own rows are written before it closes. */
const emitTableListBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const f = jsonPartValue(emitter, part)
  const item = itemOf(f)
  const open = fn.newBlock("json.open")
  const none = fn.newBlock("json.none")
  const loop = fn.newBlock("json.loop")
  const element = fn.newBlock("json.element")
  const done = fn.newBlock("json.done")
  jsonBranch(emitter, decoderCall(emitter, part, "beginArray", []), open.label, none.label)
  fn.placeBlock(none)
  fn.emit("ret i32 0")
  fn.placeBlock(open)
  const base = jsonTableCall(emitter, part, "mark", [])
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(loop)
  jsonBranch(emitter, decoderCall(emitter, part, "nextElement", []), element.label, done.label)
  fn.placeBlock(element)
  pushWords(emitter, part, tableValue(emitter, part, null, item, false))
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(done)
  const pairs = tableWords(emitter, item) === 2
  const row = jsonTableCall(emitter, part, "closeList", [`i32 ${base}`, `i1 ${pairs}`, `i1 ${f.nullable}`])
  fn.emit(`ret i32 ${row}`)
}

const emitTableMapBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const value = jsonMapValue(emitter, jsonPartValue(emitter, part))
  const open = fn.newBlock("json.open")
  const none = fn.newBlock("json.none")
  const loop = fn.newBlock("json.loop")
  const keyed = fn.newBlock("json.key")
  const room = fn.newBlock("json.room")
  const again = fn.newBlock("json.duplicate")
  const fresh = fn.newBlock("json.new")
  const done = fn.newBlock("json.done")
  jsonBranch(emitter, decoderCall(emitter, part, "beginObject", []), open.label, none.label)
  fn.placeBlock(none)
  fn.emit("ret i32 1")
  fn.placeBlock(open)
  const map = jsonTableCall(emitter, part, "openMap", [])
  const base = jsonTableCall(emitter, part, "mark", [])
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(loop)
  jsonBranch(emitter, decoderCall(emitter, part, "nextField", []), keyed.label, done.label)
  fn.placeBlock(keyed)
  jsonBranch(emitter, decoderCall(emitter, part, "mapRoom", []), room.label, loop.label)
  fn.placeBlock(room)
  // The key's words are loaded here, before its value's take their place in the writer.
  const key = spanWords(emitter, part, "textSpan")
  const at = [`i32 ${map}`, `i32 ${key.a}`, `i32 ${key.b}`]
  jsonBranch(emitter, jsonTableCall(emitter, part, "hasKey", at), again.label, fresh.label)
  fn.placeBlock(again)
  decoderCall(emitter, part, "duplicateField", [])
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(fresh)
  // Kept even when the value failed: its key may be one the map already has, which comes first.
  const w = tableValue(emitter, part, null, value, false)
  jsonTableCall(emitter, part, "entry", at)
  pushWords(emitter, part, w)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(done)
  const width = tableWords(emitter, value) + 2
  fn.emit(`ret i32 ${jsonTableCall(emitter, part, "closeMap", [`i32 ${base}`, `i32 ${width}`])}`)
}

const emitTableUnionBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const f = jsonPartValue(emitter, part)
  const variants = f.variants
  const unwrapped = variants.length > 0 && variants[0].jsonUnwrap.length > 0
  const tagName = emitter.table.tagNameOf(f.union)
  const blocks: IRBlock[] = []
  const targets: string[] = []
  const failed = fn.newBlock("json.failed")
  let start = ""
  while (blocks.length < variants.length) {
    const block = fn.newBlock("json.variant")
    blocks.push(block)
    targets.push(block.label)
  }
  if (unwrapped) {
    const cases: string[] = []
    let mask = 0
    let n = 0
    while (n < variants.length && n < targets.length) {
      const info = variants[n]
      const target = targets[n]
      n = n + 1
      const kind = jsonUnwrapKind(emitter.program, emitter.table, info)
      if (kind <= 0 || kind > 5) {
        jsonFail(emitter, `\`${info.name}\` is no one JSON kind`)
        return
      }
      mask = mask | (1 << kind)
      cases.push(`i32 ${kind}, label %${target}`)
    }
    const kind = decoderCall(emitter, part, "unionKind", [`i32 ${mask}`])
    fn.emit(`switch i32 ${kind}, label %${failed.label} [ ${cases.join(" ")} ]`)
  } else {
    const wires: string[] = []
    let key = ""
    for (const info of variants) {
      const field = info.field(tagName)
      if (field === null) {
        jsonFail(emitter, `\`${info.name}\` has no tag \`${tagName}\``)
        return
      }
      if (key.length === 0) {
        key = field.wireName
      }
      wires.push(jsonWireTag(emitter.table, info, field))
    }
    const dispatch = fn.newBlock("json.tag")
    const unknown = fn.newBlock("json.unknown")
    start = decoderCall(emitter, part, "unionTag", [`i8* ${emitter.stringConstant(key)}`])
    jsonBranch(emitter, fn.emitValue(`icmp sge i32 ${start}, -1`), dispatch.label, failed.label)
    fn.placeBlock(dispatch)
    emitJsonDispatch(emitter, part, new JsonDispatch(wires, targets, unknown.label))
    fn.placeBlock(unknown)
    decoderCall(emitter, part, "unknownTag", [])
    fn.emit(`br label %${failed.label}`)
  }
  let k = 0
  while (k < variants.length && k < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const info = variants[k]
    const block = blocks[k]
    const index = k
    k = k + 1
    fn.placeBlock(block)
    let record = ""
    if (unwrapped) {
      record = rowOf(emitter, part, PART_TABLE, info, null, info.symbol)
    } else {
      const first = decoderCall(emitter, part, "enterUnion", [`i32 ${start}`])
      const subject = `${info.symbol}.${tagName}`
      const name = tableRequest(emitter, part, PART_TABLE_IN, info, null, subject, tagName)
      record = tableRow(emitter, part, name, `, i1 ${first}`)
    }
    fn.emit(`ret i32 ${unionRow(emitter, part, index, record)}`)
  }
  fn.placeBlock(failed)
  fn.emit("ret i32 0")
}

/** Write one function of a table's decoding. */
export const emitTablePart = (emitter: Emitter, part: JsonPart): IRFunction => {
  const params: IRParam[] = [
    new IRParam("r", jsonObjectType(part.receiver), []),
    new IRParam("w", jsonObjectType(writerOf(emitter, part)), []),
  ]
  if (part.kind === PART_TABLE_IN) {
    params.push(new IRParam("first", "i1", []))
  }
  emitter.fn = new IRFunction(part.name, params, "i32")
  emitter.fn.linkage = "internal"
  switch (part.kind) {
    case PART_TABLE:
    case PART_TABLE_IN:
      emitTableRecordBody(emitter, part)
      break
    case PART_TABLE_LIST:
      emitTableListBody(emitter, part)
      break
    case PART_TABLE_MAP:
      emitTableMapBody(emitter, part)
      break
    case PART_TABLE_UNION:
      emitTableUnionBody(emitter, part)
      break
    default:
      emitTableNewBody(emitter, part)
      break
  }
  return emitter.fn
}

/**
 * A call of `jsonDecodeTable` or `jsonDecodeTableCoerce`. The decoding is a
 * loop that runs once, or twice when the first run's maps held a key twice:
 * the writer finds that as a map closes, and the second run stops where
 * `jsonDecode` would have.
 */
export const emitTableRoute = (
  emitter: Emitter,
  sig: FunctionSig,
  values: string[],
  from: JsonPart,
  info: StructInfo
): string => {
  const fn = emitter.fn
  const writer = jsonTableWriter(emitter.program, sig.paramTypes[1])
  const receiver = from.receiver
  if (writer === null || values.length !== 2) {
    jsonFail(emitter, `\`${sig.name}\` is not a call of \`jsonDecodeTable\``)
    return "0"
  }
  const [self, out] = values
  const table = structInfoOf(emitter, sig.paramTypes[1])
  const root = new JsonTableRoot(info, writer)
  const h = new JsonTableHash()
  hashClass(emitter, root, h, [], info)
  from.table = root

  if (info.jsonCoerce) {
    jsonCallMethod(emitter, receiver, "coerceBegin", self, [])
  }
  const inner = jsonInnerDecoder(emitter, receiver)
  let decoder = self
  let decoderInfo = receiver
  if (inner !== null) {
    decoder = loadField(emitter, receiver, self, inner.field)
    decoderInfo = inner.info
  }
  const tok = decoderInfo.field("tok")
  const tokInfo: StructInfo | null = tok === null ? null : structInfoOf(emitter, tok.type)
  const endField: FieldInfo | null = tokInfo?.field("end") ?? null
  if (tok === null || tokInfo === null || endField === null) {
    jsonFail(emitter, "the decoder's tokenizer has no `end`")
    return "0"
  }
  const end = loadField(emitter, tokInfo, loadField(emitter, decoderInfo, decoder, tok), endField)
  const w = jsonCallMethod(emitter, table, "begin", out, [
    `${jsonObjectType(decoderInfo)} ${decoder}`,
    `i32 ${end}`,
  ])

  const run = fn.newBlock("json.run")
  const sealed = fn.newBlock("json.seal")
  const name = tableRequest(emitter, from, PART_TABLE, info, null, info.symbol, "")
  const reader = `${jsonObjectType(receiver)} ${self}`
  fn.emit(`br label %${run.label}`)
  fn.placeBlock(run)
  const row = fn.emitValue(`call i32 @${name}(${reader}, ${jsonObjectType(writer)} ${w})`)
  const again = jsonCallMethod(emitter, writer, info.jsonCoerce ? "againCoerce" : "again", w, [reader])
  jsonBranch(emitter, again, run.label, sealed.label)
  fn.placeBlock(sealed)
  const code = jsonCallMethod(emitter, writer, info.jsonCoerce ? "sealCoerce" : "seal", w, [
    reader,
    `i32 ${toI32(h.state)}`,
    `i32 ${row}`,
  ])
  jsonCallMethod(emitter, table, "take", out, [])
  return code
}
