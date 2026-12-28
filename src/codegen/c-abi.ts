import { StructInfo } from "../checker/program"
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
export const C_ABI_AAPCS64: i32 = 1
export const C_ABI_APPLE_ARM64: i32 = 2
export const C_ABI_WIN64: i32 = 3
export const C_ABI_WASM32: i32 = 4

/** The struct travels as the values `CPassing.parts` lists. */
export const PASS_PARTS: i32 = 0
/** LLVM's `byval`: the backend copies the struct into the argument area. */
export const PASS_BYVAL: i32 = 1
/** The address of a copy the caller made. */
export const PASS_POINTER: i32 = 2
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

/** How one struct crosses. */
export class CPassing {
  /** One of the `PASS_` modes. */
  mode: i32
  /** The values of `PASS_PARTS`, in order. */
  parts: CPart[]
  /** What the ABI says of each part beyond its type, with a leading space, or empty. */
  attribute: string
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
  const leaves = leavesOf(table, info)
  if (abi === C_ABI_WASM32) {
    return isOneScalar(leaves, info) ? inParts(leaves, "") : inMemory(PASS_BYVAL, info.align)
  }
  if (abi === C_ABI_WIN64) {
    return fitsWinRegister(info.size) ? inInteger(info.size) : inMemory(PASS_POINTER, info.align)
  }
  if (isHomogeneousFloat(leaves)) {
    // AAPCS64 gives the aggregate's stack slot 8-byte alignment; Apple packs
    // stack arguments to their natural alignment instead.
    return inParts(
      [new CPart(`[${leaves.length} x ${leaves[0].type}]`, 0)],
      abi === C_ABI_AAPCS64 ? " alignstack(8)" : ""
    )
  }
  if (info.size > 16) {
    return inMemory(PASS_POINTER, info.align)
  }
  return inParts([new CPart(info.size > 8 ? "[2 x i64]" : "i64", 0)], "")
}

/** How a result of the struct `info`, whose LLVM type is `body`, comes back. */
export const classifyResult = (table: TypeTable, info: StructInfo, abi: i32, body: string): CPassing => {
  const leaves = leavesOf(table, info)
  if (abi === C_ABI_WASM32) {
    return isOneScalar(leaves, info) ? inParts(leaves, "") : inMemory(PASS_SRET, info.align)
  }
  if (abi === C_ABI_WIN64) {
    return fitsWinRegister(info.size) ? inInteger(info.size) : inMemory(PASS_SRET, info.align)
  }
  if (abi !== C_ABI_SYSV && isHomogeneousFloat(leaves)) {
    return inParts([new CPart(body, 0)], "")
  }
  if (info.size > 16) {
    return inMemory(PASS_SRET, info.align)
  }
  if (abi === C_ABI_SYSV) {
    return inParts(eightbytesOf(leaves, info.size), "")
  }
  return info.size > 8 ? inParts([new CPart("[2 x i64]", 0)], "") : inInteger(info.size)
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
  const parts = eightbytesOf(leavesOf(table, info), info.size)
  let sse = 0
  for (const part of parts) {
    if (isSse(part.type)) {
      sse = sse + 1
    }
  }
  const integer = parts.length - sse
  if (integer <= registers.integer && sse <= registers.sse) {
    registers.integer = registers.integer - integer
    registers.sse = registers.sse - sse
    return inParts(parts, "")
  }
  // With no integer register left an integer goes to the stack too, in the slot
  // the copy would have, and clang passes a small struct as one.
  return registers.integer <= 0 && info.size <= 8 ? inInteger(info.size) : inMemory(PASS_BYVAL, slot)
}

/** The SysV parts of a struct of `size` bytes, at most 16, holding `leaves`. */
const eightbytesOf = (leaves: CPart[], size: i32): CPart[] => {
  const parts: CPart[] = []
  let start = 0
  while (start < size) {
    parts.push(new CPart(eightbyteType(leaves, start, size), start))
    start = start + 8
  }
  return parts
}

/**
 * The type of the eightbyte at `start`: its scalar when it holds one, two
 * floats as a vector, else an integer of the bytes the struct has there. An
 * eightbyte with one integer in it is INTEGER whatever else it holds.
 */
const eightbyteType = (leaves: CPart[], start: i32, size: i32): string => {
  let count = 0
  let only = ""
  let sse = true
  for (const leaf of leaves) {
    if (leaf.offset >= start && leaf.offset < start + 8) {
      count = count + 1
      only = leaf.type
      sse = sse && isSse(leaf.type)
    }
  }
  if (count === 1) {
    return only
  }
  if (sse) {
    return "<2 x float>"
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

/** One to four `float`s, or one to four `double`s, and nothing else (AAPCS64's HFA). */
const isHomogeneousFloat = (leaves: CPart[]): boolean => {
  if (leaves.length === 0 || leaves.length > 4) {
    return false
  }
  const first = leaves[0].type
  for (const leaf of leaves) {
    if (leaf.type !== first) {
      return false
    }
  }
  return first === "float" || first === "double"
}

/**
 * Whether the struct is one scalar, nested or in an array of one or not. A C
 * struct's padding comes of a second member, so one scalar always fills it.
 */
const isOneScalar = (leaves: CPart[], info: StructInfo): boolean =>
  leaves.length === 1 && info.size <= LARGEST_IN_REGISTERS

const inParts = (parts: CPart[], attribute: string): CPassing => new CPassing(PASS_PARTS, parts, attribute, 0)

const inInteger = (size: i32): CPassing => inParts([new CPart(integerOf(size), 0)], "")

const inMemory = (mode: i32, align: i32): CPassing => new CPassing(mode, [], "", align)

/** Every scalar of `info` with its offset, or none for a struct no register holds. */
const leavesOf = (table: TypeTable, info: StructInfo): CPart[] => {
  const leaves: CPart[] = []
  if (info.size <= LARGEST_IN_REGISTERS) {
    addLeaves(leaves, table, info, 0)
  }
  return leaves
}

const addLeaves = (leaves: CPart[], table: TypeTable, info: StructInfo, base: i32): void => {
  for (const field of info.fields) {
    const at = base + field.offset
    const nested = field.nested
    if (nested !== null) {
      addLeaves(leaves, table, nested, at)
      continue
    }
    const type = table.llvmType(field.type)
    if (field.cLength < 0) {
      leaves.push(new CPart(type, at))
      continue
    }
    const stride = table.byteSize(field.type)
    let k = 0
    while (k < field.cLength) {
      leaves.push(new CPart(type, at + k * stride))
      k = k + 1
    }
  }
}

/** The bytes a copy of `info` is given, so a part that reads past the struct's end stays inside the copy. */
export const copyBytes = (info: StructInfo): i32 => roundUpTo(info.size, 8)
