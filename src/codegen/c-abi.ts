import { bitfieldBytes } from "../checker/c-layout"
import { FieldInfo, StructInfo } from "../checker/program"
import { roundUpTo } from "../checker/structs"
import { TypeTable } from "../checker/types"

// How a C struct passed by value reaches C on each target (WP99 S5).
//
// LLVM leaves this to the front end: it lowers scalars, but which registers
// carry a struct is C's rule, and clang writes the answer into the IR it emits.
// This file gives clang's answer for every shape a `declare class` can have, so
// a Nish call and a clang-compiled callee agree. A disagreement links and runs
// with the wrong bytes, so `tests/abi-conformance/` holds each answer to
// `clang --target=<triple> -S -emit-llvm` and runs the host's against C.

/** The calling conventions a struct is classified for. */
export const C_ABI_SYSV: i32 = 0
const C_ABI_AAPCS64: i32 = 1
const C_ABI_APPLE_ARM64: i32 = 2
export const C_ABI_WIN64: i32 = 3
export const C_ABI_WASM32: i32 = 4

/** The struct travels as the values `CPassing.parts` lists. */
export const PASS_PARTS: i32 = 0
/** LLVM's `byval`: the backend copies the struct into the argument area. */
export const PASS_BYVAL: i32 = 1
/** The address of a copy the caller made. */
const PASS_POINTER: i32 = 2
/** A result C writes through a hidden first pointer. */
export const PASS_SRET: i32 = 3

/** The largest struct any convention here passes in registers: four doubles. */
const LARGEST_IN_REGISTERS: i32 = 32

/** SysV's argument registers: `rdi` to `r9`, and `xmm0` to `xmm7`. */
const SYSV_INTEGER_REGISTERS: i32 = 6
const SYSV_SSE_REGISTERS: i32 = 8

/** One value a struct is passed as: its LLVM type, and where in the struct its bytes are. */
export class CPart {
  type: string
  offset: i32

  constructor(type: string, offset: i32) {
    this.type = type
    this.offset = offset
  }
}

/** One scalar of a struct: its LLVM type, the bytes it is in, and what an ABI asks of it. */
class CLeaf {
  type: string
  offset: i32
  /** The bytes it covers; those its bits touch, for a bitfield. */
  bytes: i32
  /** The bytes of its type, which are the same but for a bitfield. */
  width: i32
  /** Whether it, and every struct it is nested in, is at a multiple of its alignment. A bitfield itself always counts as one. */
  aligned: boolean
  /** Its first bit in the byte at `offset`, for a bitfield; -1 for any other. */
  bit: i32

  constructor(type: string, offset: i32, bytes: i32, width: i32, aligned: boolean, bit: i32) {
    this.type = type
    this.offset = offset
    this.bytes = bytes
    this.width = width
    this.aligned = aligned
    this.bit = bit
  }

  /** Whether any of its bytes is one of the eight from `start`. */
  touches(start: i32): boolean {
    return this.offset < start + 8 && this.offset + this.bytes > start
  }

  /** Whether an integer or float of its type at `start` holds it whole and nothing else of its own. */
  fillsFrom(start: i32): boolean {
    return this.offset === start && this.bit <= 0 && this.bytes === this.width
  }

  /** The bits from `start` to the end of its type, laid from its first bit as clang reads a bitfield. */
  reach(start: i32): i32 {
    return (this.offset - start + this.width) * 8 + (this.bit > 0 ? this.bit : 0)
  }
}

/** How one struct crosses. */
export class CPassing {
  /** The values of `PASS_PARTS`, in order. */
  parts: CPart[]
  /** What the ABI says of each part beyond its type, with a leading space, or empty. */
  attribute: string
  /** One of the `PASS_` modes. */
  mode: i32
  /** The alignment `PASS_BYVAL` and `PASS_SRET` state. */
  align: i32

  constructor(mode: i32, parts: CPart[], attribute: string, align: i32) {
    this.mode = mode
    this.parts = parts
    this.attribute = attribute
    this.align = align
  }
}

/** The SysV argument registers the arguments so far have left. */
export class CRegisters {
  integer: i32
  sse: i32

  constructor() {
    this.integer = SYSV_INTEGER_REGISTERS
    this.sse = SYSV_SSE_REGISTERS
  }

  /** Counts an argument that is one scalar and starts with its LLVM type; with no register left it takes none. */
  takeScalar(type: string): void {
    if (!isSse(type)) {
      this.integer = this.integer > 0 ? this.integer - 1 : 0
    } else if (this.sse > 0) {
      this.sse = this.sse - 1
    }
  }
}

/** The convention of `triple`, one of `supportedTargets`. */
export const cAbiOf = (triple: string): i32 => {
  if (triple.startsWith("wasm32")) {
    return C_ABI_WASM32
  }
  if (triple.endsWith("windows-gnu")) {
    return C_ABI_WIN64
  }
  if (triple.startsWith("aarch64")) {
    return triple.endsWith("darwin") ? C_ABI_APPLE_ARM64 : C_ABI_AAPCS64
  }
  return C_ABI_SYSV
}

/** How an argument of the struct `info` is passed after the arguments `registers` counted, which it updates. */
export const classifyArgument = (
  table: TypeTable,
  info: StructInfo,
  abi: i32,
  registers: CRegisters
): CPassing => {
  if (abi === C_ABI_SYSV) {
    return classifySysvArgument(table, info, registers)
  }
  if (abi === C_ABI_WIN64) {
    return fitsWinRegister(info.size) ? inInteger(info.size) : inMemory(PASS_POINTER, info.align)
  }
  const leaves = leavesOf(table, info, abi === C_ABI_WASM32 ? 4 : 8)
  if (abi === C_ABI_WASM32) {
    return isOneScalar(info, leaves) ? inOneScalar(leaves) : inMemory(PASS_BYVAL, info.align)
  }
  const wide = holdsWide(info)
  const floats = homogeneousFloats(table, info, leaves)
  if (floats > 0) {
    // AAPCS64 gives the aggregate's stack slot 8-byte alignment, or 16 when a
    // member has it; Apple packs stack arguments to their natural alignment.
    const slot = wide ? " alignstack(16)" : " alignstack(8)"
    return inParts([floatsPart(leaves, floats)], abi === C_ABI_AAPCS64 ? slot : "")
  }
  if (info.size > 16) {
    return inMemory(PASS_POINTER, info.align)
  }
  // Two registers that start at an even one, for a struct aligned to 16. AAPCS64
  // asks that of the members and ignores the struct's own attribute, and Apple
  // counts both.
  if (abi === C_ABI_AAPCS64 ? wide : info.align >= 16) {
    return inParts([new CPart("i128", 0)], "")
  }
  return inParts([new CPart(info.size > 8 ? "[2 x i64]" : "i64", 0)], "")
}

/** How a result of the struct `info`, whose LLVM type is `body`, comes back. */
export const classifyResult = (table: TypeTable, info: StructInfo, abi: i32, body: string): CPassing => {
  if (abi === C_ABI_WIN64) {
    return fitsWinRegister(info.size) ? inInteger(info.size) : inMemory(PASS_SRET, info.align)
  }
  const leaves = leavesOf(table, info, abi === C_ABI_WASM32 ? 4 : 8)
  if (abi === C_ABI_WASM32) {
    return isOneScalar(info, leaves) ? inOneScalar(leaves) : inMemory(PASS_SRET, info.align)
  }
  if (abi === C_ABI_SYSV) {
    return info.size > 16 || !leavesAligned(leaves)
      ? inMemory(PASS_SRET, info.align)
      : inParts(eightbytesOf(leaves, info.size), "")
  }
  const floats = homogeneousFloats(table, info, leaves)
  if (floats > 0) {
    // A body of bytes would come back in integer registers, so it is spelled out.
    return inParts([info.byteBody ? floatsPart(leaves, floats) : new CPart(body, 0)], "")
  }
  if (info.size > 16) {
    return inMemory(PASS_SRET, info.align)
  }
  if (info.size <= 8) {
    return inInteger(info.size)
  }
  return inParts([new CPart(info.align >= 16 ? "i128" : "[2 x i64]", 0)], "")
}

/**
 * SysV: up to two eightbytes, each in a register of its class. A struct whose
 * eightbytes do not all find a register goes to the stack whole and takes none,
 * so a later argument can still have the one it left.
 */
const classifySysvArgument = (table: TypeTable, info: StructInfo, registers: CRegisters): CPassing => {
  const slot = info.align > 8 ? info.align : 8
  if (info.size > 16) {
    return inMemory(PASS_BYVAL, slot)
  }
  const leaves = leavesOf(table, info, 8)
  if (!leavesAligned(leaves)) {
    return inStackSlot(info, slot, registers)
  }
  const parts = eightbytesOf(leaves, info.size)
  let integer = 0
  let sse = 0
  for (const part of parts) {
    if (!isSse(part.type)) {
      integer = integer + 1
    } else if (part.offset === 0 || parts.length > 1) {
      // clang counts no register for a float that comes after eight bytes of
      // padding, so it is never the one that sends the struct to the stack.
      sse = sse + 1
    }
  }
  if (integer <= registers.integer && sse <= registers.sse) {
    registers.integer = registers.integer - integer
    registers.sse = registers.sse - sse
    return inParts(parts, "")
  }
  return inStackSlot(info, slot, registers)
}

/**
 * A struct SysV passes on the stack. With no integer register left an integer
 * goes there too, in the slot the copy would have, and clang passes a small
 * struct as one.
 */
const inStackSlot = (info: StructInfo, slot: i32, registers: CRegisters): CPassing =>
  registers.integer <= 0 && info.size <= 8 ? inInteger(info.size) : inMemory(PASS_BYVAL, slot)

/** The SysV parts of a struct of `size` bytes, at most 16, holding `leaves`. An eightbyte of padding is none. */
const eightbytesOf = (leaves: CLeaf[], size: i32): CPart[] => {
  const parts: CPart[] = []
  let start = 0
  while (start < size) {
    const type = eightbyteType(leaves, start, size)
    if (type.length > 0) {
      parts.push(new CPart(type, start))
    }
    start = start + 8
  }
  return parts
}

/**
 * The type of the eightbyte at `start`, or empty when it is all padding: its
 * floats as one float, two or a double, its integer when nothing in it reaches
 * past that one, else an integer of the bytes the struct has there. An
 * eightbyte with one integer in it is INTEGER whatever else it holds.
 */
const eightbyteType = (leaves: CLeaf[], start: i32, size: i32): string => {
  let sse = true
  let low = false
  let high = false
  let double = false
  let whole = ""
  let wholeBits = 0
  let reach = 0
  for (const leaf of leaves) {
    if (!leaf.touches(start)) {
      continue
    }
    sse = sse && isSse(leaf.type)
    double = double || leaf.type === "double"
    low = low || leaf.offset === start
    high = high || leaf.offset === start + 4
    const bits = leaf.reach(start)
    reach = bits > reach ? bits : reach
    if (leaf.fillsFrom(start) && bits > wholeBits) {
      whole = leaf.type
      wholeBits = bits
    }
  }
  if (reach === 0) {
    return ""
  }
  if (sse) {
    if (double || !low) {
      return "double"
    }
    return high ? "<2 x float>" : "float"
  }
  if (wholeBits === reach && !isSse(whole)) {
    return whole
  }
  const rest = size - start
  return integerOf(rest < 8 ? rest : 8)
}

/** `i<bits>` for `bytes` bytes, 1 to 8. */
const integerOf = (bytes: i32): string => `i${bytes * 8}`

/** Whether a value that starts with the LLVM type `type` travels in a vector register. */
const isSse = (type: string): boolean =>
  type.startsWith("double") || type.startsWith("float") || type.startsWith("<")

/** Win64 passes a struct in a register only at these sizes. */
const fitsWinRegister = (size: i32): boolean => size === 1 || size === 2 || size === 4 || size === 8

/** Whether every scalar is at a multiple of its alignment; SysV passes a struct where one is not in memory. */
const leavesAligned = (leaves: CLeaf[]): boolean => {
  for (const leaf of leaves) {
    if (!leaf.aligned) {
      return false
    }
  }
  return true
}

/**
 * How many `float`s, or `double`s, a struct with these `leaves` is made of
 * (AAPCS64's HFA), or 0 when it is no such struct or has more than four.
 */
const homogeneousFloats = (table: TypeTable, info: StructInfo, leaves: CLeaf[]): i32 => {
  const count = floatsFilling(leaves, info.size)
  return count > 0 && nestedFilled(table, info.fields) ? count : 0
}

/**
 * Whether floats fill every struct nested in `fields` too: clang takes one with
 * padding of its own for no HFA, though a union member beside it has a float in
 * those bytes.
 */
const nestedFilled = (table: TypeTable, fields: FieldInfo[]): boolean => {
  for (const field of fields) {
    const nested = field.nested
    if (nested !== null) {
      const leaves: CLeaf[] = []
      addLeaves(leaves, table, nested, 0, 8, true)
      if (floatsFilling(leaves, nested.size) === 0 || !nestedFilled(table, nested.fields)) {
        return false
      }
    }
  }
  return true
}

/**
 * How many floats of one type fill `size` bytes, at most four, or 0 when they do
 * not or something else is there. The members of a union share their bytes, so
 * this counts the places and not the leaves. Where a place is misaligned for a
 * nested struct, as in a packed one, it still counts.
 */
const floatsFilling = (leaves: CLeaf[], size: i32): i32 => {
  if (leaves.length === 0) {
    return 0
  }
  const type = leaves[0].type
  if (type !== "float" && type !== "double") {
    return 0
  }
  const width = type === "float" ? 4 : 8
  for (const leaf of leaves) {
    if (leaf.type !== type) {
      return 0
    }
  }
  if (size > 4 * width) {
    return 0
  }
  let at = 0
  while (at < size) {
    let held = false
    for (const leaf of leaves) {
      held = held || leaf.offset === at
    }
    if (!held) {
      return 0
    }
    at = at + width
  }
  return at / width
}

/** The `count` floats of an HFA as one array. */
const floatsPart = (leaves: CLeaf[], count: i32): CPart => new CPart(`[${count} x ${leaves[0].type}]`, 0)

/**
 * Whether a member is aligned to 16 bytes or more, which only a nested marked
 * struct is. A tagged union's payload is not asked: with its tag beside it, it
 * is past the 16 bytes a register takes.
 */
const holdsWide = (info: StructInfo): boolean => {
  if (info.cPacked) {
    return false
  }
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null && nested.align >= 16) {
      return true
    }
  }
  return false
}

/**
 * Whether the struct is one scalar that fills it, nested or in an array of one
 * or not. The only member of a union counts as well: clang takes a union of one
 * scalar for that scalar, and one of several, which has a leaf for each, for none.
 */
const isOneScalar = (info: StructInfo, leaves: CLeaf[]): boolean =>
  leaves.length === 1 && leaves[0].width === info.size

const inOneScalar = (leaves: CLeaf[]): CPassing => inParts([new CPart(leaves[0].type, 0)], "")

const inParts = (parts: CPart[], attribute: string): CPassing => new CPassing(PASS_PARTS, parts, attribute, 0)

const inInteger = (size: i32): CPassing => inParts([new CPart(integerOf(size), 0)], "")

const inMemory = (mode: i32, align: i32): CPassing => new CPassing(mode, [], "", align)

/** Every scalar of `info` where a pointer is `pointer` bytes, or none for a struct no register holds. */
const leavesOf = (table: TypeTable, info: StructInfo, pointer: i32): CLeaf[] => {
  const leaves: CLeaf[] = []
  if (info.size <= LARGEST_IN_REGISTERS) {
    addLeaves(leaves, table, info, 0, pointer, true)
  }
  return leaves
}

const addLeaves = (
  leaves: CLeaf[],
  table: TypeTable,
  info: StructInfo,
  base: i32,
  pointer: i32,
  placed: boolean
): void => {
  for (const field of info.fields) {
    addFieldLeaves(leaves, table, field, base, pointer, placed)
  }
}

/** The scalars of one field; a tagged union's are those of every member, at the same bytes. */
const addFieldLeaves = (
  leaves: CLeaf[],
  table: TypeTable,
  field: FieldInfo,
  base: i32,
  pointer: i32,
  placed: boolean
): void => {
  for (const payload of field.tagged) {
    addFieldLeaves(leaves, table, payload, base, pointer, placed)
  }
  if (field.tagged.length > 0) {
    return
  }
  const at = base + field.offset
  const nested = field.nested
  if (nested !== null) {
    addLeaves(leaves, table, nested, at, pointer, placed && at % nested.align === 0)
    return
  }
  const type = table.llvmType(field.type)
  const width = table.widthWithPointer(field.type, pointer)
  if (field.bitWidth >= 0) {
    leaves.push(new CLeaf(type, at, bitfieldBytes(field), width, placed, field.bitOffset))
    return
  }
  const aligned = placed && at % width === 0
  const count = field.cLength < 0 ? 1 : field.cLength
  let k = 0
  while (k < count) {
    leaves.push(new CLeaf(type, at + k * width, width, width, aligned, -1))
    k = k + 1
  }
}

/** The bytes a copy of `info` is given, so a part that reads past the struct's end stays inside the copy. */
export const copyBytes = (info: StructInfo): i32 => roundUpTo(info.size, 8)
