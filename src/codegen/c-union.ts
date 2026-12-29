// The crossing of a tagged C union (docs/wp99-native-interop.md §6.3): a field
// of a `declare class` whose type is a union of interfaces.
//
// C keeps the tag in a field of the enclosing struct and lets the members share
// one storage beside it. A union here is a pointer to an object that starts
// with its tag. So the two never share an object: a read copies the member the
// tag names into a new object, and a write copies the object's payload into the
// storage and sets the tag with it. Nothing points into C's storage afterwards,
// so a later write to the union cannot change what an earlier read answered.

import { FieldInfo, StructInfo } from "../checker/program"
import { alignAt } from "../checker/c-layout"
import { UNION_TYPE, isUnsigned } from "../checker/types"
import { emitPanicTail } from "./builtins"
import { byteFieldPointer, objectAlign, structBytes } from "./c-fields"
import { arenaObject, copyStruct, loadField, storeField, structInfoOf, structTypeName } from "./classes"
import { Emitter } from "./emit"
import { IRBlock } from "./ir"
import { internalErrorFor } from "../support/ice"

/** The tag of `field`, which the checker found for every union it accepted. */
const tagFieldOf = (emitter: Emitter, field: FieldInfo): FieldInfo => {
  const tag = field.tagBy
  if (tag !== null) {
    return tag
  }
  process.exit(internalErrorFor(`emitter: no tag for the C union \`${field.name}\``, emitter.opts.json))
}

/** `value` as an `i8*`, for a `%struct` pointer. */
const recordBytes = (emitter: Emitter, info: StructInfo, value: string): string =>
  emitter.fn.emitValue(`bitcast ${structTypeName(info)}* ${value} to i8*`)

/** An `i32` integer from `value`, of the C tag's type. */
const widenedTag = (emitter: Emitter, tag: FieldInfo, value: string): string => {
  const ty = emitter.llvm(tag.type)
  const widen = isUnsigned(tag.type) ? "zext" : "sext"
  return ty === "i32" ? value : emitter.fn.emitValue(`${widen} ${ty} ${value} to i32`)
}

/**
 * Reads the union `field` of the `info` at `receiver`: a new object of the
 * variant the C tag names. A tag no variant has is the `ffi-tag` panic, since
 * the bytes then hold a member the class does not describe.
 */
export const loadCUnion = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  place: i32
): string => {
  const fn = emitter.fn
  const tag = tagFieldOf(emitter, field)
  const value = widenedTag(emitter, tag, loadField(emitter, info, receiver, tag, false, place))
  const unknown = fn.newBlock("union.unknown")
  const done = fn.newBlock("union.read")
  const arms = field.tagged.map((_payload) => fn.newBlock("union.member"))
  emitTagSwitch(emitter, field, value, unknown, arms)
  fn.placeBlock(unknown)
  emitPanicTail(
    emitter,
    emitter.stringConstant(
      `\`${info.name}.${field.name}\` was read while \`${tag.name}\` names no member of the union`
    )
  )
  const incoming: string[] = []
  const variants = emitter.table.variantsOf(field.type)
  let i = 0
  while (i < arms.length && i < variants.length && i < field.tagged.length) {
    fn.placeBlock(arms[i])
    const read = readMember(
      emitter,
      info,
      receiver,
      field.tagged[i],
      variants[i],
      tagValueAt(field, i),
      place
    )
    incoming.push(`[ ${read}, %${fn.currentBlock().label} ]`)
    fn.emit(`br label %${done.label}`)
    i = i + 1
  }
  fn.placeBlock(done)
  return fn.emitValue(`phi ${UNION_TYPE} ${incoming.join(", ")}`)
}

/** Branches to the arm of the member whose tag `value` is, and to `other` for a value of no member. */
const emitTagSwitch = (
  emitter: Emitter,
  field: FieldInfo,
  value: string,
  other: IRBlock,
  arms: IRBlock[]
): void => {
  const table: string[] = []
  let i = 0
  while (i < arms.length) {
    table.push(`    i32 ${tagValueAt(field, i)}, label %${arms[i].label}`)
    i = i + 1
  }
  emitter.fn.emit(`switch i32 ${value}, label %${other.label} [\n${table.join("\n")}\n  ]`)
}

const tagValueAt = (field: FieldInfo, i: i32): i32 =>
  i >= 0 && i < field.tagValues.length ? field.tagValues[i] : 0

/** A new object of `variant` holding a copy of `payload`, as the union's pointer. */
const readMember = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  payload: FieldInfo,
  variant: i32,
  tagValue: i32,
  place: i32
): string => {
  const holder = structInfoOf(emitter, variant)
  let held = ""
  const nested = payload.nested
  if (nested !== null) {
    const from = recordBytes(emitter, nested, byteFieldPointer(emitter, info, receiver, payload))
    const copy = structBytes(emitter, nested)
    copyStruct(emitter, copy, objectAlign(nested), from, alignAt(place, payload.offset), nested.size)
    held = emitter.fn.emitValue(`bitcast i8* ${copy} to ${structTypeName(nested)}*`)
  } else {
    held = loadField(emitter, info, receiver, payload, false, place)
  }
  const object = arenaObject(emitter, holder)
  let i = 0
  for (const inner of holder.fields) {
    storeField(emitter, holder, object, inner, i === 0 ? `${tagValue}` : held)
    i = i + 1
  }
  return emitter.fn.emitValue(`bitcast ${structTypeName(holder)}* ${object} to ${UNION_TYPE}`)
}

/**
 * Writes `value`, a union's pointer, to the union `field` of the `info` at
 * `receiver`: the bytes of the variant's payload, and the C tag that names it,
 * in one step, so the two never disagree.
 */
export const storeCUnion = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  value: string,
  place: i32
): void => {
  const fn = emitter.fn
  const tag = tagFieldOf(emitter, field)
  const at = fn.emitValue(`getelementptr inbounds %union.tagged, ${UNION_TYPE} ${value}, i32 0, i32 0`)
  const chosen = fn.emitValue(`load i32, i32* ${at}, align 4`)
  const none = fn.newBlock("union.none")
  const done = fn.newBlock("union.written")
  const arms = field.tagged.map((_payload) => fn.newBlock("union.store"))
  emitTagSwitch(emitter, field, chosen, none, arms)
  // A union's value always has one of its variants' tags.
  fn.placeBlock(none)
  fn.emit("unreachable")
  const variants = emitter.table.variantsOf(field.type)
  let i = 0
  while (i < arms.length && i < variants.length && i < field.tagged.length) {
    fn.placeBlock(arms[i])
    writeMember(emitter, info, receiver, field.tagged[i], variants[i], value, place)
    storeField(emitter, info, receiver, tag, `${tagValueAt(field, i)}`, place)
    fn.emit(`br label %${done.label}`)
    i = i + 1
  }
  fn.placeBlock(done)
}

/** Copies the payload of `value`, a `variant`, to the union's storage. */
const writeMember = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  payload: FieldInfo,
  variant: i32,
  value: string,
  place: i32
): void => {
  const holder = structInfoOf(emitter, variant)
  const object = emitter.fn.emitValue(`bitcast ${UNION_TYPE} ${value} to ${structTypeName(holder)}*`)
  const inner = holder.field(payload.name)
  if (inner === null) {
    process.exit(internalErrorFor(`emitter: \`${holder.name}\` lost its payload`, emitter.opts.json))
  }
  const held = loadField(emitter, holder, object, inner)
  const nested = payload.nested
  if (nested === null) {
    storeField(emitter, info, receiver, payload, held, place)
    return
  }
  const to = recordBytes(emitter, nested, byteFieldPointer(emitter, info, receiver, payload))
  copyStruct(
    emitter,
    to,
    alignAt(place, payload.offset),
    recordBytes(emitter, nested, held),
    nested.align,
    nested.size
  )
}
