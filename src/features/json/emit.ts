// Typed JSON, the emitter's half: every call of `jsonDecode` or `jsonEncode`
// from `nish/json-typed` is lowered in place, to a call of a function written
// here from the fields of the class the call binds `T` to.
//
// The functions are this module's own, `internal`, and written once per
// module for each class, array and `Map` a call reaches, after every function
// of the module (`emitJsonParts`): a nested class, an array's element class, a
// `| null` field's class and a map's values each get theirs, so the code
// recurses as the data does and the tokenizer's depth limit bounds the
// recursion. They have no node behind them, so nothing here reads a side
// table: the layout is the `StructInfo` the checker built, the fields' types
// are the ones it resolved, and which types can be written at all was its
// rule (`src/features/json/typed.ts`), so a value that is none of them here is an
// internal error.
//
// What one class's decoding is, written out for fields `id`, `name` and `age`:
//
//     if (d.beginObject()) {
//       while (d.nextField()) {
//         switch (d.keyLength()) {
//           case 2: if (d.keyIs("id")) goto id; else goto unknown
//           case 4: if (d.keyIs("name")) goto name; else goto unknown
//           case 3: if (d.keyIs("age")) goto age; else goto unknown
//           default: goto unknown
//         }
//         id:   if (seen.id) d.duplicateField() else { seen.id = true; out.id = d.i32() }
//         name: ... out.name = d.string(out.name)
//         age:  ...
//         unknown: d.unknownField(), or d.unknownFieldAs(ignore) under `unknown`
//       }
//       if (!seen.id) d.missingField() else if (!seen.name) ... else if (!seen.age) ...
//     }
//
// A field's key is its name, or the one its class's `static readonly json`
// gives it (`FieldInfo.wireName`), and a field the options make optional
// stores its initializer where any other missing field calls `missingField`,
// or, with none, resets the default its constructor assigns in place
// (`emitJsonReset`). A class's `unknown` option passes its own answer to
// `unknownFieldAs` in place of the decoder's `ignoreUnknown`.
// A field the options record (`FieldInfo.jsonPresence`) has its `seen` flag
// stored into its presence field once the object closes, one `store i1` per
// recorded field and nothing for a class that records none; a presence field
// is off the wire (`jsonOffWire`), so neither route reads or writes it.
// So is a class's rest field (`StructInfo.jsonRest`): the decoding empties
// its map before the first key and keeps a key no field declares in it, read
// with `d.restRaw()`, instead of `unknownField`; the encoding walks the map
// after the fields, writing each entry with `jsonEncodeRaw(w, r)`.
// `JsonNumber` is not decoded field by field: its parts are one call of
// `d.number` and of `jsonEncodeNumber` (`emitJsonNumberBody`).
//
// The key's length picks the fields it can be, so a key is compared with the
// name of a field of its own length and no other. When three or more fields
// share a length, one byte of the key (`d.keyByte(at)`, at the position where
// their names differ most) narrows them further before `keyIs` compares the
// whole key: a byte no name has there is an unknown key at once, and a key
// with an escape answers `-1`, and is compared with every name of its length
// instead (`emitJsonDispatch`). A class of one or two fields, and one or two
// names of one length, are compared in turn with `keyIs` and no switch, which
// is no more calls: `if (d.keyIs("x")) goto x; else if (d.keyIs("y")) goto y;
// else goto unknown`.
//
// The encoding is `w.beginObject()`, `w.keyQuoted("id", "\"id\":")`
// (`emitJsonFieldKey`) and `w.i32(v.id)` per field in declaration order, then
// `w.endObject()`. This code only calls the decoder's and the writer's
// methods, and every error is theirs and sticky, so it has no error path of
// its own.
//
// The facts the attribute pass gives the instantiation are what this code may
// do (`markJsonRoute` in `src/analysis/attributes.ts`), and the functions themselves
// carry no attributes: LLVM infers what it can.

import { Emitter } from "../../codegen/emit"
import {
  emitElementAt,
  emitEmptyArray,
  emitPushValue,
  emitSetElementAt,
  loadLength,
  storeHeaderField,
} from "../../codegen/arrays"
import {
  emitNewWithoutArguments,
  initializerValue,
  loadField,
  storeField,
  structInfoOf,
} from "../../codegen/classes"
import { emitLibraryCopies, libraryReach, mapIntrinsicOf, noEntryOperand } from "../collections/emit"
import { unpackReturnedResult } from "../../codegen/result"
import { emitEnumStringOf } from "../../codegen/strings"
import { internalErrorFor } from "../../support/ice"
import { IRBlock, IRFunction, IRParam } from "../../codegen/ir"
import { NodeKind } from "../../syntax/nodes"
import { JsonTableRoot, emitTablePart, emitTableRoute, jsonTableCall } from "./table"
import {
  JsonUnknown,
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
  JsonField,
  jsonDecodeMethod,
  jsonEncodeHelper,
  jsonFieldOf,
  jsonOnWire,
  jsonRootsOf,
  jsonScalarMethod,
  jsonUnknownPolicy,
  jsonUnwrapKind,
  jsonWireTag,
  jsonConstraintOf,
  JSON_KEYWORD_CONST,
  JSON_KEYWORD_ENUM,
  JSON_KEYWORD_EXCLUSIVE_MINIMUM,
  JSON_KEYWORD_FORMAT,
  JSON_KEYWORD_MAXIMUM,
  JSON_KEYWORD_MAX_ITEMS,
  JSON_KEYWORD_MAX_LENGTH,
  JSON_KEYWORD_MAX_PROPERTIES,
  JSON_KEYWORD_MINIMUM,
  JSON_KEYWORD_MIN_ITEMS,
  JSON_KEYWORD_MIN_LENGTH,
  JSON_KEYWORD_MIN_PROPERTIES,
  JSON_KEYWORD_MULTIPLE_OF,
  JSON_KEYWORD_PATTERN,
  JSON_KEYWORD_UNIQUE_ITEMS,
  JSON_COERCE_DECODER,
  JSON_HELD_PATTERNS_KEEP,
  JSON_HELD_PATTERNS_READ,
} from "./typed"
import {
  CheckedProgram,
  FieldInfo,
  FunctionSig,
  JSON_DECODE,
  JSON_DECODE_TABLE,
  JsonConstraint,
  JSON_DECODE_UNION,
  MapCall,
  StructInfo,
  TemplateInfo,
} from "../../checker/program"
import { StringSet } from "../../support/map"
import { ARRAY_TYPE } from "../../codegen/runtime"
import { jsonQuote } from "../../support/strings"
import { T_F64, T_I32, T_STRING, T_VOID, UNION_TYPE, isUnsigned } from "../../checker/types"
import { numericConstant } from "../../codegen/ops"

/** What one written function is for. */
const PART_DECODE: i32 = 1
const PART_DECODE_ARRAY: i32 = 2
const PART_NEW: i32 = 3
const PART_ENCODE: i32 = 4
const PART_ENCODE_ARRAY: i32 = 5
const PART_DECODE_MAP: i32 = 6
const PART_ENCODE_MAP: i32 = 7
/** A union's object: its tag read, then its variant's fields; answers the object decoded into. */
const PART_DECODE_UNION: i32 = 8
/** A union's object: a `switch` on its tag to its variant's encoding. */
const PART_ENCODE_UNION: i32 = 9
/** A variant's fields, read after its union's tag: a class's decoding, its object already open. */
const PART_DECODE_IN: i32 = 10
/** A class's record in a JSON table, and a variant's after its union's tag (`table.ts` writes these six). */
export const PART_TABLE: i32 = 11
export const PART_TABLE_IN: i32 = 12
export const PART_TABLE_LIST: i32 = 13
export const PART_TABLE_MAP: i32 = 14
export const PART_TABLE_UNION: i32 = 15
/** The record a class has before anything is read into it. */
export const PART_TABLE_NEW: i32 = 16

/** The array header's LLVM type, as a value. */
const ARRAY_PTR: string = "%struct.nish_array*"

/** One function this module writes, queued until the module's own are emitted. */
export class JsonPart {
  kind: i32
  /** The class an object part reads or writes, or the `Map` a map part does; `null` for an array of enums. */
  info: StructInfo | null
  /** The value an array part's elements are, or a map part's values; `null` for an object part. */
  value: JsonField | null
  /** `JsonDecoder` for a decoding, `JsonWriter` for an encoding. */
  receiver: StructInfo
  /** `nish/json-typed`, whose encoding helpers an encoding calls by name. */
  home: CheckedProgram
  /** The symbol it is written under (`jsonPartName`). */
  name: string
  /** For a variant's fields read after its union's tag, the field that holds the tag; `""` for every other part. */
  tag: string = ""
  /** The root whose table this part writes; `null` for a part that reads or writes objects. */
  table: JsonTableRoot | null = null

  constructor(
    kind: i32,
    info: StructInfo | null,
    value: JsonField | null,
    receiver: StructInfo,
    home: CheckedProgram,
    name: string
  ) {
    this.kind = kind
    this.info = info
    this.value = value
    this.receiver = receiver
    this.home = home
    this.name = name
  }
}

/**
 * The symbol of a written function: a leading `.` no declared name can spell,
 * as the string constants have, then what it is for and the class, enum or map
 * it is for. `subject` is that name: a class's symbol, `enum.` and an enum's
 * symbol, a `Map` instance's, or `union.` and its variants' symbols joined by
 * `.`; a variant's fields read after its tag add the tag field's name to the
 * variant's, since a class may be a variant of two unions with different
 * tags. No declared name holds a `.`, so no two subjects are spelled alike.
 */
export const jsonPartName = (kind: i32, subject: string): string => {
  if (kind === PART_DECODE) {
    return `.json.decode.${subject}`
  }
  if (kind === PART_DECODE_ARRAY) {
    return `.json.decode.array.${subject}`
  }
  if (kind === PART_NEW) {
    return `.json.new.${subject}`
  }
  if (kind === PART_DECODE_MAP) {
    return `.json.decode.map.${subject}`
  }
  if (kind === PART_ENCODE_MAP) {
    return `.json.encode.map.${subject}`
  }
  if (kind === PART_DECODE_UNION) {
    return `.json.decode.union.${subject}`
  }
  if (kind === PART_ENCODE_UNION) {
    return `.json.encode.union.${subject}`
  }
  if (kind === PART_DECODE_IN) {
    return `.json.decode.in.${subject}`
  }
  if (kind === PART_TABLE) {
    return `.json.table.${subject}`
  }
  if (kind === PART_TABLE_IN) {
    return `.json.table.in.${subject}`
  }
  if (kind === PART_TABLE_LIST) {
    return `.json.table.list.${subject}`
  }
  if (kind === PART_TABLE_MAP) {
    return `.json.table.map.${subject}`
  }
  if (kind === PART_TABLE_UNION) {
    return `.json.table.union.${subject}`
  }
  if (kind === PART_TABLE_NEW) {
    return `.json.table.new.${subject}`
  }
  return kind === PART_ENCODE ? `.json.encode.${subject}` : `.json.encode.array.${subject}`
}

/** The symbol of the function for `kind` and `info` or `value`, queued the first time it is asked for. */
const jsonRequestPart = (
  emitter: Emitter,
  kind: i32,
  info: StructInfo | null,
  value: JsonField | null,
  from: JsonPart
): string => {
  // An enum's symbol may be a class's name too, in another module, and no
  // name can spell the `.` that keeps the two apart.
  let subject = ""
  if (info !== null) {
    subject = info.symbol
  } else if (value !== null && value.variants.length > 0) {
    subject = jsonUnionSubject(value)
  } else if (value !== null) {
    subject = `enum.${emitter.table.nameOf(value.enumType)}`
  }
  return jsonQueuePart(emitter, kind, info, value, from, jsonPartName(kind, subject), "")
}

/** `union.` and the variants' symbols, joined by `.`: what a union's parts are named for. */
export const jsonUnionSubject = (f: JsonField): string => {
  const names: string[] = []
  for (const variant of f.variants) {
    names.push(variant.symbol)
  }
  return `union.${names.join(".")}`
}

/** The symbol `name`, its part queued the first time it is asked for. */
export const jsonQueuePart = (
  emitter: Emitter,
  kind: i32,
  info: StructInfo | null,
  value: JsonField | null,
  from: JsonPart,
  name: string,
  tag: string
): string => {
  // An enum's or a union's part may be reached by a strict decode and a
  // coerced one in one module, and each reads through its own decoder.
  const symbol = from.receiver.name === JSON_COERCE_DECODER ? `${name}.coerce` : name
  if (emitter.jsonPartNames.add(symbol)) {
    const part = new JsonPart(kind, info, value, from.receiver, from.home, symbol)
    part.tag = tag
    part.table = from.table
    emitter.jsonParts.push(part)
  }
  return symbol
}

/** The symbol of the variant `info`'s fields read after its tag, the field `tag`, queued the first time. */
const jsonRequestIn = (emitter: Emitter, info: StructInfo, tag: string, from: JsonPart): string =>
  jsonQueuePart(
    emitter,
    PART_DECODE_IN,
    info,
    null,
    from,
    jsonPartName(PART_DECODE_IN, `${info.symbol}.${tag}`),
    tag
  )

export const jsonFail = (emitter: Emitter, message: string): void => {
  process.exit(internalErrorFor(`emitter: typed JSON: ${message}`, emitter.opts.json))
}

/** `%struct.<symbol>*`, the type an object of `info` is passed as. */
export const jsonObjectType = (info: StructInfo): string => `%struct.${info.symbol}*`

/** The `JsonDecoder` field `d` of `JsonCoerceDecoder`, and that decoder's class. */
class JsonInner {
  field: FieldInfo
  info: StructInfo
  constructor(field: FieldInfo, info: StructInfo) {
    this.field = field
    this.info = info
  }
}

/** The decoder `receiver` reads through, when it is `JsonCoerceDecoder`, or `null`. */
export const jsonInnerDecoder = (emitter: Emitter, receiver: StructInfo): JsonInner | null => {
  if (receiver.name !== JSON_COERCE_DECODER) {
    return null
  }
  const field = receiver.field("d")
  return field === null ? null : new JsonInner(field, structInfoOf(emitter, field.type))
}

/** `part`'s decoder as an operand: of a `JsonCoerceDecoder`, the `JsonDecoder` it reads through. */
export const jsonStrictDecoder = (emitter: Emitter, part: JsonPart): string => {
  const inner = jsonInnerDecoder(emitter, part.receiver)
  return inner === null
    ? `${jsonObjectType(part.receiver)} %r`
    : `${jsonObjectType(inner.info)} ${loadField(emitter, part.receiver, "%r", inner.field)}`
}

/**
 * A call of the method `name` of `receiver` on `self` with `args` already
 * typed (`<type> <value>`), answering its value, or `"void"`. A method that
 * returns a string the call may keep is bracketed by the reclaim, so the bytes
 * the decoder made the string from are given back (`Emitter.beginReclaim`).
 */
export const jsonCallMethod = (
  emitter: Emitter,
  receiver: StructInfo,
  name: string,
  self: string,
  args: string[]
): string => {
  const sig = receiver.method(name)
  if (sig === null) {
    // `JsonCoerceDecoder` reads through the `JsonDecoder` it holds as `d`.
    const inner = jsonInnerDecoder(emitter, receiver)
    if (inner !== null) {
      return jsonCallMethod(emitter, inner.info, name, loadField(emitter, receiver, self, inner.field), args)
    }
    jsonFail(emitter, `\`${receiver.name}\` has no method \`${name}\``)
    return "void"
  }
  const operands: string[] = [`${jsonObjectType(receiver)} ${self}`]
  for (const arg of args) {
    operands.push(arg)
  }
  return jsonCallSig(emitter, sig, operands)
}

/** The `none` operand of `map`'s `keyAt` or `valueAt` (`noEntryOperand`). */
const jsonNoEntry = (emitter: Emitter, map: StructInfo, name: string): string => {
  const sig = map.method(name)
  return sig === null ? "i32 0" : noEntryOperand(emitter, sig)
}

/** `call <ret> @sig(<operands>)`, answering its value or `"void"`. */
const jsonCallSig = (emitter: Emitter, sig: FunctionSig, operands: string[]): string => {
  const abi = sig.resultAbi(emitter.table)
  const call = `call ${emitter.llvmAbi(sig.returnType, abi)} @${sig.name}(${operands.join(", ")})`
  if (sig.returnType === T_VOID) {
    emitter.fn.emit(call)
    return "void"
  }
  if (emitter.table.passesResultByValue(sig.returnType, abi)) {
    return unpackReturnedResult(emitter, sig.returnType, emitter.fn.emitValue(call), false, abi)
  }
  const mark = emitter.beginReclaim(sig)
  return emitter.endReclaim(mark, emitter.fn.emitValue(call))
}

/** `nish/json-typed`'s function `name`. */
const jsonHelper = (emitter: Emitter, part: JsonPart, name: string): FunctionSig => {
  const home = part.home
  for (const sig of home.functions) {
    if (sig.sourceName === name && sig.instance === null && sig.definedIn(home.source)) {
      return sig
    }
  }
  jsonFail(emitter, `\`nish/json-typed\` has no \`${name}\``)
  return home.functions[0]
}

/** Every field of `info` on the wire as the checker's rule classifies it; a presence field is not. */
const jsonFieldsOf = (emitter: Emitter, info: StructInfo): JsonField[] => {
  const out: JsonField[] = []
  for (const field of info.fields) {
    if (!jsonOnWire(info, field)) {
      continue
    }
    const f = jsonFieldOf(emitter.program, emitter.table, field)
    if (f === null || field.inline() || field.boxed) {
      jsonFail(emitter, `\`${info.name}.${field.name}\` is not a field the route can handle`)
    } else {
      out.push(f)
    }
  }
  return out
}

/** The class of an object, or of an array's element. */
export const jsonValueClass = (emitter: Emitter, f: JsonField): StructInfo => {
  const cls = f.cls
  if (cls === null) {
    jsonFail(emitter, `\`${emitter.table.typeName(f.type)}\` holds no class`)
    return structInfoOf(emitter, f.type)
  }
  return cls
}

/** The `Map` instance of a map value. */
export const jsonValueMap = (emitter: Emitter, f: JsonField): StructInfo => {
  const map = f.map
  if (map === null) {
    jsonFail(emitter, `\`${emitter.table.typeName(f.type)}\` is not a map`)
    return structInfoOf(emitter, f.type)
  }
  return map
}

/** What a map value holds. */
export const jsonMapValue = (emitter: Emitter, f: JsonField): JsonField => {
  const value = f.value
  if (value === null) {
    jsonFail(emitter, `\`${emitter.table.typeName(f.type)}\` holds nothing`)
    return f
  }
  return value
}

/**
 * The integers an enum's members stand for, each once: the labels of the
 * switch that tells a member from any other number. Two members may share a
 * value, and a switch may not repeat a label.
 */
const jsonEnumValues = (emitter: Emitter, f: JsonField): i32[] => {
  const info = emitter.program.enumNamed(emitter.table.nameOf(f.enumType))
  const out: i32[] = []
  if (info === null) {
    jsonFail(emitter, `\`${emitter.table.typeName(f.enumType)}\` is not an enum this module can see`)
    return out
  }
  for (const v of info.memberValues) {
    if (!jsonHas(out, v)) {
      out.push(v)
    }
  }
  return out
}

/** Whether the decoder has not failed: one load of its `failed`, compared with `0`. */
export const jsonDecoderOk = (emitter: Emitter, part: JsonPart): string => {
  let receiver = part.receiver
  let self = "%r"
  const inner = jsonInnerDecoder(emitter, receiver)
  if (inner !== null) {
    self = loadField(emitter, receiver, self, inner.field)
    receiver = inner.info
  }
  const code = receiver.field("failed")
  if (code === null) {
    jsonFail(emitter, `\`${receiver.name}\` has no \`failed\``)
    return "true"
  }
  const failed = loadField(emitter, receiver, self, code)
  return emitter.fn.emitValue(`icmp eq ${emitter.llvm(code.type)} ${failed}, 0`)
}

/** `br i1 cond, label %yes, label %no`. */
export const jsonBranch = (emitter: Emitter, cond: string, yes: string, no: string): void => {
  emitter.fn.emit(`br i1 ${cond}, label %${yes}, label %${no}`)
}

/**
 * Where one value is read from and written to: a field of the object
 * `object`, or a stack slot of its own (`slot`), which a map's value is
 * decoded into before it is `set`.
 */
class JsonPlace {
  info: StructInfo | null
  object: string
  field: FieldInfo | null
  slot: string
  /** The value's type, `| null` included. */
  type: i32

  constructor(info: StructInfo | null, object: string, field: FieldInfo | null, slot: string, type: i32) {
    this.info = info
    this.object = object
    this.field = field
    this.slot = slot
    this.type = type
  }
}

const jsonLoad = (emitter: Emitter, place: JsonPlace): string => {
  const info = place.info
  const field = place.field
  if (info !== null && field !== null) {
    return loadField(emitter, info, place.object, field)
  }
  const ty = emitter.llvm(place.type)
  return emitter.fn.emitValue(`load ${ty}, ${ty}* ${place.slot}${emitter.alignSuffix(place.type)}`)
}

const jsonStore = (emitter: Emitter, place: JsonPlace, value: string): void => {
  const info = place.info
  const field = place.field
  if (info !== null && field !== null) {
    storeField(emitter, info, place.object, field, value)
    return
  }
  const ty = emitter.llvm(place.type)
  emitter.fn.emit(`store ${ty} ${value}, ${ty}* ${place.slot}${emitter.alignSuffix(place.type)}`)
}

// ---- The call ---------------------------------------------------------------------------

/**
 * A call of the instantiation `sig` with its arguments lowered: `jsonDecode`
 * is the class's decoding, then `d.finish()`, whose answer is the call's;
 * `jsonEncode` is the class's encoding, or a union's; `jsonDecodeUnion` is
 * the union's decoding, then `d.finish()`, and answers what was decoded into
 * when that is `0` and `prev` when not.
 */
export const emitJsonRoute = (emitter: Emitter, sig: FunctionSig, values: string[]): string => {
  const instance = sig.instance
  const template: TemplateInfo | null = instance?.template ?? null
  if (instance === null || template === null || instance.typeArgs.length !== 1 || values.length !== 2) {
    jsonFail(emitter, `\`${sig.name}\` is not a call of \`jsonDecode\` or \`jsonEncode\``)
    return "void"
  }
  const receiver = structInfoOf(emitter, sig.paramTypes[0])
  const type = instance.typeArgs[0]
  const base = emitter.table.stripNull(type)
  if (emitter.table.isUnion(base)) {
    const f = new JsonField(null, type, JSON_FIELD_UNION, emitter.table.isNullable(type))
    f.union = base
    f.variants = jsonRootsOf(emitter.program, emitter.table, base)
    const at = new JsonPart(0, null, null, receiver, template.home.program, "")
    const self = `${jsonObjectType(receiver)} ${values[0]}`
    // Only `jsonDecodeUnion`'s value may be `| null`, which its part takes.
    if (instance.jsonRoute !== JSON_DECODE_UNION) {
      const callee = jsonRequestPart(emitter, PART_ENCODE_UNION, null, f, at)
      emitter.fn.emit(`call void @${callee}(${self}, ${UNION_TYPE} ${values[1]})`)
      return "void"
    }
    const callee = jsonRequestPart(emitter, PART_DECODE_UNION, null, f, at)
    const got = emitter.fn.emitValue(`call ${UNION_TYPE} @${callee}(${self}, ${UNION_TYPE} ${values[1]})`)
    const code = jsonCallMethod(emitter, receiver, "finish", values[0], [])
    const ok = emitter.fn.emitValue(`icmp eq i32 ${code}, 0`)
    return emitter.fn.emitValue(`select i1 ${ok}, ${UNION_TYPE} ${got}, ${UNION_TYPE} ${values[1]}`)
  }
  const info = structInfoOf(emitter, type)
  const root = new JsonPart(0, info, null, receiver, template.home.program, "")
  const self = `${jsonObjectType(receiver)} ${values[0]}`
  if (instance.jsonRoute === JSON_DECODE_TABLE) {
    return emitTableRoute(emitter, sig, values, root, info)
  }
  const object = `${jsonObjectType(info)} ${values[1]}`
  if (instance.jsonRoute === JSON_DECODE) {
    // A coerce class's decoding starts the repair log and ends with the
    // epilogue that answers OK whatever the input held.
    if (info.jsonCoerce) {
      jsonCallMethod(emitter, receiver, "coerceBegin", values[0], [])
    }
    emitter.fn.emit(
      `call void @${jsonRequestPart(emitter, PART_DECODE, info, null, root)}(${self}, ${object})`
    )
    return jsonCallMethod(emitter, receiver, info.jsonCoerce ? "coerceFinish" : "finish", values[0], [])
  }
  emitter.fn.emit(`call void @${jsonRequestPart(emitter, PART_ENCODE, info, null, root)}(${self}, ${object})`)
  return "void"
}

/**
 * Write every function the module's calls asked for, and every one those ask
 * for in turn. Called once the module's own functions are emitted, and before
 * its declarations, so a string constant or a runtime function this code uses
 * is in the module like any other.
 */
export const emitJsonParts = (emitter: Emitter): void => {
  const saved = emitter.fn
  let at = 0
  while (at < emitter.jsonParts.length) {
    const part = emitter.jsonParts[at]
    at = at + 1
    emitter.module.addFunction(emitJsonPart(emitter, part))
  }
  emitter.fn = saved
  for (const library of emitter.libraries) {
    emitLibraryCopies(emitter, library, jsonLibraryReach(emitter, library))
  }
}

/**
 * The `Map` methods and constructors the written functions call: `clear`,
 * `has` and `set` to fill a map, `walkNext`, `keyAt` and `valueAt` to walk
 * one, and the constructor of each map a decoding makes.
 */
const jsonMapCallees = (emitter: Emitter): FunctionSig[] => {
  const out: FunctionSig[] = []
  for (const part of emitter.jsonParts) {
    const info = part.info
    if (info === null) {
      continue
    }
    jsonRestCallees(emitter, part, info, out)
    if (info.instance === null) {
      continue
    }
    let names: string[] = []
    if (part.kind === PART_DECODE_MAP) {
      names = ["clear", "has", "set"]
    } else if (part.kind === PART_ENCODE_MAP) {
      names = ["walkNext", "keyAt", "valueAt"]
    }
    for (const name of names) {
      const sig = info.method(name)
      if (sig !== null) {
        out.push(sig)
      }
    }
    const ctor = info.ctor
    if (part.kind === PART_NEW && ctor !== null) {
      out.push(ctor)
    }
  }
  return out
}

/**
 * Sets `field` of `obj`, an object of `info`, back to what a new object holds,
 * in place: a literal initializer is stored again, an array's length goes to
 * `0`, a `Map` is cleared, a `JsonNumber` goes back to `0`, and an object is
 * reset field by field. Nothing is allocated, so an object decoded into again
 * keeps its arrays' and maps' room; `checkJsonDefaults` (`src/features/json/typed.ts`)
 * holds every class a reset reaches to these forms.
 */
const emitJsonReset = (
  emitter: Emitter,
  part: JsonPart,
  info: StructInfo,
  obj: string,
  field: FieldInfo
): void => {
  const init = field.initializer
  if (init !== null && init.kind !== NodeKind.Array && init.kind !== NodeKind.New) {
    storeField(emitter, info, obj, field, initializerValue(emitter, field))
    return
  }
  const value = loadField(emitter, info, obj, field)
  if (emitter.table.isArray(field.type)) {
    storeHeaderField(emitter, value, 0, "0", "i64")
    return
  }
  const cls = structInfoOf(emitter, field.type)
  if (cls.jsonNumber) {
    jsonCallMethod(emitter, part.receiver, "resetNumber", "%r", [`${jsonObjectType(cls)} ${value}`])
  } else if (cls.instance !== null) {
    jsonCallMethod(emitter, cls, "clear", value, [])
  } else {
    for (const inner of cls.fields) {
      emitJsonReset(emitter, part, cls, value, inner)
    }
  }
}

/**
 * Gives a coerce class's field its default: its literal initializer, `null`
 * for a nullable field with none, and otherwise the reset `emitJsonReset`
 * writes. `checkJsonCoerceDefaults` (`src/features/json/typed.ts`) holds every coerce
 * field to one of these forms.
 */
const emitJsonDefault = (emitter: Emitter, part: JsonPart, info: StructInfo, field: FieldInfo): void => {
  const init = field.initializer
  const literal = init !== null && init.kind !== NodeKind.Array && init.kind !== NodeKind.New
  if (!literal && emitter.table.isNullable(field.type)) {
    storeField(emitter, info, "%v", field, "null")
    return
  }
  emitJsonReset(emitter, part, info, "%v", field)
}

/** The names of the rest field's `Map` methods one written function calls. */
const jsonRestMethodNames = (part: JsonPart): string[] => {
  if (part.kind === PART_DECODE || part.kind === PART_DECODE_IN) {
    return ["clear", "has", "set"]
  }
  if (part.kind === PART_ENCODE) {
    return ["walkNext", "keyAt", "valueAt"]
  }
  return []
}

/** The rest field's `Map` methods a class's written decoder or encoder calls. */
const jsonRestCallees = (emitter: Emitter, part: JsonPart, info: StructInfo, out: FunctionSig[]): void => {
  if (info.jsonRest.length === 0) {
    return
  }
  const names = jsonRestMethodNames(part)
  const rest = info.field(info.jsonRest)
  if (rest === null || names.length === 0) {
    return
  }
  const map = structInfoOf(emitter, rest.type)
  for (const name of names) {
    const sig = map.method(name)
    if (sig !== null) {
      out.push(sig)
    }
  }
}

/**
 * What of `library` (`std/collections.ts`) the written functions reach and
 * the module does not have yet. A library writes no `.ll` and each module
 * holds a copy of what its own functions reach (`libraryReach`), and the
 * written functions are not among those: they call a `Map`'s methods on the
 * instantiation's behalf, so the methods, and what they call in turn, are
 * copied here, less the ones `libraryReach` copied already.
 */
const jsonLibraryReach = (emitter: Emitter, library: CheckedProgram): FunctionSig[] => {
  const bySymbol = new StringSet()
  for (const sig of library.functions) {
    if (sig.definedIn(library.source)) {
      bySymbol.add(sig.name)
    }
  }
  const reached = new StringSet()
  const pending: string[] = []
  for (const sig of jsonMapCallees(emitter)) {
    if (bySymbol.has(sig.name) && reached.add(sig.name)) {
      pending.push(sig.name)
    }
  }
  let at = 0
  while (at < pending.length) {
    const facts = emitter.facts.get(pending[at])
    at = at + 1
    const callees: StringSet = facts === null ? new StringSet() : facts.callees
    let i = 0
    while (i < callees.size()) {
      const callee = callees.at(i)
      if (bySymbol.has(callee) && reached.add(callee)) {
        pending.push(callee)
      }
      i = i + 1
    }
  }
  const copied = new StringSet()
  for (const sig of libraryReach(emitter, library)) {
    copied.add(sig.name)
  }
  const out: FunctionSig[] = []
  for (const sig of library.functions) {
    if (reached.has(sig.name) && !copied.has(sig.name) && mapIntrinsicOf(sig) === MapCall.None) {
      out.push(sig)
    }
  }
  return out
}

/** The class or `Map` a part is for. */
export const jsonPartInfo = (emitter: Emitter, part: JsonPart): StructInfo => {
  const info = part.info
  if (info === null) {
    jsonFail(emitter, `\`${part.name}\` is for no class`)
    return part.receiver
  }
  return info
}

/** The value an array part's elements are, or a map part's values. */
export const jsonPartValue = (emitter: Emitter, part: JsonPart): JsonField => {
  const value = part.value
  if (value === null) {
    jsonFail(emitter, `\`${part.name}\` is for no value`)
    return new JsonField(null, T_I32, JSON_FIELD_SCALAR, false)
  }
  return value
}

const emitJsonPart = (emitter: Emitter, part: JsonPart): IRFunction => {
  if (part.table !== null) {
    return emitTablePart(emitter, part)
  }
  const params: IRParam[] = []
  const isArray = part.kind === PART_DECODE_ARRAY || part.kind === PART_ENCODE_ARRAY
  const isUnion = part.kind === PART_DECODE_UNION || part.kind === PART_ENCODE_UNION
  let ret = "void"
  if (part.kind === PART_NEW) {
    ret = jsonObjectType(jsonPartInfo(emitter, part))
  } else {
    let value = ARRAY_PTR
    if (isUnion) {
      value = UNION_TYPE
    } else if (!isArray) {
      value = jsonObjectType(jsonPartInfo(emitter, part))
    }
    params.push(new IRParam("r", jsonObjectType(part.receiver), []))
    params.push(new IRParam("v", value, []))
    if (part.kind === PART_DECODE_IN) {
      params.push(new IRParam("first", "i1", []))
    }
    if (part.kind === PART_DECODE_ARRAY) {
      ret = ARRAY_PTR
    } else if (part.kind === PART_DECODE_UNION) {
      ret = UNION_TYPE
    }
  }
  emitter.fn = new IRFunction(part.name, params, ret)
  emitter.fn.linkage = "internal"
  if (isArray) {
    emitter.declareType(ARRAY_TYPE)
  }
  const subject = part.info
  const whole = part.kind === PART_DECODE || part.kind === PART_ENCODE
  if (subject !== null && (subject.jsonNumber || subject.jsonRaw) && whole) {
    emitJsonNumberBody(emitter, part)
  } else if (subject !== null && subject.jsonUnwrap.length > 0 && whole) {
    emitJsonUnwrapBody(emitter, part)
  } else if (part.kind === PART_DECODE || part.kind === PART_DECODE_IN) {
    emitJsonDecodeBody(emitter, part)
  } else if (part.kind === PART_DECODE_UNION) {
    emitJsonDecodeUnionBody(emitter, part)
  } else if (part.kind === PART_ENCODE_UNION) {
    emitJsonEncodeUnionBody(emitter, part)
  } else if (part.kind === PART_DECODE_ARRAY) {
    emitJsonDecodeArrayBody(emitter, part)
  } else if (part.kind === PART_DECODE_MAP) {
    emitJsonDecodeMapBody(emitter, part)
  } else if (part.kind === PART_NEW) {
    const info = jsonPartInfo(emitter, part)
    emitter.fn.emit(`ret ${ret} ${emitNewWithoutArguments(emitter, info, info.decl)}`)
  } else if (part.kind === PART_ENCODE) {
    emitJsonEncodeBody(emitter, part)
  } else if (part.kind === PART_ENCODE_MAP) {
    emitJsonEncodeMapBody(emitter, part)
  } else {
    emitJsonEncodeArrayBody(emitter, part)
  }
  return emitter.fn
}

/**
 * `JsonNumber`'s and `JsonRaw`'s decoding and encoding, which are not their
 * fields': the number, or any one value, is read whole, as the text it was
 * written in (`JsonDecoder.number`, `JsonDecoder.raw`), and written back byte
 * for byte (`jsonEncodeNumber`, `jsonEncodeRaw`).
 */
const emitJsonNumberBody = (emitter: Emitter, part: JsonPart): void => {
  const info = jsonPartInfo(emitter, part)
  const self = `${jsonObjectType(part.receiver)} %r`
  const value = `${jsonObjectType(info)} %v`
  if (part.kind === PART_DECODE) {
    jsonCallMethod(emitter, part.receiver, info.jsonRaw ? "raw" : "number", "%r", [value])
  } else {
    jsonCallSig(emitter, jsonHelper(emitter, part, info.jsonRaw ? "jsonEncodeRaw" : "jsonEncodeNumber"), [
      self,
      value,
    ])
  }
  emitter.fn.emit("ret void")
}

/**
 * An unwrapped variant's decoding and encoding: its one field's value alone,
 * with no object around it, read into the field and written from it. The tag
 * is not on the wire; the union's decoding chose the variant by the value's
 * kind.
 */
const emitJsonUnwrapBody = (emitter: Emitter, part: JsonPart): void => {
  const info = jsonPartInfo(emitter, part)
  const fields = jsonFieldsOf(emitter, info)
  const f: JsonField | null = fields.length === 1 ? fields[0] : null
  const field: FieldInfo | null = f?.field ?? null
  if (f === null || field === null) {
    jsonFail(emitter, `\`${info.name}\` unwraps no one field`)
    emitter.fn.emit("ret void")
    return
  }
  if (part.kind === PART_DECODE) {
    emitJsonDecodeField(emitter, part, f, new JsonPlace(info, "%v", field, "", field.type))
  } else {
    emitJsonStopIfFailed(emitter, part)
    emitJsonEncodeValue(emitter, part, f, loadField(emitter, info, "%v", field))
  }
  emitter.fn.emit("ret void")
}

// ---- Decoding -----------------------------------------------------------------------------

/**
 * The fields among `candidates` (indices into `fields`) whose names have one
 * length, and the blocks a key of that length goes to: where the field with
 * its name is decoded (`targets`, by field), or `unknown`.
 */
export class JsonDispatch {
  /** The strings told apart: a class's keys on the wire, or a union's tags. */
  keys: string[]
  /** The label of the block each key goes to, by key. */
  targets: string[]
  unknown: string

  constructor(keys: string[], targets: string[], unknown: string) {
    this.keys = keys
    this.targets = targets
    this.unknown = unknown
  }
}

/** The string `k`: a field's name, or the one the class's `json.rename` gives it, or a variant's tag. */
const jsonKeyOf = (d: JsonDispatch, k: i32): string => (k >= 0 && k < d.keys.length ? d.keys[k] : "")

/** Whether `x` is one of `xs`. */
const jsonHas = (xs: i32[], x: i32): boolean => {
  for (const y of xs) {
    if (y === x) {
      return true
    }
  }
  return false
}

/**
 * `keyIs` against each candidate's name in turn, going to the first that
 * matches and to `unknown` when none does: the comparison that decides,
 * whatever the length or the byte has narrowed the candidates to.
 */
const emitJsonCompareEach = (emitter: Emitter, part: JsonPart, d: JsonDispatch, candidates: i32[]): void => {
  const fn = emitter.fn
  let i = 0
  while (i < candidates.length) {
    const k = candidates[i]
    i = i + 1
    const key = `i8* ${emitter.stringConstant(jsonKeyOf(d, k))}`
    const match = jsonCallMethod(emitter, part.receiver, "keyIs", "%r", [key])
    if (i === candidates.length) {
      jsonBranch(emitter, match, d.targets[k], d.unknown)
      return
    }
    const next = fn.newBlock("json.next")
    jsonBranch(emitter, match, d.targets[k], next.label)
    fn.placeBlock(next)
  }
  fn.emit(`br label %${d.unknown}`)
}

/**
 * The byte position where the names of `candidates`, all of one length `n`,
 * differ most: the one with the most distinct bytes, the first of those on a
 * tie. Every name is ASCII or UTF-8 and all have `n` bytes, so each position
 * is a byte of each.
 */
const jsonSplitAt = (d: JsonDispatch, candidates: i32[], n: i32): i32 => {
  let best = 0
  let bestCount = 0
  let at = 0
  while (at < n) {
    const bytes: i32[] = []
    for (const k of candidates) {
      const name = jsonKeyOf(d, k)
      const b = at < name.length ? toI32(name.charCodeAt(at)) : -1
      if (!jsonHas(bytes, b)) {
        bytes.push(b)
      }
    }
    if (bytes.length > bestCount) {
      best = at
      bestCount = bytes.length
    }
    at = at + 1
  }
  return best
}

/**
 * Below this many candidates of one length, a key is compared with each in
 * turn: with two, `keyIs` against the first and then the second is no more
 * calls than `keyByte` and then `keyIs`.
 */
const JSON_SPLIT_FROM: i32 = 3

/**
 * Below this many fields, a class's keys are compared with its names in
 * turn, as before the dispatch: one or two `keyIs` per key is no more than
 * `keyLength` and then `keyIs`.
 */
const JSON_DISPATCH_FROM: i32 = 3

/**
 * Dispatch a key among `candidates`, whose names all have `n` bytes. One or
 * two candidates are compared in turn. More are split by the byte where their
 * names differ most: each byte value goes to the candidates with that byte, a
 * key whose byte is none of theirs is unknown at once, and a key with an
 * escape, whose byte reads `-1`, is compared with every one of them.
 */
const emitJsonDispatchLength = (
  emitter: Emitter,
  part: JsonPart,
  d: JsonDispatch,
  candidates: i32[],
  n: i32
): void => {
  const fn = emitter.fn
  if (candidates.length < JSON_SPLIT_FROM) {
    emitJsonCompareEach(emitter, part, d, candidates)
    return
  }
  const at = jsonSplitAt(d, candidates, n)
  const byte = jsonCallMethod(emitter, part.receiver, "keyByte", "%r", [`i32 ${at}`])
  const slow = fn.newBlock("json.escaped")
  const values: i32[] = []
  for (const k of candidates) {
    const name = jsonKeyOf(d, k)
    const b = at >= 0 && at < name.length ? toI32(name.charCodeAt(at)) : -1
    if (!jsonHas(values, b)) {
      values.push(b)
    }
  }
  const blocks: IRBlock[] = []
  const labels: string[] = []
  for (const b of values) {
    const block = fn.newBlock("json.byte")
    blocks.push(block)
    labels.push(`i32 ${b}, label %${block.label}`)
  }
  labels.push(`i32 -1, label %${slow.label}`)
  fn.emit(`switch i32 ${byte}, label %${d.unknown} [ ${labels.join(" ")} ]`)
  let i = 0
  while (i < values.length && i < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const b = values[i]
    const block = blocks[i]
    const subset: i32[] = []
    for (const k of candidates) {
      const name = jsonKeyOf(d, k)
      if (at >= 0 && at < name.length && toI32(name.charCodeAt(at)) === b) {
        subset.push(k)
      }
    }
    fn.placeBlock(block)
    emitJsonCompareEach(emitter, part, d, subset)
    i = i + 1
  }
  fn.placeBlock(slow)
  emitJsonCompareEach(emitter, part, d, candidates)
}

/**
 * The key just read, sent to the block of the field it names or to
 * `unknown`: a `switch` on its length in bytes, then `emitJsonDispatchLength`
 * for the fields of that length.
 */
export const emitJsonDispatch = (emitter: Emitter, part: JsonPart, d: JsonDispatch): void => {
  const fn = emitter.fn
  if (d.keys.length < JSON_DISPATCH_FROM) {
    const all: i32[] = []
    while (all.length < d.keys.length) {
      all.push(all.length)
    }
    emitJsonCompareEach(emitter, part, d, all)
    return
  }
  const lengths: i32[] = []
  let k = 0
  while (k < d.keys.length) {
    const n = jsonKeyOf(d, k).length
    if (!jsonHas(lengths, n)) {
      lengths.push(n)
    }
    k = k + 1
  }
  const length = jsonCallMethod(emitter, part.receiver, "keyLength", "%r", [])
  const blocks: IRBlock[] = []
  const labels: string[] = []
  for (const n of lengths) {
    const block = fn.newBlock("json.length")
    blocks.push(block)
    labels.push(`i32 ${n}, label %${block.label}`)
  }
  fn.emit(`switch i32 ${length}, label %${d.unknown} [ ${labels.join(" ")} ]`)
  let i = 0
  while (i < lengths.length && i < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const n = lengths[i]
    const block = blocks[i]
    const candidates: i32[] = []
    k = 0
    while (k < d.keys.length) {
      if (jsonKeyOf(d, k).length === n) {
        candidates.push(k)
      }
      k = k + 1
    }
    fn.placeBlock(block)
    emitJsonDispatchLength(emitter, part, d, candidates, n)
    i = i + 1
  }
}

/**
 * A class's object, decoded into `%v`. A variant's fields read after its
 * union's tag (`PART_DECODE_IN`) are the same but for the start: the object
 * is open already, and the tag counts as given when `%first` says it was read
 * before the fields, so a second one is a duplicate.
 */
const emitJsonDecodeBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const info = jsonPartInfo(emitter, part)
  const fields = jsonFieldsOf(emitter, info)
  const seen: string[] = []
  const names: string[] = []
  for (const f of fields) {
    const field = f.field
    const slot = fn.emitAlloca("seen", "i1", 1)
    const tag = field !== null && part.tag.length > 0 && field.name === part.tag
    fn.emit(`store i1 ${tag ? "%first" : "false"}, i1* ${slot}, align 1`)
    seen.push(slot)
    names.push(field === null ? "" : field.wireName)
  }
  const loop = fn.newBlock("json.loop")
  const keys = fn.newBlock("json.key")
  const unknown = fn.newBlock("json.unknown")
  const check = fn.newBlock("json.check")
  const duplicate = fn.newBlock("json.duplicate")
  const done = fn.newBlock("json.done")
  // The rest field's map, read once: it is emptied before the first key, and
  // takes each key the fields do not declare.
  const restField: FieldInfo | null = info.jsonRest.length === 0 ? null : info.field(info.jsonRest)
  const restMap: StructInfo | null = restField === null ? null : structInfoOf(emitter, restField.type)
  const rest = restField === null ? "" : loadField(emitter, info, "%v", restField)
  if (restMap !== null) {
    jsonCallMethod(emitter, restMap, "clear", rest, [])
  }
  const coerce = info.jsonCoerce
  if (part.kind === PART_DECODE_IN) {
    fn.emit(`br label %${loop.label}`)
  } else if (coerce) {
    // A value that is no object is one repair: it is stepped over, and every
    // field takes its default with no entry of its own.
    const mark = jsonCallMethod(emitter, part.receiver, "coerceMark", "%r", [])
    const open = jsonCallMethod(emitter, part.receiver, "beginObject", "%r", [])
    const other = fn.newBlock("json.notobject")
    jsonBranch(emitter, open, loop.label, other.label)
    fn.placeBlock(other)
    jsonCallMethod(emitter, part.receiver, "coerceRecover", "%r", [`i32 ${mark}`])
    for (const f of fields) {
      const field = f.field
      const flag: FieldInfo | null = field?.jsonPresence ?? null
      if (flag !== null) {
        storeField(emitter, info, "%v", flag, "false")
      }
      if (field !== null) {
        emitJsonDefault(emitter, part, info, field)
      }
    }
    fn.emit(`br label %${done.label}`)
  } else {
    const open = jsonCallMethod(emitter, part.receiver, "beginObject", "%r", [])
    jsonBranch(emitter, open, loop.label, done.label)
  }

  fn.placeBlock(loop)
  const more = jsonCallMethod(emitter, part.receiver, "nextField", "%r", [])
  jsonBranch(emitter, more, keys.label, check.label)

  fn.placeBlock(keys)
  const blocks: IRBlock[] = []
  const targets: string[] = []
  while (blocks.length < fields.length) {
    const block = fn.newBlock("json.field")
    blocks.push(block)
    targets.push(block.label)
  }
  emitJsonDispatch(emitter, part, new JsonDispatch(names, targets, unknown.label))

  // One place, moved to each field in turn, rather than one made per field.
  const place = new JsonPlace(info, "%v", null, "", T_I32)
  let k = 0
  while (k < fields.length && k < seen.length && k < blocks.length) {
    // All three read before any call, which ends what the loop's test proved.
    const f = fields[k]
    const slot = seen[k]
    const target = blocks[k]
    const field = f.field
    fn.placeBlock(target)
    const given = fn.emitValue(`load i1, i1* ${slot}, align 1`)
    const take = fn.newBlock("json.take")
    jsonBranch(emitter, given, duplicate.label, take.label)
    fn.placeBlock(take)
    fn.emit(`store i1 true, i1* ${slot}, align 1`)
    if (field !== null && coerce) {
      // A value the field cannot take is stepped over and the field takes
      // its default; the decoding goes on with the next key.
      place.field = field
      place.type = field.type
      const mark = jsonCallMethod(emitter, part.receiver, "coerceMark", "%r", [])
      emitJsonDecodeField(emitter, part, f, place)
      const kept = jsonCallMethod(emitter, part.receiver, "coerceRecover", "%r", [`i32 ${mark}`])
      const repair = fn.newBlock("json.repair")
      jsonBranch(emitter, kept, loop.label, repair.label)
      fn.placeBlock(repair)
      emitJsonDefault(emitter, part, info, field)
    } else if (field !== null) {
      place.field = field
      place.type = field.type
      emitJsonDecodeField(emitter, part, f, place)
    }
    fn.emit(`br label %${loop.label}`)
    k = k + 1
  }

  fn.placeBlock(unknown)
  const policy = jsonUnknownPolicy(info)
  if (restMap !== null) {
    emitJsonDecodeRestKey(emitter, part, restMap, rest, loop.label, duplicate.label)
  } else if (coerce) {
    // An unknown key is dropped, whatever the class's `unknown` option.
    jsonCallMethod(emitter, part.receiver, "unknownFieldAs", "%r", ["i1 true"])
    fn.emit(`br label %${loop.label}`)
  } else if (policy === JsonUnknown.Decoder) {
    jsonCallMethod(emitter, part.receiver, "unknownField", "%r", [])
    fn.emit(`br label %${loop.label}`)
  } else {
    // The class's `unknown` option decides, whatever the decoder was told.
    const ignore = policy === JsonUnknown.Ignore ? "true" : "false"
    jsonCallMethod(emitter, part.receiver, "unknownFieldAs", "%r", [`i1 ${ignore}`])
    fn.emit(`br label %${loop.label}`)
  }

  fn.placeBlock(duplicate)
  jsonCallMethod(emitter, part.receiver, coerce ? "coerceDuplicate" : "duplicateField", "%r", [])
  fn.emit(`br label %${loop.label}`)

  // The object has closed, or the decoding failed and the calls below do
  // nothing. A missing optional field is set to its default, so an object
  // decoded into again does not keep what an earlier input gave it, and a
  // recorded field's presence field is set to whether its key was given.
  fn.placeBlock(check)
  const missing = fn.newBlock("json.missing")
  k = 0
  while (k < seen.length && k < fields.length) {
    // Both read before any call, which ends what the loop's test proved.
    const slot = seen[k]
    const field = fields[k].field
    const given = fn.emitValue(`load i1, i1* ${slot}, align 1`)
    const flag: FieldInfo | null = field?.jsonPresence ?? null
    if (flag !== null) {
      storeField(emitter, info, "%v", flag, given)
    }
    const next = fn.newBlock("json.given")
    if (field !== null && field.jsonOptional) {
      const absent = fn.newBlock("json.default")
      jsonBranch(emitter, given, next.label, absent.label)
      fn.placeBlock(absent)
      if (field.initializer !== null) {
        storeField(emitter, info, "%v", field, initializerValue(emitter, field))
      } else {
        emitJsonReset(emitter, part, info, "%v", field)
      }
      fn.emit(`br label %${next.label}`)
    } else if (field !== null && coerce) {
      // A missing required field of a coerce class takes its default.
      const absent = fn.newBlock("json.default")
      jsonBranch(emitter, given, next.label, absent.label)
      fn.placeBlock(absent)
      jsonCallMethod(emitter, part.receiver, "coerceMissing", "%r", [])
      emitJsonDefault(emitter, part, info, field)
      fn.emit(`br label %${next.label}`)
    } else {
      jsonBranch(emitter, given, next.label, missing.label)
    }
    fn.placeBlock(next)
    k = k + 1
  }
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(missing)
  jsonCallMethod(emitter, part.receiver, "missingField", "%r", [])
  fn.emit(`br label %${done.label}`)

  fn.placeBlock(done)
  fn.emit("ret void")
}

/**
 * A number read for an enum, sent to `failed` when the read failed (its `0`
 * is no reading at all, though it may be a member's value), to `member` when
 * it is the value of one of the enum's members and to `other` when not: one
 * load of the decoder's `failed`, then one `switch`, whose labels are the
 * members' values.
 */
const emitJsonEnumCheck = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  read: string,
  member: string,
  other: string,
  failed: string
): void => {
  const fn = emitter.fn
  const check = fn.newBlock("json.read")
  jsonBranch(emitter, jsonDecoderOk(emitter, part), check.label, failed)
  fn.placeBlock(check)
  const labels: string[] = []
  for (const v of jsonEnumValues(emitter, f)) {
    labels.push(`i32 ${v}, label %${member}`)
  }
  fn.emit(`switch i32 ${read}, label %${other} [ ${labels.join(" ")} ]`)
}

/** Write one enum value: a numeric enum's number with `i32`, a string enum's string, from the table `String(r)` loads, with `string`. */
const emitJsonEncodeEnum = (emitter: Emitter, part: JsonPart, enumType: i32, value: string): void => {
  if (emitter.table.enumStrings(enumType) === null) {
    jsonCallMethod(emitter, part.receiver, "i32", "%r", [`i32 ${value}`])
    return
  }
  jsonCallMethod(emitter, part.receiver, "string", "%r", [
    `i8* ${emitEnumStringOf(emitter, enumType, value)}`,
  ])
}

/**
 * Read one enum value and go to `member` with its ordinal, which this answers
 * and which holds in `member`; to `other` for a value no member has, and to
 * `failed` once the decoder has failed. A numeric enum reads an `i32` and
 * switches on the members' values. A string enum takes a string with
 * `enumString` and tells the members' strings apart by length, then byte,
 * then `keyIs`, as a class tells its keys apart: no allocation, and a `phi`
 * gives the ordinal of the string it matched.
 */
export const emitJsonEnumRead = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  member: IRBlock,
  other: string,
  failed: string
): string => {
  const fn = emitter.fn
  const texts = emitter.table.enumStrings(f.enumType)
  if (texts === null) {
    const read = jsonCallMethod(emitter, part.receiver, "i32", "%r", [])
    emitJsonEnumCheck(emitter, part, f, read, member.label, other, failed)
    fn.placeBlock(member)
    return read
  }
  const ok = jsonCallMethod(emitter, part.receiver, "enumString", "%r", [])
  const match = fn.newBlock("json.match")
  jsonBranch(emitter, ok, match.label, failed)
  fn.placeBlock(match)
  const blocks: IRBlock[] = []
  const targets: string[] = []
  while (blocks.length < texts.length) {
    const block = fn.newBlock("json.is")
    blocks.push(block)
    targets.push(block.label)
  }
  emitJsonDispatch(emitter, part, new JsonDispatch(texts, targets, other))
  const incoming: string[] = []
  for (const block of blocks) {
    fn.placeBlock(block)
    fn.emit(`br label %${member.label}`)
    incoming.push(`[ ${incoming.length}, %${block.label} ]`)
  }
  fn.placeBlock(member)
  return fn.emitValue(`phi i32 ${incoming.join(", ")}`)
}

/**
 * The checks of `field`'s keywords against `value`, of type `type` with no
 * `null`. `row` is the row of a list or a map in a JSON table, whose count is
 * read from there; `""` when `value` is the array or the `Map` itself.
 */
export const emitJsonChecks = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  field: FieldInfo,
  value: string,
  type: i32,
  at: string,
  row: string
): void => {
  const fn = emitter.fn
  const ty = emitter.llvm(type)
  let lengths = false
  let counts = false
  for (const c of field.jsonConstraints) {
    const kw = c.keyword
    if (kw === JSON_KEYWORD_MIN_LENGTH || kw === JSON_KEYWORD_MAX_LENGTH) {
      if (!lengths) {
        lengths = true
        jsonCallCheck(emitter, part, c, [
          `i8* ${value}`,
          `i32 ${jsonCountBound(field, JSON_KEYWORD_MIN_LENGTH)}`,
          `i32 ${jsonCountBound(field, JSON_KEYWORD_MAX_LENGTH)}`,
        ])
      }
    } else if (kw === JSON_KEYWORD_MIN_ITEMS || kw === JSON_KEYWORD_MAX_ITEMS) {
      if (!counts) {
        counts = true
        const length =
          row.length > 0
            ? jsonTableCall(emitter, part, "count", [`i32 ${row}`])
            : fn.emitValue(`trunc i64 ${loadLength(emitter, value)} to i32`)
        emitJsonCheckCount(emitter, part, c, field, length, at, JSON_KEYWORD_MIN_ITEMS)
      }
    } else if (kw === JSON_KEYWORD_MIN_PROPERTIES || kw === JSON_KEYWORD_MAX_PROPERTIES) {
      if (!counts) {
        counts = true
        emitJsonCheckCount(
          emitter,
          part,
          c,
          field,
          row.length > 0
            ? jsonTableCall(emitter, part, "count", [`i32 ${row}`])
            : jsonMapSize(emitter, f, value),
          at,
          JSON_KEYWORD_MIN_PROPERTIES
        )
      }
    } else if (kw === JSON_KEYWORD_PATTERN) {
      emitJsonCheckPattern(emitter, part, value, c)
    } else if (kw === JSON_KEYWORD_FORMAT) {
      jsonCallCheck(emitter, part, c, [`i8* ${value}`, `i32 ${c.value}`])
    } else if (kw === JSON_KEYWORD_UNIQUE_ITEMS) {
      jsonCallCheck(emitter, part, c, [`${ty} ${value}`, `i32 ${at}`])
    } else if (kw === JSON_KEYWORD_ENUM || kw === JSON_KEYWORD_CONST) {
      if (type === T_STRING) {
        emitJsonCheckStringIn(emitter, part, value, c)
      } else {
        emitJsonCheckIntegerIn(emitter, part, type, value, c)
      }
    } else if (kw === JSON_KEYWORD_MULTIPLE_OF && (f.kind === JSON_FIELD_CLASS || type === T_F64)) {
      // A `JsonNumber` or an `f64`: divided exactly on the decimal text.
      jsonCallCheck(emitter, part, c, [`i8* ${emitter.stringConstant(c.text)}`])
    } else if (f.kind === JSON_FIELD_CLASS) {
      // A `JsonNumber`: compared exactly on its text.
      jsonCallCheck(emitter, part, c, [
        `${ty} ${value}`,
        `i8* ${emitter.stringConstant(c.text)}`,
        `i32 ${kw}`,
      ])
    } else if (type === T_F64) {
      emitJsonCheckF64Bound(emitter, part, value, c.text, kw)
    } else if (kw === JSON_KEYWORD_MULTIPLE_OF) {
      const rem = fn.emitValue(`${isUnsigned(type) ? "urem" : "srem"} ${ty} ${value}, ${c.text}`)
      emitJsonFailIf(emitter, part, fn.emitValue(`icmp ne ${ty} ${rem}, 0`), kw)
    } else {
      const sign = isUnsigned(type) ? "u" : "s"
      const broken = fn.emitValue(`icmp ${sign}${jsonBoundBroken(kw)} ${ty} ${value}, ${c.text}`)
      emitJsonFailIf(emitter, part, broken, kw)
    }
  }
}

/**
 * WP61 S1: read one field's value, then check its `constraints` right after
 * the read, only when the read did not fail. A field with none is read as
 * `emitJsonDecodeValue` reads it, and nothing more is written. A check that
 * fails records `JSON_DECODE_CONSTRAINT` at the value and its keyword in
 * `failedKeyword`; the decoder keeps only the first failure, so the checks
 * after it run but change nothing.
 */
const emitJsonDecodeField = (emitter: Emitter, part: JsonPart, f: JsonField, place: JsonPlace): void => {
  const field = f.field
  if (field === null || field.jsonConstraints.length === 0) {
    emitJsonDecodeValue(emitter, part, f, place)
    return
  }
  const fn = emitter.fn
  // An array's or a map's count and `uniqueItems` name its `[` or `{`, which
  // the read has passed by the time the checks run.
  let at = ""
  if (f.kind === JSON_FIELD_MAP || jsonIsArrayField(f)) {
    at = jsonCallMethod(emitter, part.receiver, "valueAt", "%r", [])
  }
  emitJsonDecodeValue(emitter, part, f, place)
  const checks = fn.newBlock("json.check")
  const done = fn.newBlock("json.checked")
  jsonBranch(emitter, jsonDecoderOk(emitter, part), checks.label, done.label)
  fn.placeBlock(checks)
  const value = jsonLoad(emitter, place)
  const type = emitter.table.stripNull(place.type)
  const ty = emitter.llvm(type)
  if (type !== place.type) {
    // A `null` is no value a keyword applies to.
    const present = fn.newBlock("json.present")
    const isNull = fn.emitValue(`icmp eq ${ty} ${value}, null`)
    jsonBranch(emitter, isNull, done.label, present.label)
    fn.placeBlock(present)
  }
  emitJsonChecks(emitter, part, f, field, value, type, at, "")
  fn.emit(`br label %${done.label}`)
  fn.placeBlock(done)
}

/** Whether `f` is read as an array, of any element. */
export const jsonIsArrayField = (f: JsonField): boolean =>
  f.kind === JSON_FIELD_ARRAY ||
  f.kind === JSON_FIELD_CLASS_ARRAY ||
  f.kind === JSON_FIELD_ENUM_ARRAY ||
  f.kind === JSON_FIELD_UNION_ARRAY

/** A length, item or property bound of `field`'s, or `-1` for none. */
const jsonCountBound = (field: FieldInfo, keyword: i32): i32 => {
  const c = jsonConstraintOf(field, keyword)
  return c === null ? -1 : c.value
}

/**
 * The comparison, less its `u`/`s` prefix, that is true when a value breaks
 * `keyword`'s bound: `fcmp` adds `u` (unordered, so a NaN breaks it), `icmp`
 * the integer's signedness.
 */
const jsonBoundBroken = (keyword: i32): string => {
  if (keyword === JSON_KEYWORD_MINIMUM) {
    return "lt"
  }
  if (keyword === JSON_KEYWORD_MAXIMUM) {
    return "gt"
  }
  return keyword === JSON_KEYWORD_EXCLUSIVE_MINIMUM ? "le" : "ge"
}

/**
 * A call of `c`'s check from `nish/json-constraints` (`JsonConstraint.check`)
 * on the decoder, with `args` after it. The checks live there, not on the
 * decoder, so a program whose classes declare no `constraints` links none.
 */
const jsonCallCheck = (emitter: Emitter, part: JsonPart, c: JsonConstraint, args: string[]): string => {
  const sig = c.check
  if (sig === null) {
    jsonFail(emitter, `keyword ${c.keyword} has no \`nish/json-constraints\` check`)
    return "void"
  }
  const operands: string[] = [jsonStrictDecoder(emitter, part)]
  for (const arg of args) {
    operands.push(arg)
  }
  return jsonCallSig(emitter, sig, operands)
}

/**
 * `pattern`'s check, given the patterns the decoder has compiled and giving
 * back the ones it has after, so each is compiled once. The decoder holds them
 * as `JsonHeldPatterns`, a pointer it never reads through, because their own
 * type is in the module that links `nish/regex`.
 */
const emitJsonCheckPattern = (emitter: Emitter, part: JsonPart, value: string, c: JsonConstraint): void => {
  const fn = emitter.fn
  const inner = jsonInnerDecoder(emitter, part.receiver)
  const keep = (inner === null ? part.receiver : inner.info).method(JSON_HELD_PATTERNS_KEEP)
  const sig = c.check
  if (sig === null || sig.paramTypes.length !== 4 || keep === null || keep.paramTypes.length === 0) {
    jsonFail(emitter, "`pattern` has no `nish/json-constraints` check")
    return
  }
  const own = emitter.llvm(sig.paramTypes[3])
  // A module that only decodes does not declare this class, which `declare`
  // of the check names; one that imports it defines it already.
  if (!emitter.program.structList.some((s) => `%struct.${s.symbol}*` === own)) {
    emitter.declareType(`${own.slice(0, own.length - 1)} = type opaque`)
  }
  const opaque = emitter.llvm(keep.paramTypes[keep.paramTypes.length - 1])
  const held = jsonCallMethod(emitter, part.receiver, JSON_HELD_PATTERNS_READ, "%r", [])
  const all = jsonCallCheck(emitter, part, c, [
    `i8* ${value}`,
    `i8* ${emitter.stringConstant(c.text)}`,
    `${own} ${fn.emitValue(`bitcast ${opaque} ${held} to ${own}`)}`,
  ])
  const kept = fn.emitValue(`bitcast ${own} ${all} to ${opaque}`)
  jsonCallMethod(emitter, part.receiver, JSON_HELD_PATTERNS_KEEP, "%r", [`${opaque} ${kept}`])
}

/** A map's `size` as an `i32`. */
const jsonMapSize = (emitter: Emitter, f: JsonField, map: string): string => {
  const info = f.map
  const size: FieldInfo | null = info?.field("size") ?? null
  if (info === null || size === null) {
    jsonFail(emitter, "a constrained map has no `size`")
    return "0"
  }
  const value = loadField(emitter, info, map, size)
  const ty = emitter.llvm(size.type)
  if (ty === "i32") {
    return value
  }
  if (ty === "double") {
    return emitter.fn.emitValue(`fptosi double ${value} to i32`)
  }
  return emitter.fn.emitValue(`trunc ${ty} ${value} to i32`)
}

/** `jsonCheckCount` on an array's length or a map's size, with both of the field's bounds. */
const emitJsonCheckCount = (
  emitter: Emitter,
  part: JsonPart,
  c: JsonConstraint,
  field: FieldInfo,
  count: string,
  at: string,
  minKeyword: i32
): void => {
  jsonCallCheck(emitter, part, c, [
    `i32 ${count}`,
    `i32 ${jsonCountBound(field, minKeyword)}`,
    `i32 ${jsonCountBound(field, minKeyword + 1)}`,
    `i32 ${at}`,
    `i32 ${minKeyword}`,
  ])
}

/**
 * An `f64` bound `text` under `keyword`, failed with the unordered predicate so
 * a NaN fails every bound. A function of its own, so the constant's text is no
 * allocation of `emitJsonDecodeField`'s constraint loop.
 */
const emitJsonCheckF64Bound = (
  emitter: Emitter,
  part: JsonPart,
  value: string,
  text: string,
  keyword: i32
): void => {
  const bound = numericConstant(text, T_F64)
  const broken = emitter.fn.emitValue(`fcmp u${jsonBoundBroken(keyword)} double ${value}, ${bound}`)
  emitJsonFailIf(emitter, part, broken, keyword)
}

/** When `broken` holds, `constraintFailed(keyword)` at the value just read. */
const emitJsonFailIf = (emitter: Emitter, part: JsonPart, broken: string, keyword: i32): void => {
  const fn = emitter.fn
  const fail = fn.newBlock("json.broken")
  const kept = fn.newBlock("json.kept")
  jsonBranch(emitter, broken, fail.label, kept.label)
  fn.placeBlock(fail)
  emitJsonConstraintFailed(emitter, part, keyword)
  fn.emit(`br label %${kept.label}`)
  fn.placeBlock(kept)
}

/** `constraintFailed(keyword, tokenAt())`. */
const emitJsonConstraintFailed = (emitter: Emitter, part: JsonPart, keyword: i32): void => {
  const at = jsonCallMethod(emitter, part.receiver, "tokenAt", "%r", [])
  jsonCallMethod(emitter, part.receiver, "constraintFailed", "%r", [`i32 ${keyword}`, `i32 ${at}`])
}

/** `enum` or `const` on an integer: one `switch` over its distinct values. */
const emitJsonCheckIntegerIn = (
  emitter: Emitter,
  part: JsonPart,
  type: i32,
  value: string,
  c: JsonConstraint
): void => {
  const fn = emitter.fn
  const ty = emitter.llvm(type)
  const fail = fn.newBlock("json.broken")
  const kept = fn.newBlock("json.kept")
  const seen = new StringSet()
  const cases: string[] = []
  for (const v of c.values) {
    if (!seen.has(v)) {
      seen.add(v)
      cases.push(` ${ty} ${v}, label %${kept.label}`)
    }
  }
  fn.emit(`switch ${ty} ${value}, label %${fail.label} [${cases.join("")} ]`)
  fn.placeBlock(fail)
  emitJsonConstraintFailed(emitter, part, c.keyword)
  fn.emit(`br label %${kept.label}`)
  fn.placeBlock(kept)
}

/** `enum` or `const` on a string: a chain of `nish_str_eq` against each distinct value. */
const emitJsonCheckStringIn = (emitter: Emitter, part: JsonPart, value: string, c: JsonConstraint): void => {
  const fn = emitter.fn
  const fail = fn.newBlock("json.broken")
  const kept = fn.newBlock("json.kept")
  const seen = new StringSet()
  for (const v of c.values) {
    if (!seen.has(v)) {
      seen.add(v)
      const eq = fn.emitValue(
        `call zeroext i1 ${emitter.useRuntime("nish_str_eq")}(i8* ${value}, i8* ${emitter.stringConstant(v)})`
      )
      const next = fn.newBlock("json.next")
      jsonBranch(emitter, eq, kept.label, next.label)
      fn.placeBlock(next)
    }
  }
  fn.emit(`br label %${fail.label}`)
  fn.placeBlock(fail)
  emitJsonConstraintFailed(emitter, part, c.keyword)
  fn.emit(`br label %${kept.label}`)
  fn.placeBlock(kept)
}

/**
 * Read one value from the decoder and store it into `place`. An enum's
 * number is stored only when it is a member's; any other is
 * `JSON_DECODE_TYPE`, and the place keeps the member it held.
 */
const emitJsonDecodeValue = (emitter: Emitter, part: JsonPart, f: JsonField, place: JsonPlace): void => {
  const fn = emitter.fn
  if (f.kind === JSON_FIELD_SCALAR && f.scalar !== T_STRING) {
    jsonStore(emitter, place, jsonCallMethod(emitter, part.receiver, jsonScalarMethod(f.scalar), "%r", []))
    return
  }
  if (f.kind === JSON_FIELD_ENUM) {
    const member = fn.newBlock("json.member")
    const other = fn.newBlock("json.other")
    const join = fn.newBlock("json.stored")
    const read = emitJsonEnumRead(emitter, part, f, member, other.label, join.label)
    jsonStore(emitter, place, read)
    fn.emit(`br label %${join.label}`)
    fn.placeBlock(other)
    jsonCallMethod(emitter, part.receiver, "wrongType", "%r", [])
    fn.emit(`br label %${join.label}`)
    fn.placeBlock(join)
    return
  }
  if (f.kind === JSON_FIELD_TAG) {
    // A tag is checked, not stored: the field holds its one member already.
    const info = place.info
    const field = place.field
    const wire = info === null || field === null ? "" : jsonWireTag(emitter.table, info, field)
    jsonCallMethod(emitter, part.receiver, "tagValue", "%r", [`i8* ${emitter.stringConstant(wire)}`])
    return
  }
  if (f.kind === JSON_FIELD_UNION) {
    emitJsonDecodeUnionValue(emitter, part, f, place)
    return
  }
  let cur = jsonLoad(emitter, place)
  if (f.kind === JSON_FIELD_ARRAY) {
    const read = jsonCallMethod(emitter, part.receiver, jsonDecodeMethod(f), "%r", [
      `${emitter.llvm(f.type)} ${cur}`,
    ])
    jsonStore(emitter, place, read)
    return
  }
  // A string, an object, an array of objects or enums and a map are decoded
  // into what the place holds. A `| null` one is `null`, or what it holds once
  // it holds something.
  if (!f.nullable) {
    emitJsonDecodeInto(emitter, part, f, cur, place)
    return
  }
  const isNull = jsonCallMethod(emitter, part.receiver, "takeNull", "%r", [])
  const empty = fn.newBlock("json.null")
  const value = fn.newBlock("json.value")
  const join = fn.newBlock("json.stored")
  jsonBranch(emitter, isNull, empty.label, value.label)
  fn.placeBlock(empty)
  jsonStore(emitter, place, "null")
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(value)
  cur = emitJsonSomething(emitter, part, f, cur, value.label)
  emitJsonDecodeInto(emitter, part, f, cur, place)
  // The object or map decoded into may be the one just made, which the place does not hold yet.
  if (f.kind === JSON_FIELD_CLASS || f.kind === JSON_FIELD_MAP) {
    jsonStore(emitter, place, cur)
  }
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(join)
}

/**
 * A union's value, decoded into the variant the place holds when the input's
 * tag is that variant's, or into a new one, which the place then holds. A
 * `| null` one is `null` first when the input is.
 */
const emitJsonDecodeUnionValue = (emitter: Emitter, part: JsonPart, f: JsonField, place: JsonPlace): void => {
  const fn = emitter.fn
  if (!f.nullable) {
    emitJsonDecodeUnionInto(emitter, part, f, place)
    return
  }
  const isNull = jsonCallMethod(emitter, part.receiver, "takeNull", "%r", [])
  const empty = fn.newBlock("json.null")
  const value = fn.newBlock("json.value")
  const join = fn.newBlock("json.stored")
  jsonBranch(emitter, isNull, empty.label, value.label)
  fn.placeBlock(empty)
  jsonStore(emitter, place, "null")
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(value)
  emitJsonDecodeUnionInto(emitter, part, f, place)
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(join)
}

/** The union's part called on what `place` holds, and what it answers stored back. */
const emitJsonDecodeUnionInto = (emitter: Emitter, part: JsonPart, f: JsonField, place: JsonPlace): void => {
  const callee = jsonRequestPart(emitter, PART_DECODE_UNION, null, f, part)
  const cur = jsonLoad(emitter, place)
  const got = emitter.fn.emitValue(
    `call ${UNION_TYPE} @${callee}(${jsonObjectType(part.receiver)} %r, ${UNION_TYPE} ${cur})`
  )
  jsonStore(emitter, place, got)
}

/**
 * A new object of the class or map `f` holds, made with no arguments: the
 * part that runs its constructor, as `new C()` does.
 */
const emitJsonNew = (emitter: Emitter, part: JsonPart, f: JsonField): string => {
  const info = f.kind === JSON_FIELD_MAP ? jsonValueMap(emitter, f) : jsonValueClass(emitter, f)
  return emitter.fn.emitValue(
    `call ${jsonObjectType(info)} @${jsonRequestPart(emitter, PART_NEW, info, null, part)}()`
  )
}

/**
 * What a `| null` value that holds `null` is decoded into: `""` for a string,
 * which no input string equals unless it is empty, and a new object, map or
 * array for the others. `cur` is the value, loaded in `from`.
 */
const emitJsonSomething = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  cur: string,
  from: string
): string => {
  const fn = emitter.fn
  const valueType = emitter.llvm(f.type)
  const absent = fn.emitValue(`icmp eq ${valueType} ${cur}, null`)
  if (f.kind === JSON_FIELD_SCALAR) {
    return fn.emitValue(`select i1 ${absent}, i8* ${emitter.stringConstant("")}, i8* ${cur}`)
  }
  const make = fn.newBlock("json.make")
  const into = fn.newBlock("json.into")
  jsonBranch(emitter, absent, make.label, into.label)
  fn.placeBlock(make)
  let made = ""
  if (f.kind === JSON_FIELD_CLASS || f.kind === JSON_FIELD_MAP) {
    made = emitJsonNew(emitter, part, f)
  } else {
    made = emitEmptyArray(emitter)
  }
  const madeEdge = fn.currentBlock().label
  fn.emit(`br label %${into.label}`)
  fn.placeBlock(into)
  return fn.emitValue(`phi ${valueType} [ ${cur}, %${from} ], [ ${made}, %${madeEdge} ]`)
}

/**
 * Decode a string, an object, an array of objects or enums or a map into
 * `target`, and store what comes back into `place`: the string, or the array.
 * An object and a map are decoded where they are, so storing them is the
 * caller's.
 */
const emitJsonDecodeInto = (
  emitter: Emitter,
  part: JsonPart,
  f: JsonField,
  target: string,
  place: JsonPlace
): void => {
  const valueType = emitter.llvm(f.type)
  const self = `${jsonObjectType(part.receiver)} %r`
  if (f.kind === JSON_FIELD_SCALAR) {
    jsonStore(emitter, place, jsonCallMethod(emitter, part.receiver, "string", "%r", [`i8* ${target}`]))
    return
  }
  if (f.kind === JSON_FIELD_CLASS) {
    const callee = jsonRequestPart(emitter, PART_DECODE, jsonValueClass(emitter, f), null, part)
    emitter.fn.emit(`call void @${callee}(${self}, ${valueType} ${target})`)
    return
  }
  if (f.kind === JSON_FIELD_MAP) {
    const callee = jsonRequestPart(
      emitter,
      PART_DECODE_MAP,
      jsonValueMap(emitter, f),
      jsonMapValue(emitter, f),
      part
    )
    emitter.fn.emit(`call void @${callee}(${self}, ${valueType} ${target})`)
    return
  }
  const elem: StructInfo | null = f.kind === JSON_FIELD_CLASS_ARRAY ? jsonValueClass(emitter, f) : null
  const callee = jsonRequestPart(emitter, PART_DECODE_ARRAY, elem, f, part)
  const got = emitter.fn.emitValue(`call ${ARRAY_PTR} @${callee}(${self}, ${ARRAY_PTR} ${target})`)
  jsonStore(emitter, place, got)
}

/**
 * An array of objects or of enums, decoded into the array `%v` and answered.
 * An object goes into the object the array already has at its index, or into
 * a new one pushed past its end, and whatever is left over is dropped. An
 * enum's elements are numbers, with nothing to reuse, so the array is emptied
 * and each member pushed, into the room it already has.
 */
const emitJsonDecodeArrayBody = (emitter: Emitter, part: JsonPart): void => {
  if (part.info === null) {
    const f = jsonPartValue(emitter, part)
    if (f.kind === JSON_FIELD_UNION_ARRAY) {
      emitJsonDecodeUnionArrayBody(emitter, part, f)
    } else {
      emitJsonDecodeEnumArrayBody(emitter, part, f)
    }
    return
  }
  const fn = emitter.fn
  const info = jsonPartInfo(emitter, part)
  const elem = info.type
  const counter = fn.emitAlloca("at", "i64", 8)
  fn.emit(`store i64 0, i64* ${counter}, align 8`)
  const loop = fn.newBlock("json.loop")
  const element = fn.newBlock("json.element")
  const reuse = fn.newBlock("json.reuse")
  const grow = fn.newBlock("json.grow")
  const decode = fn.newBlock("json.decode")
  const end = fn.newBlock("json.end")
  const cut = fn.newBlock("json.cut")
  const done = fn.newBlock("json.done")
  const open = jsonCallMethod(emitter, part.receiver, "beginArray", "%r", [])
  jsonBranch(emitter, open, loop.label, done.label)

  fn.placeBlock(loop)
  const more = jsonCallMethod(emitter, part.receiver, "nextElement", "%r", [])
  jsonBranch(emitter, more, element.label, end.label)

  fn.placeBlock(element)
  const at = fn.emitValue(`load i64, i64* ${counter}, align 8`)
  const has = fn.emitValue(`icmp ult i64 ${at}, ${loadLength(emitter, "%v")}`)
  jsonBranch(emitter, has, reuse.label, grow.label)
  fn.placeBlock(reuse)
  const old = emitElementAt(emitter, "%v", elem, at)
  const reuseEdge = fn.currentBlock().label
  fn.emit(`br label %${decode.label}`)
  fn.placeBlock(grow)
  const made = fn.emitValue(
    `call ${jsonObjectType(info)} @${jsonRequestPart(emitter, PART_NEW, info, null, part)}()`
  )
  emitPushValue(emitter, "%v", elem, made)
  const growEdge = fn.currentBlock().label
  fn.emit(`br label %${decode.label}`)
  fn.placeBlock(decode)
  const target = fn.emitValue(
    `phi ${jsonObjectType(info)} [ ${old}, %${reuseEdge} ], [ ${made}, %${growEdge} ]`
  )
  const callee = jsonRequestPart(emitter, PART_DECODE, info, null, part)
  fn.emit(`call void @${callee}(${jsonObjectType(part.receiver)} %r, ${jsonObjectType(info)} ${target})`)
  const next = fn.emitValue(`add i64 ${at}, 1`)
  fn.emit(`store i64 ${next}, i64* ${counter}, align 8`)
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(end)
  const count = fn.emitValue(`load i64, i64* ${counter}, align 8`)
  const over = fn.emitValue(`icmp ult i64 ${count}, ${loadLength(emitter, "%v")}`)
  jsonBranch(emitter, over, cut.label, done.label)
  fn.placeBlock(cut)
  storeHeaderField(emitter, "%v", 0, count, "i64")
  fn.emit(`br label %${done.label}`)

  fn.placeBlock(done)
  fn.emit(`ret ${ARRAY_PTR} %v`)
}

/**
 * An array of a union's objects: each element decoded by the union's part
 * into the object the array has at its index, which answers that object or
 * a new variant to put there, or into none past the end, where what it
 * answers is pushed. An element that fails before its variant is picked
 * answers `null`, which is not pushed, so the array holds no `null`; one that
 * fails inside its fields answers its object, partly read, as a failed slot
 * does. Whatever is left over is dropped.
 */
const emitJsonDecodeUnionArrayBody = (emitter: Emitter, part: JsonPart, f: JsonField): void => {
  const fn = emitter.fn
  const callee = jsonRequestPart(emitter, PART_DECODE_UNION, null, f, part)
  const self = `${jsonObjectType(part.receiver)} %r`
  const counter = fn.emitAlloca("at", "i64", 8)
  fn.emit(`store i64 0, i64* ${counter}, align 8`)
  const loop = fn.newBlock("json.loop")
  const element = fn.newBlock("json.element")
  const reuse = fn.newBlock("json.reuse")
  const grow = fn.newBlock("json.grow")
  const push = fn.newBlock("json.push")
  const next = fn.newBlock("json.next")
  const end = fn.newBlock("json.end")
  const cut = fn.newBlock("json.cut")
  const done = fn.newBlock("json.done")
  const open = jsonCallMethod(emitter, part.receiver, "beginArray", "%r", [])
  jsonBranch(emitter, open, loop.label, done.label)

  fn.placeBlock(loop)
  const more = jsonCallMethod(emitter, part.receiver, "nextElement", "%r", [])
  jsonBranch(emitter, more, element.label, end.label)

  fn.placeBlock(element)
  const at = fn.emitValue(`load i64, i64* ${counter}, align 8`)
  const has = fn.emitValue(`icmp ult i64 ${at}, ${loadLength(emitter, "%v")}`)
  jsonBranch(emitter, has, reuse.label, grow.label)

  fn.placeBlock(reuse)
  const old = emitElementAt(emitter, "%v", f.union, at)
  const got = fn.emitValue(`call ${UNION_TYPE} @${callee}(${self}, ${UNION_TYPE} ${old})`)
  emitSetElementAt(emitter, "%v", f.union, at, got)
  fn.emit(`br label %${next.label}`)

  fn.placeBlock(grow)
  const made = fn.emitValue(`call ${UNION_TYPE} @${callee}(${self}, ${UNION_TYPE} null)`)
  const absent = fn.emitValue(`icmp eq ${UNION_TYPE} ${made}, null`)
  jsonBranch(emitter, absent, next.label, push.label)
  fn.placeBlock(push)
  emitPushValue(emitter, "%v", f.union, made)
  fn.emit(`br label %${next.label}`)

  fn.placeBlock(next)
  fn.emit(`store i64 ${fn.emitValue(`add i64 ${at}, 1`)}, i64* ${counter}, align 8`)
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(end)
  const count = fn.emitValue(`load i64, i64* ${counter}, align 8`)
  const over = fn.emitValue(`icmp ult i64 ${count}, ${loadLength(emitter, "%v")}`)
  jsonBranch(emitter, over, cut.label, done.label)
  fn.placeBlock(cut)
  storeHeaderField(emitter, "%v", 0, count, "i64")
  fn.emit(`br label %${done.label}`)

  fn.placeBlock(done)
  fn.emit(`ret ${ARRAY_PTR} %v`)
}

/** The field of the variant `info` that holds the tag of `union`. */
const jsonTagFieldOf = (emitter: Emitter, info: StructInfo, union: i32): FieldInfo | null =>
  info.field(emitter.table.tagNameOf(union))

/**
 * A union's object, decoded into `%v` when the input's tag is the tag of the
 * variant `%v` is, or else into a new object of the variant the tag names,
 * and answered: `unionTag` finds the tag, wherever in the object it is, a
 * dispatch on its string picks the variant, and the variant's fields are
 * read on from the tag, or from the object's first key when the tag was not
 * it. A tag no variant gives is `JSON_DECODE_TAG`, and a failure before a
 * variant is picked answers `%v`, `null` included.
 */
const emitJsonDecodeUnionBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const f = jsonPartValue(emitter, part)
  const variants = f.variants
  if (variants.length > 0 && variants[0].jsonUnwrap.length > 0) {
    emitJsonDecodeKindUnionBody(emitter, part, f)
    return
  }
  const tagName = emitter.table.tagNameOf(f.union)
  const self = `${jsonObjectType(part.receiver)} %r`
  const wires: string[] = []
  const targets: string[] = []
  const blocks: IRBlock[] = []
  let key = ""
  for (const info of variants) {
    const field = jsonTagFieldOf(emitter, info, f.union)
    if (field === null) {
      jsonFail(emitter, `\`${info.name}\` has no tag \`${tagName}\``)
      return
    }
    if (key.length === 0) {
      key = field.wireName
    }
    wires.push(jsonWireTag(emitter.table, info, field))
    const block = fn.newBlock("json.variant")
    blocks.push(block)
    targets.push(block.label)
  }
  const dispatch = fn.newBlock("json.tag")
  const failed = fn.newBlock("json.failed")
  const unknown = fn.newBlock("json.unknown")
  // The union's own state: `-1` when its tag was the first key, the offset
  // of its `{` when the tag was read ahead to, `-2` after an error. It stays
  // in this function, so a decoder that decodes no union holds none.
  const start = jsonCallMethod(emitter, part.receiver, "unionTag", "%r", [
    `i8* ${emitter.stringConstant(key)}`,
  ])
  const found = fn.emitValue(`icmp sge i32 ${start}, -1`)
  jsonBranch(emitter, found, dispatch.label, failed.label)
  fn.placeBlock(dispatch)
  emitJsonDispatch(emitter, part, new JsonDispatch(wires, targets, unknown.label))

  let k = 0
  while (k < variants.length && k < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const info = variants[k]
    const block = blocks[k]
    k = k + 1
    const field = jsonTagFieldOf(emitter, info, f.union)
    const member = field === null ? 0 : emitter.table.memberValue(field.type)
    // Spelled here, not by `jsonObjectType`, so the pass leaves no callee's memory behind.
    const object = `%struct.${info.symbol}*`
    fn.placeBlock(block)
    const held = fn.newBlock("json.held")
    const reuse = fn.newBlock("json.reuse")
    const make = fn.newBlock("json.make")
    const into = fn.newBlock("json.into")
    const absent = fn.emitValue(`icmp eq ${UNION_TYPE} %v, null`)
    jsonBranch(emitter, absent, make.label, held.label)
    fn.placeBlock(held)
    const ptr = fn.emitValue(`getelementptr inbounds %union.tagged, ${UNION_TYPE} %v, i32 0, i32 0`)
    const tag = fn.emitValue(`load i32, i32* ${ptr}, align 4`)
    const same = fn.emitValue(`icmp eq i32 ${tag}, ${member}`)
    jsonBranch(emitter, same, reuse.label, make.label)
    fn.placeBlock(reuse)
    const old = fn.emitValue(`bitcast ${UNION_TYPE} %v to ${object}`)
    fn.emit(`br label %${into.label}`)
    fn.placeBlock(make)
    const made = fn.emitValue(`call ${object} @${jsonRequestPart(emitter, PART_NEW, info, null, part)}()`)
    const madeEdge = fn.currentBlock().label
    fn.emit(`br label %${into.label}`)
    fn.placeBlock(into)
    const target = fn.emitValue(`phi ${object} [ ${old}, %${reuse.label} ], [ ${made}, %${madeEdge} ]`)
    const first = jsonCallMethod(emitter, part.receiver, "enterUnion", "%r", [`i32 ${start}`])
    const callee = jsonRequestIn(emitter, info, tagName, part)
    fn.emit(`call void @${callee}(${self}, ${object} ${target}, i1 ${first})`)
    fn.emit(`ret ${UNION_TYPE} ${fn.emitValue(`bitcast ${object} ${target} to ${UNION_TYPE}`)}`)
  }

  fn.placeBlock(unknown)
  jsonCallMethod(emitter, part.receiver, "unknownTag", "%r", [])
  fn.emit(`br label %${failed.label}`)
  fn.placeBlock(failed)
  fn.emit(`ret ${UNION_TYPE} %v`)
}

/**
 * A union whose variants are unwrapped: `unionKind` reads the kind of the
 * value's first token, one byte, and fails the decoding when no variant is
 * that kind; a `switch` on it then decodes the variant of that kind into the
 * variant `%v` holds when it is that one, or into a new one. The token stays
 * held, so the variant's decoding reads it as its first.
 */
const emitJsonDecodeKindUnionBody = (emitter: Emitter, part: JsonPart, f: JsonField): void => {
  const fn = emitter.fn
  const self = `${jsonObjectType(part.receiver)} %r`
  const kinds: i32[] = []
  let mask = 0
  for (const info of f.variants) {
    const kind = jsonUnwrapKind(emitter.program, emitter.table, info)
    if (kind <= 0 || kind > 5) {
      jsonFail(emitter, `\`${info.name}\` is no one JSON kind`)
      return
    }
    kinds.push(kind)
    mask = mask | (1 << kind)
  }
  const kind = jsonCallMethod(emitter, part.receiver, "unionKind", "%r", [`i32 ${mask}`])
  const failed = fn.newBlock("json.failed")
  const blocks: IRBlock[] = []
  const labels: string[] = []
  for (const k of kinds) {
    const block = fn.newBlock("json.variant")
    blocks.push(block)
    labels.push(`i32 ${k}, label %${block.label}`)
  }
  fn.emit(`switch i32 ${kind}, label %${failed.label} [ ${labels.join(" ")} ]`)
  let k = 0
  while (k < f.variants.length && k < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const info = f.variants[k]
    const block = blocks[k]
    k = k + 1
    const field = jsonTagFieldOf(emitter, info, f.union)
    const member = field === null ? 0 : emitter.table.memberValue(field.type)
    // Spelled here, not by `jsonObjectType`, so the pass leaves no callee's memory behind.
    const object = `%struct.${info.symbol}*`
    fn.placeBlock(block)
    const held = fn.newBlock("json.held")
    const reuse = fn.newBlock("json.reuse")
    const make = fn.newBlock("json.make")
    const into = fn.newBlock("json.into")
    const absent = fn.emitValue(`icmp eq ${UNION_TYPE} %v, null`)
    jsonBranch(emitter, absent, make.label, held.label)
    fn.placeBlock(held)
    const ptr = fn.emitValue(`getelementptr inbounds %union.tagged, ${UNION_TYPE} %v, i32 0, i32 0`)
    const tag = fn.emitValue(`load i32, i32* ${ptr}, align 4`)
    const same = fn.emitValue(`icmp eq i32 ${tag}, ${member}`)
    jsonBranch(emitter, same, reuse.label, make.label)
    fn.placeBlock(reuse)
    const old = fn.emitValue(`bitcast ${UNION_TYPE} %v to ${object}`)
    fn.emit(`br label %${into.label}`)
    fn.placeBlock(make)
    const made = fn.emitValue(`call ${object} @${jsonRequestPart(emitter, PART_NEW, info, null, part)}()`)
    const madeEdge = fn.currentBlock().label
    fn.emit(`br label %${into.label}`)
    fn.placeBlock(into)
    const target = fn.emitValue(`phi ${object} [ ${old}, %${reuse.label} ], [ ${made}, %${madeEdge} ]`)
    fn.emit(
      `call void @${jsonRequestPart(emitter, PART_DECODE, info, null, part)}(${self}, ${object} ${target})`
    )
    fn.emit(`ret ${UNION_TYPE} ${fn.emitValue(`bitcast ${object} ${target} to ${UNION_TYPE}`)}`)
  }
  fn.placeBlock(failed)
  fn.emit(`ret ${UNION_TYPE} %v`)
}

/**
 * An array of enums: emptied once the input's array opens, then each element
 * read with `i32` and pushed when it is a member's value. Any other number is
 * `JSON_DECODE_TYPE`, and nothing is pushed for it, so every element the
 * array holds is a member, after an error too.
 */
const emitJsonDecodeEnumArrayBody = (emitter: Emitter, part: JsonPart, f: JsonField): void => {
  const fn = emitter.fn
  const loop = fn.newBlock("json.loop")
  const element = fn.newBlock("json.element")
  const member = fn.newBlock("json.member")
  const other = fn.newBlock("json.other")
  const done = fn.newBlock("json.done")
  const open = jsonCallMethod(emitter, part.receiver, "beginArray", "%r", [])
  const empty = fn.newBlock("json.empty")
  jsonBranch(emitter, open, empty.label, done.label)
  fn.placeBlock(empty)
  storeHeaderField(emitter, "%v", 0, "0", "i64")
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(loop)
  const more = jsonCallMethod(emitter, part.receiver, "nextElement", "%r", [])
  jsonBranch(emitter, more, element.label, done.label)

  fn.placeBlock(element)
  const read = emitJsonEnumRead(emitter, part, f, member, other.label, loop.label)
  emitPushValue(emitter, "%v", f.enumType, read)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(other)
  jsonCallMethod(emitter, part.receiver, "wrongType", "%r", [])
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(done)
  fn.emit(`ret ${ARRAY_PTR} %v`)
}

/**
 * The value a map's next entry starts from, before it is decoded: `null` for
 * a `| null` value, and otherwise what decoding reads into or over — a zero,
 * `false`, `""`, the enum's first member, or a new object, map or array.
 */
const emitJsonFresh = (emitter: Emitter, part: JsonPart, f: JsonField): string => {
  if (f.nullable) {
    return "null"
  }
  if (f.kind === JSON_FIELD_CLASS || f.kind === JSON_FIELD_MAP) {
    return emitJsonNew(emitter, part, f)
  }
  if (
    f.kind === JSON_FIELD_ARRAY ||
    f.kind === JSON_FIELD_CLASS_ARRAY ||
    f.kind === JSON_FIELD_ENUM_ARRAY ||
    f.kind === JSON_FIELD_UNION_ARRAY
  ) {
    return emitEmptyArray(emitter)
  }
  if (f.kind === JSON_FIELD_UNION) {
    // The union's part makes the variant the input's tag names.
    return "null"
  }
  if (f.kind === JSON_FIELD_ENUM) {
    const values = jsonEnumValues(emitter, f)
    return values.length > 0 ? `${values[0]}` : "0"
  }
  if (f.scalar === T_STRING) {
    return emitter.stringConstant("")
  }
  const ty = emitter.llvm(f.type)
  if (ty === "double") {
    return "0.0"
  }
  return ty === "i1" ? "false" : "0"
}

/**
 * A key no field declares, kept in the rest field `map` (`self`): a key the
 * object already gave is a duplicate, one past `maxMapKeys` is refused as a
 * `Map` field's is, and the value read verbatim (`d.restRaw()`) is kept only
 * if the read did not fail. The map's methods are called here, not in
 * `nish/json-typed`, so a program with no rest field links no `Map`.
 */
const emitJsonDecodeRestKey = (
  emitter: Emitter,
  part: JsonPart,
  map: StructInfo,
  self: string,
  loop: string,
  duplicate: string
): void => {
  const fn = emitter.fn
  const room = fn.newBlock("json.rest.room")
  const read = fn.newBlock("json.rest.read")
  const keep = fn.newBlock("json.rest.keep")
  const key = jsonCallMethod(emitter, part.receiver, "key", "%r", [])
  const given = jsonCallMethod(emitter, map, "has", self, [`i8* ${key}`])
  jsonBranch(emitter, given, duplicate, room.label)
  fn.placeBlock(room)
  const allowed = jsonCallMethod(emitter, part.receiver, "mapRoom", "%r", [])
  jsonBranch(emitter, allowed, read.label, loop)
  fn.placeBlock(read)
  const raw = part.receiver.method("restRaw")
  const value = jsonCallMethod(emitter, part.receiver, "restRaw", "%r", [])
  jsonBranch(emitter, jsonDecoderOk(emitter, part), keep.label, loop)
  fn.placeBlock(keep)
  const valueType = raw === null ? "i8*" : emitter.llvm(raw.returnType)
  jsonCallMethod(emitter, map, "set", self, [`i8* ${key}`, `${valueType} ${value}`])
  fn.emit(`br label %${loop}`)
}

/**
 * A map, decoded into the map `%v`: emptied once the input's object opens,
 * then each key read as a string and its value decoded into a slot of its
 * own and `set`, so the map's entries are in the input's order, unless its
 * read failed, when nothing is set. A key past the decoder's `maxMapKeys`,
 * counted over every map of the decoding, is `JSON_DECODE_MAP_LIMIT` before it
 * is read, which bounds what a body of colliding keys costs all the maps'
 * probes together. A key the
 * object gave already is `JSON_DECODE_DUPLICATE` before its value is read,
 * as a field's is (docs/security/json.md, JSON-3).
 */
const emitJsonDecodeMapBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const map = jsonPartInfo(emitter, part)
  const value = jsonPartValue(emitter, part)
  const valueType = emitter.llvm(value.type)
  const slot = fn.emitAlloca("value", valueType, emitter.align(value.type))
  const loop = fn.newBlock("json.loop")
  const room = fn.newBlock("json.room")
  const entry = fn.newBlock("json.entry")
  const fresh = fn.newBlock("json.fresh")
  const keep = fn.newBlock("json.keep")
  const duplicate = fn.newBlock("json.duplicate")
  const done = fn.newBlock("json.done")
  const open = jsonCallMethod(emitter, part.receiver, "beginObject", "%r", [])
  const empty = fn.newBlock("json.empty")
  jsonBranch(emitter, open, empty.label, done.label)
  fn.placeBlock(empty)
  jsonCallMethod(emitter, map, "clear", "%v", [])
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(loop)
  const more = jsonCallMethod(emitter, part.receiver, "nextField", "%r", [])
  jsonBranch(emitter, more, room.label, done.label)

  // The limit is asked before the key is made: a refused key costs nothing.
  fn.placeBlock(room)
  const allowed = jsonCallMethod(emitter, part.receiver, "mapRoom", "%r", [])
  jsonBranch(emitter, allowed, entry.label, loop.label)

  fn.placeBlock(entry)
  const key = jsonCallMethod(emitter, part.receiver, "key", "%r", [])
  const given = jsonCallMethod(emitter, map, "has", "%v", [`i8* ${key}`])
  jsonBranch(emitter, given, duplicate.label, fresh.label)

  fn.placeBlock(fresh)
  const place = new JsonPlace(null, "", null, slot, value.type)
  jsonStore(emitter, place, emitJsonFresh(emitter, part, value))
  emitJsonDecodeValue(emitter, part, value, place)
  // A value whose read failed is no value the input gave, and the map takes
  // nothing for it; the decoding is over, and its count of keys with it.
  jsonBranch(emitter, jsonDecoderOk(emitter, part), keep.label, loop.label)
  fn.placeBlock(keep)
  const decoded = jsonLoad(emitter, place)
  jsonCallMethod(emitter, map, "set", "%v", [`i8* ${key}`, `${valueType} ${decoded}`])
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(duplicate)
  jsonCallMethod(emitter, part.receiver, "duplicateField", "%r", [])
  fn.emit(`br label %${loop.label}`)

  fn.placeBlock(done)
  fn.emit("ret void")
}

// ---- Encoding -----------------------------------------------------------------------------

/**
 * `w.keyQuoted(name, quoted)`: the field's key with its quoting and escaping
 * done at compile time, by the rule `JsonWriter.key` applies at run time.
 */
const emitJsonFieldKey = (emitter: Emitter, part: JsonPart, wireName: string): void => {
  const name = emitter.stringConstant(wireName)
  const quoted = emitter.stringConstant(`${jsonQuote(wireName)}:`)
  jsonCallMethod(emitter, part.receiver, "keyQuoted", "%r", [`i8* ${name}`, `i8* ${quoted}`])
}

/**
 * A class's object: `{`, each field's key and value, `}`. A variant's tag
 * goes first, as its string on the wire, so a decoder reads it with no
 * looking ahead.
 */
const emitJsonEncodeBody = (emitter: Emitter, part: JsonPart): void => {
  const info = jsonPartInfo(emitter, part)
  const fields = jsonFieldsOf(emitter, info)
  emitJsonStopIfFailed(emitter, part)
  jsonCallMethod(emitter, part.receiver, "beginObject", "%r", [])
  for (const f of fields) {
    const field = f.field
    if (field !== null && f.kind === JSON_FIELD_TAG) {
      emitJsonFieldKey(emitter, part, field.wireName)
      const wire = emitter.stringConstant(jsonWireTag(emitter.table, info, field))
      jsonCallMethod(emitter, part.receiver, "string", "%r", [`i8* ${wire}`])
    }
  }
  for (const f of fields) {
    const field = f.field
    if (field !== null && f.kind !== JSON_FIELD_TAG) {
      emitJsonFieldKey(emitter, part, field.wireName)
      emitJsonEncodeValue(emitter, part, f, loadField(emitter, info, "%v", field))
    }
  }
  // The keys the fields do not declare, as the rest field keeps them.
  const rest: FieldInfo | null = info.jsonRest.length === 0 ? null : info.field(info.jsonRest)
  if (rest !== null) {
    emitJsonEncodeRest(emitter, part, structInfoOf(emitter, rest.type), loadField(emitter, info, "%v", rest))
  }
  jsonCallMethod(emitter, part.receiver, "endObject", "%r", [])
  emitter.fn.emit("ret void")
}

/**
 * Return at once when the writer has failed. An object that holds itself,
 * through a `| null` field, an array or a map, is a graph with no end, and
 * this is what ends its encoding: the writer refuses the 65th open container
 * (`JSON_WRITE_TOO_DEEP`), and the recursion stops there instead of running
 * off the stack. It is one load and a branch per object.
 */
const emitJsonStopIfFailed = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const failed = part.receiver.field("failed")
  if (failed === null) {
    jsonFail(emitter, `\`${part.receiver.name}\` has no \`failed\``)
    return
  }
  const code = loadField(emitter, part.receiver, "%r", failed)
  const ok = fn.emitValue(`icmp eq ${emitter.llvm(failed.type)} ${code}, 0`)
  const stop = fn.newBlock("json.stop")
  const write = fn.newBlock("json.write")
  jsonBranch(emitter, ok, write.label, stop.label)
  fn.placeBlock(stop)
  fn.emit("ret void")
  fn.placeBlock(write)
}

/** Write one value, `value`, of the shape `f`. */
const emitJsonEncodeValue = (emitter: Emitter, part: JsonPart, f: JsonField, value: string): void => {
  const fn = emitter.fn
  const valueType = emitter.llvm(f.type)
  const self = `${jsonObjectType(part.receiver)} %r`
  const helper = jsonEncodeHelper(f)
  if (helper.length > 0) {
    jsonCallSig(emitter, jsonHelper(emitter, part, helper), [self, `${valueType} ${value}`])
    return
  }
  if (f.kind === JSON_FIELD_SCALAR) {
    jsonCallMethod(emitter, part.receiver, jsonScalarMethod(f.scalar), "%r", [`${valueType} ${value}`])
    return
  }
  if (f.kind === JSON_FIELD_ENUM) {
    emitJsonEncodeEnum(emitter, part, f.enumType, value)
    return
  }
  let write = ""
  if (f.kind === JSON_FIELD_UNION) {
    write = `call void @${jsonRequestPart(emitter, PART_ENCODE_UNION, null, f, part)}(${self}, ${valueType} ${value})`
  } else if (f.kind === JSON_FIELD_CLASS) {
    write = `call void @${jsonRequestPart(emitter, PART_ENCODE, jsonValueClass(emitter, f), null, part)}(${self}, ${valueType} ${value})`
  } else if (f.kind === JSON_FIELD_MAP) {
    const callee = jsonRequestPart(
      emitter,
      PART_ENCODE_MAP,
      jsonValueMap(emitter, f),
      jsonMapValue(emitter, f),
      part
    )
    write = `call void @${callee}(${self}, ${valueType} ${value})`
  } else {
    const elem: StructInfo | null = f.kind === JSON_FIELD_CLASS_ARRAY ? jsonValueClass(emitter, f) : null
    write = `call void @${jsonRequestPart(emitter, PART_ENCODE_ARRAY, elem, f, part)}(${self}, ${valueType} ${value})`
  }
  if (!f.nullable) {
    fn.emit(write)
    return
  }
  const absent = fn.emitValue(`icmp eq ${valueType} ${value}, null`)
  const empty = fn.newBlock("json.null")
  const some = fn.newBlock("json.value")
  const join = fn.newBlock("json.written")
  jsonBranch(emitter, absent, empty.label, some.label)
  fn.placeBlock(empty)
  jsonCallMethod(emitter, part.receiver, "nullValue", "%r", [])
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(some)
  fn.emit(write)
  fn.emit(`br label %${join.label}`)
  fn.placeBlock(join)
}

/** An array of objects or of enums: `[`, each element's encoding, `]`. */
const emitJsonEncodeArrayBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const info = part.info
  const counter = fn.emitAlloca("at", "i64", 8)
  fn.emit(`store i64 0, i64* ${counter}, align 8`)
  const loop = fn.newBlock("json.loop")
  const body = fn.newBlock("json.element")
  const end = fn.newBlock("json.end")
  jsonCallMethod(emitter, part.receiver, "beginArray", "%r", [])
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(loop)
  const at = fn.emitValue(`load i64, i64* ${counter}, align 8`)
  const more = fn.emitValue(`icmp ult i64 ${at}, ${loadLength(emitter, "%v")}`)
  jsonBranch(emitter, more, body.label, end.label)
  fn.placeBlock(body)
  const f = jsonPartValue(emitter, part)
  if (info === null && f.kind === JSON_FIELD_UNION_ARRAY) {
    const element = emitElementAt(emitter, "%v", f.union, at)
    const callee = jsonRequestPart(emitter, PART_ENCODE_UNION, null, f, part)
    fn.emit(`call void @${callee}(${jsonObjectType(part.receiver)} %r, ${UNION_TYPE} ${element})`)
  } else if (info === null) {
    emitJsonEncodeEnum(emitter, part, f.enumType, emitElementAt(emitter, "%v", f.enumType, at))
  } else {
    const element = emitElementAt(emitter, "%v", info.type, at)
    const callee = jsonRequestPart(emitter, PART_ENCODE, info, null, part)
    fn.emit(`call void @${callee}(${jsonObjectType(part.receiver)} %r, ${jsonObjectType(info)} ${element})`)
  }
  fn.emit(`store i64 ${fn.emitValue(`add i64 ${at}, 1`)}, i64* ${counter}, align 8`)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(end)
  jsonCallMethod(emitter, part.receiver, "endArray", "%r", [])
  fn.emit("ret void")
}

/**
 * A union's object: a `switch` on the tag every variant keeps first, to the
 * variant's own encoding. Every value of the union is one of its variants,
 * whose tags are the `switch`'s labels, so its default is never taken; it
 * writes `null`, so the key already written still has a value, and returns
 * rather than being `unreachable`, which no proof here backs.
 */
const emitJsonEncodeUnionBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const f = jsonPartValue(emitter, part)
  const self = `${jsonObjectType(part.receiver)} %r`
  const ptr = fn.emitValue(`getelementptr inbounds %union.tagged, ${UNION_TYPE} %v, i32 0, i32 0`)
  const tag = fn.emitValue(`load i32, i32* ${ptr}, align 4`)
  const other = fn.newBlock("json.other")
  const members: i32[] = []
  const blocks: IRBlock[] = []
  const labels: string[] = []
  for (const info of f.variants) {
    const field = jsonTagFieldOf(emitter, info, f.union)
    const member = field === null ? 0 : emitter.table.memberValue(field.type)
    const block = fn.newBlock("json.variant")
    blocks.push(block)
    if (!jsonHas(members, member)) {
      members.push(member)
      labels.push(`i32 ${member}, label %${block.label}`)
    }
  }
  fn.emit(`switch i32 ${tag}, label %${other.label} [ ${labels.join(" ")} ]`)
  let k = 0
  while (k < f.variants.length && k < blocks.length) {
    // Both read before any call, which ends what the loop's test proved.
    const info = f.variants[k]
    const block = blocks[k]
    k = k + 1
    // Spelled here, not by `jsonObjectType`, so the pass leaves no callee's memory behind.
    const object = `%struct.${info.symbol}*`
    fn.placeBlock(block)
    const value = fn.emitValue(`bitcast ${UNION_TYPE} %v to ${object}`)
    fn.emit(
      `call void @${jsonRequestPart(emitter, PART_ENCODE, info, null, part)}(${self}, ${object} ${value})`
    )
    fn.emit("ret void")
  }
  fn.placeBlock(other)
  jsonCallMethod(emitter, part.receiver, "nullValue", "%r", [])
  fn.emit("ret void")
}

/**
 * The entries of a class's rest field `map` (`self`), each key and its raw
 * value (`jsonEncodeRaw`), in the order the keys were added, as more members
 * of the object being written.
 */
const emitJsonEncodeRest = (emitter: Emitter, part: JsonPart, map: StructInfo, self: string): void => {
  const fn = emitter.fn
  const cursor = fn.emitAlloca("rest", "i32", 4)
  const loop = fn.newBlock("json.rest.loop")
  const body = fn.newBlock("json.rest.entry")
  const end = fn.newBlock("json.rest.end")
  const first = jsonCallMethod(emitter, map, "walkNext", self, ["i32 0"])
  fn.emit(`store i32 ${first}, i32* ${cursor}, align 4`)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(loop)
  const at = fn.emitValue(`load i32, i32* ${cursor}, align 4`)
  const live = fn.emitValue(`icmp sge i32 ${at}, 0`)
  jsonBranch(emitter, live, body.label, end.label)
  fn.placeBlock(body)
  const key = jsonCallMethod(emitter, map, "keyAt", self, [`i32 ${at}`, jsonNoEntry(emitter, map, "keyAt")])
  jsonCallMethod(emitter, part.receiver, "key", "%r", [`i8* ${key}`])
  const raw = jsonCallMethod(emitter, map, "valueAt", self, [
    `i32 ${at}`,
    jsonNoEntry(emitter, map, "valueAt"),
  ])
  const write = jsonHelper(emitter, part, "jsonEncodeRaw")
  const rawType = write.paramTypes.length < 2 ? "i8*" : emitter.llvm(write.paramTypes[1])
  jsonCallSig(emitter, write, [`${jsonObjectType(part.receiver)} %r`, `${rawType} ${raw}`])
  const after = fn.emitValue(`add i32 ${at}, 1`)
  const next = jsonCallMethod(emitter, map, "walkNext", self, [`i32 ${after}`])
  fn.emit(`store i32 ${next}, i32* ${cursor}, align 4`)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(end)
}

/**
 * A map: `{`, then each live entry in the map's order, its key and its
 * value's encoding, then `}`. The entries are walked as a `for...of` over
 * `keys()` walks them (`walkNext`, `keyAt`, `valueAt`); nothing an encoding
 * calls changes a map, so no entry moves under the walk.
 */
const emitJsonEncodeMapBody = (emitter: Emitter, part: JsonPart): void => {
  const fn = emitter.fn
  const map = jsonPartInfo(emitter, part)
  const value = jsonPartValue(emitter, part)
  emitJsonStopIfFailed(emitter, part)
  const cursor = fn.emitAlloca("at", "i32", 4)
  const loop = fn.newBlock("json.loop")
  const body = fn.newBlock("json.entry")
  const end = fn.newBlock("json.end")
  jsonCallMethod(emitter, part.receiver, "beginObject", "%r", [])
  const first = jsonCallMethod(emitter, map, "walkNext", "%v", ["i32 0"])
  fn.emit(`store i32 ${first}, i32* ${cursor}, align 4`)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(loop)
  const at = fn.emitValue(`load i32, i32* ${cursor}, align 4`)
  const live = fn.emitValue(`icmp sge i32 ${at}, 0`)
  jsonBranch(emitter, live, body.label, end.label)
  fn.placeBlock(body)
  const key = jsonCallMethod(emitter, map, "keyAt", "%v", [`i32 ${at}`, jsonNoEntry(emitter, map, "keyAt")])
  jsonCallMethod(emitter, part.receiver, "key", "%r", [`i8* ${key}`])
  emitJsonEncodeValue(
    emitter,
    part,
    value,
    jsonCallMethod(emitter, map, "valueAt", "%v", [`i32 ${at}`, jsonNoEntry(emitter, map, "valueAt")])
  )
  const after = fn.emitValue(`add i32 ${at}, 1`)
  const next = jsonCallMethod(emitter, map, "walkNext", "%v", [`i32 ${after}`])
  fn.emit(`store i32 ${next}, i32* ${cursor}, align 4`)
  fn.emit(`br label %${loop.label}`)
  fn.placeBlock(end)
  jsonCallMethod(emitter, part.receiver, "endObject", "%r", [])
  fn.emit("ret void")
}
