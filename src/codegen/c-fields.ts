// The lowering of a C struct LLVM's own struct type cannot say: a packed or
// over-aligned one, one whose fields share bytes, and one with bitfields
// (docs/wp99-native-interop.md §6.3).
//
// Such a struct is `{ [N x i8] }` in the IR (`StructInfo.byteBody`), so LLVM
// adds no padding of its own, and each field is reached at the byte offset the
// checker computed (`layoutMarked`). Every access then states the alignment its
// address really has: a load without one claims the type's natural alignment,
// which a packed field does not have, and a wrong claim is a crash on a machine
// that traps or a wrong value from a vectorised loop.

import { accessAlign, intBits, isUnsigned } from "../checker/types"
import { FieldInfo, StructInfo } from "../checker/program"
import { alignAt, layoutMarked } from "../checker/c-layout"
import { C_ABI_WIN64 } from "./c-abi"
import { cAbiFor } from "./by-value"
import { structTypeName } from "./classes"
import { Emitter } from "./emit"

/** The alignment the arena (`nish_alloc_struct`) gives every object. */
const ARENA_ALIGN: i32 = 8

/**
 * The `, align N` of an access to a value of type `type` inside `field` of an
 * `info` that sits at an address aligned to `place`. An ordinary struct in its
 * natural place keeps the suffix every other access has, which is empty when
 * attributes are off; any other states its alignment always, because leaving
 * it out claims the natural one.
 */
export const accessSuffix = (
  emitter: Emitter,
  info: StructInfo,
  field: FieldInfo,
  place: i32,
  type: i32
): string => {
  if (!info.byteBody && place >= info.align) {
    return emitter.alignSuffix(type)
  }
  const natural = accessAlign(emitter.table.alignWithPointer(type, emitter.pointerBytes()))
  const at = alignAt(place, field.offset)
  return `, align ${at < natural ? at : natural}`
}

/** The address of byte `offset` of the byte-bodied `receiver`, as an `i8*`. */
const structBytePointer = (emitter: Emitter, info: StructInfo, receiver: string, offset: i32): string => {
  const ty = structTypeName(info)
  return emitter.fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 0, i64 ${offset}`)
}

/**
 * The address of `field` in the byte-bodied `receiver`: a `T*` for a scalar and
 * for the first element of a C array, a `%struct.N*` for a nested struct.
 */
export const byteFieldPointer = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo
): string => {
  const raw = structBytePointer(emitter, info, receiver, field.offset)
  const nested = field.nested
  const ty = nested !== null ? structTypeName(nested) : emitter.llvm(field.type)
  return ty === "i8" ? raw : emitter.fn.emitValue(`bitcast i8* ${raw} to ${ty}*`)
}

/** The bits of the whole bytes a bitfield touches, the width it is loaded at. */
const unitBits = (field: FieldInfo): i32 => ((field.bitOffset + field.bitWidth + 7) >> 3) * 8

/** The address of the bytes a bitfield touches, as an integer of `unitBits`. */
const bitsPointer = (emitter: Emitter, info: StructInfo, receiver: string, field: FieldInfo): string => {
  const raw = structBytePointer(emitter, info, receiver, field.offset)
  const bits = unitBits(field)
  return bits === 8 ? raw : emitter.fn.emitValue(`bitcast i8* ${raw} to i${bits}*`)
}

/** `value` of `from` bits as `to` bits, keeping the sign of a signed one. */
const resized = (emitter: Emitter, value: string, from: i32, to: i32, unsigned: boolean): string => {
  if (from === to) {
    return value
  }
  const widen = unsigned ? "zext" : "sext"
  const op = from > to ? "trunc" : widen
  return emitter.fn.emitValue(`${op} i${from} ${value} to i${to}`)
}

/**
 * Reads the bitfield `field`: only the bytes it touches are loaded, so a
 * neighbour on another byte is not read, and two shifts drop the bits around
 * it and extend it as its type's sign asks.
 */
export const loadBits = (emitter: Emitter, info: StructInfo, receiver: string, field: FieldInfo): string => {
  const bits = unitBits(field)
  const unsigned = isUnsigned(field.type)
  const ptr = bitsPointer(emitter, info, receiver, field)
  let value = emitter.fn.emitValue(`load i${bits}, i${bits}* ${ptr}, align 1`)
  const above = bits - field.bitOffset - field.bitWidth
  if (above > 0) {
    value = emitter.fn.emitValue(`shl i${bits} ${value}, ${above}`)
  }
  if (bits > field.bitWidth) {
    value = emitter.fn.emitValue(`${unsigned ? "lshr" : "ashr"} i${bits} ${value}, ${bits - field.bitWidth}`)
  }
  return resized(emitter, value, bits, intBits(field.type), unsigned)
}

/**
 * Writes the bitfield `field`, keeping the bits around it: `value` is cut to the
 * field's width, as C's assignment cuts it.
 */
export const storeBits = (
  emitter: Emitter,
  info: StructInfo,
  receiver: string,
  field: FieldInfo,
  value: string
): void => {
  const bits = unitBits(field)
  const width = field.bitWidth
  const wide = resized(emitter, value, intBits(field.type), bits, true)
  const ptr = bitsPointer(emitter, info, receiver, field)
  if (bits === width) {
    emitter.fn.emit(`store i${bits} ${wide}, i${bits}* ${ptr}, align 1`)
    return
  }
  // The mask is computed rather than written: at 72 bits it is no `i64`.
  let mask = emitter.fn.emitValue(`lshr i${bits} -1, ${bits - width}`)
  let placed = emitter.fn.emitValue(`and i${bits} ${wide}, ${mask}`)
  if (field.bitOffset > 0) {
    mask = emitter.fn.emitValue(`shl i${bits} ${mask}, ${field.bitOffset}`)
    placed = emitter.fn.emitValue(`shl i${bits} ${placed}, ${field.bitOffset}`)
  }
  const keep = emitter.fn.emitValue(`xor i${bits} ${mask}, -1`)
  const old = emitter.fn.emitValue(`load i${bits}, i${bits}* ${ptr}, align 1`)
  const rest = emitter.fn.emitValue(`and i${bits} ${old}, ${keep}`)
  const merged = emitter.fn.emitValue(`or i${bits} ${rest}, ${placed}`)
  emitter.fn.emit(`store i${bits} ${merged}, i${bits}* ${ptr}, align 1`)
}

/**
 * `info.size` bytes of the arena at `info`'s alignment, as an `i8*`. The arena
 * aligns to 8, so a wider struct asks for the difference too and steps over
 * the bytes before the first aligned one.
 */
export const structBytes = (emitter: Emitter, info: StructInfo): string => {
  const alloc = emitter.useRuntime("nish_alloc_struct")
  const align = objectAlign(info)
  if (align <= ARENA_ALIGN) {
    return emitter.fn.emitValue(`call i8* ${alloc}(i64 ${info.size})`)
  }
  const raw = emitter.fn.emitValue(`call i8* ${alloc}(i64 ${info.size + align - ARENA_ALIGN})`)
  const address = emitter.fn.emitValue(`ptrtoint i8* ${raw} to i64`)
  const below = emitter.fn.emitValue(`sub i64 0, ${address}`)
  const skip = emitter.fn.emitValue(`and i64 ${below}, ${align - 1}`)
  return emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${raw}, i64 ${skip}`)
}

/**
 * The alignment `structBytes` and a stack slot give an object of `info`. Only a
 * marked C layout asks for more than the arena's: C may rely on it. A class of
 * Nish's own with a vector field stays at 8, which is what its loads state.
 */
export const objectAlign = (info: StructInfo): i32 =>
  info.byteBody && info.align > ARENA_ALIGN ? info.align : ARENA_ALIGN

/**
 * Lays the marked structs among `infos` out again for Windows, whose compilers
 * give a bitfield a unit of its declared type rather than the next free bits.
 * The checker computed every other target's layout, which is one and the same.
 */
export const layoutForWindows = (emitter: Emitter, infos: StructInfo[]): void => {
  if (cAbiFor(emitter) !== C_ABI_WIN64) {
    return
  }
  for (const info of infos) {
    relayout(emitter, info)
  }
}

/** `info` after the structs nested in it, whose sizes it reads. */
const relayout = (emitter: Emitter, info: StructInfo): void => {
  if (!info.byteBody) {
    return
  }
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null) {
      relayout(emitter, nested)
    }
    for (const payload of field.tagged) {
      const member = payload.nested
      if (member !== null) {
        relayout(emitter, member)
      }
    }
  }
  layoutMarked(emitter.table, info, emitter.pointerBytes(), true)
}
