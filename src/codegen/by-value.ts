import { FunctionSig, StructInfo } from "../checker/program"
import { callsWasmC } from "../checker/visibility"
import {
  C_ABI_SYSV,
  C_ABI_WASM32,
  cAbiOf,
  classifyArgument,
  classifyResult,
  copyBytes,
  CPart,
  CPassing,
  CRegisters,
  PASS_BYVAL,
  PASS_PARTS,
  PASS_SRET,
} from "./c-abi"
import { copyStruct, structBodyLine, structInfoOf, structTypeName } from "./classes"
import { objectAlign, structBytes } from "./c-fields"
import { Emitter } from "./emit"
import { resolveTarget } from "./target"

// The IR of a `ByValue<T>` parameter or result (WP99 S5): `src/codegen/c-abi.ts`
// says how the struct travels, and this file writes the `declare` and the call
// from that one answer, so the two cannot name different types.
//
// Every struct crosses through a copy on this function's stack. C may write to
// the argument it was given, and a part can be wider than the bytes the struct
// has there, so neither the object nor the memory after it is ever lent.

/** Every copy's alignment: the most any of these conventions gives a stack argument. */
const COPY_ALIGN: i32 = 16

/** The convention `emitter` calls C with. */
export const cAbiFor = (emitter: Emitter): i32 => {
  const opts = emitter.opts
  if (callsWasmC(opts)) {
    return C_ABI_WASM32
  }
  // A host with no triple of its own (a BSD) is an x86-64 System V one.
  const target = resolveTarget(opts.target.length === 0 ? "host" : opts.target)
  return target === null ? C_ABI_SYSV : cAbiOf(target.triple)
}

/** What a call answers: `{ A, B }` for a result in two registers, `void` for one C writes through a pointer. */
const resultText = (passing: CPassing): string => {
  if (passing.mode === PASS_SRET) {
    return "void"
  }
  const types = passing.parts.map((part) => part.type)
  return types.length === 1 ? types[0] : `{ ${types.join(", ")} }`
}

/** The registers the arguments start with: a SysV result in memory has taken one for its address. */
const registersAfter = (result: CPassing | null): CRegisters => {
  const registers = new CRegisters()
  if (result !== null && result.mode === PASS_SRET) {
    registers.takeScalar("i8*")
  }
  return registers
}

/** The type and attributes of a struct in memory: `%struct.X* byval(%struct.X) align 8`. */
const memoryText = (passing: CPassing, body: string): string => {
  if (passing.mode === PASS_SRET) {
    return `${body}* sret(${body}) align ${passing.align}`
  }
  return passing.mode === PASS_BYVAL ? `${body}* byval(${body}) align ${passing.align}` : `${body}*`
}

/** The class `sig` returns by value and how, or `null` when it returns none. */
const resultPassing = (emitter: Emitter, sig: FunctionSig, abi: i32): CPassing | null => {
  if (!sig.byValueResult) {
    return null
  }
  const info = structInfoOf(emitter, sig.returnType)
  return classifyResult(emitter.table, info, abi, structTypeName(info))
}

/**
 * How argument `i` of `sig` crosses, or `null` for one that is no struct, whose
 * LLVM text starts `scalar`. Each takes its registers from those after it, so
 * the `declare` and the call both ask this, once an argument and in order.
 */
const nextPassing = (
  emitter: Emitter,
  sig: FunctionSig,
  i: i32,
  scalar: string,
  abi: i32,
  registers: CRegisters
): CPassing | null => {
  if (!sig.passesByValue(i)) {
    registers.takeScalar(scalar)
    return null
  }
  return classifyArgument(emitter.table, structInfoOf(emitter, sig.paramTypes[i]), abi, registers)
}

/** Adds the types a `declare` gives the struct `info`: one a part, or its pointer. */
const pushTypes = (types: string[], info: StructInfo, passing: CPassing): void => {
  if (passing.mode !== PASS_PARTS) {
    types.push(memoryText(passing, structTypeName(info)))
    return
  }
  const attribute = passing.attribute
  types.push(passing.parts.map((part) => `${part.type}${attribute}`).join(", "))
}

/**
 * The `declare` of the C function `sig`, which passes a struct by value.
 * `params` and `result` are the types a plain declaration would have, one a
 * parameter; those of the structs are replaced.
 */
export const byValueDeclaration = (
  emitter: Emitter,
  sig: FunctionSig,
  params: string[],
  result: string
): string => {
  const abi = cAbiFor(emitter)
  const answer = resultPassing(emitter, sig, abi)
  const registers = registersAfter(answer)
  const types: string[] = []
  let returned = result
  if (answer !== null) {
    returned = resultText(answer)
    if (answer.mode === PASS_SRET) {
      types.push(memoryText(answer, structTypeName(structInfoOf(emitter, sig.returnType))))
    }
  }
  let i = 0
  for (const param of params) {
    const passing = nextPassing(emitter, sig, i, param, abi, registers)
    if (passing === null) {
      types.push(param)
    } else {
      pushTypes(types, structInfoOf(emitter, sig.paramTypes[i]), passing)
    }
    i = i + 1
  }
  return `declare ${returned} @${sig.name}(${types.join(", ")})`
}

/** A by-value call ready to be written: `emitCall` writes `text` between its errno and callback brackets. */
export class ByValueCall {
  /** The call instruction, without the name of its answer. */
  text: string
  /** How the struct comes back, or `null` when the result is not one. */
  result: CPassing | null
  /** The stack copy the result is gathered in, an `i8*`, or empty. */
  copy: string

  constructor(text: string, result: CPassing | null, copy: string) {
    this.text = text
    this.result = result
    this.copy = copy
  }

  /** Whether C writes the struct it answers to `copy`, so the call has no value. */
  answersInMemory(): boolean {
    const result = this.result
    return result !== null && result.mode === PASS_SRET
  }
}

/**
 * The call of `sig` with `operands`, one `type value` a parameter, whose
 * structs are still pointers to the program's own objects (`values`).
 * `result` is the type a plain call would answer.
 */
export const byValueCall = (
  emitter: Emitter,
  sig: FunctionSig,
  operands: string[],
  values: string[],
  result: string
): ByValueCall => {
  const abi = cAbiFor(emitter)
  const answer = resultPassing(emitter, sig, abi)
  const registers = registersAfter(answer)
  const passed: string[] = []
  let returned = result
  let copy = ""
  if (answer !== null) {
    const info = structInfoOf(emitter, sig.returnType)
    returned = resultText(answer)
    copy = stackCopy(emitter, info)
    if (answer.mode === PASS_SRET) {
      const body = structTypeName(info)
      passed.push(`${memoryText(answer, body)} ${castTo(emitter, copy, body)}`)
    }
  }
  for (let i = 0; i < operands.length && i < values.length; i++) {
    const operand = operands[i]
    const value = values[i]
    const passing = nextPassing(emitter, sig, i, operand, abi, registers)
    if (passing === null) {
      passed.push(operand)
    } else {
      passArgument(emitter, structInfoOf(emitter, sig.paramTypes[i]), passing, value, passed)
    }
  }
  const text = `call ${returned} @${sig.name}(${passed.join(", ")})`
  return new ByValueCall(text, answer, copy)
}

/** Copies the object `value` and pushes the operands C takes it as. */
const passArgument = (
  emitter: Emitter,
  info: StructInfo,
  passing: CPassing,
  value: string,
  passed: string[]
): void => {
  const body = structTypeName(info)
  const copy = stackCopy(emitter, info)
  const from = emitter.fn.emitValue(`bitcast ${body}* ${value} to i8*`)
  copyStruct(emitter, copy, copyAlign(info), from, 1, info.size)
  if (passing.mode !== PASS_PARTS) {
    passed.push(`${memoryText(passing, body)} ${castTo(emitter, copy, body)}`)
    return
  }
  for (const part of passing.parts) {
    const at = partPointer(emitter, copy, part)
    const loaded = emitter.fn.emitValue(`load ${part.type}, ${part.type}* ${at}, align 8`)
    passed.push(`${part.type}${passing.attribute} ${loaded}`)
  }
}

/**
 * The struct `call` answered, as an object of this program: the registers
 * `answer` holds are stored to the stack copy, and the copy to the arena.
 */
export const emitByValueResult = (
  emitter: Emitter,
  sig: FunctionSig,
  call: ByValueCall,
  answer: string
): string => {
  const info = structInfoOf(emitter, sig.returnType)
  const passing = call.result
  if (passing !== null) {
    const whole = resultText(passing)
    let i = 0
    for (const part of passing.parts) {
      const value =
        passing.parts.length === 1 ? answer : emitter.fn.emitValue(`extractvalue ${whole} ${answer}, ${i}`)
      const at = partPointer(emitter, call.copy, part)
      emitter.fn.emit(`store ${part.type} ${value}, ${part.type}* ${at}, align 8`)
      i = i + 1
    }
  }
  const object = structBytes(emitter, info)
  copyStruct(emitter, object, objectAlign(info), call.copy, copyAlign(info), info.size)
  return castTo(emitter, object, structTypeName(info))
}

/** The alignment of a stack copy of `info`: what a register part asks for, or its class's own when that is more. */
const copyAlign = (info: StructInfo): i32 => (info.align > COPY_ALIGN ? info.align : COPY_ALIGN)

/** An `i8*` to a fresh entry-block slot for one `info`, whose body the module then has. */
const stackCopy = (emitter: Emitter, info: StructInfo): string => {
  declareBody(emitter, info)
  const words = copyBytes(info) / 8
  const slot = emitter.fn.emitAlloca(`${info.name}.copy`, `[${words} x i64]`, copyAlign(info))
  return emitter.fn.emitValue(`bitcast [${words} x i64]* ${slot} to i8*`)
}

/** Declares the body of `info`, and of every struct it embeds, for the types a by-value crossing writes. */
const declareBody = (emitter: Emitter, info: StructInfo): void => {
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null) {
      declareBody(emitter, nested)
    }
    for (const payload of field.tagged) {
      const member = payload.nested
      if (member !== null) {
        declareBody(emitter, member)
      }
    }
  }
  emitter.module.addTypeDecl(structBodyLine(emitter, info))
}

/** Where `part` starts in `copy`, typed. */
const partPointer = (emitter: Emitter, copy: string, part: CPart): string => {
  const at =
    part.offset === 0
      ? copy
      : emitter.fn.emitValue(`getelementptr inbounds i8, i8* ${copy}, i64 ${part.offset}`)
  return castTo(emitter, at, part.type)
}

/** The `i8*` `from` as a `<type>*`; an `i8` part is one already. */
const castTo = (emitter: Emitter, from: string, type: string): string =>
  type === "i8" ? from : emitter.fn.emitValue(`bitcast i8* ${from} to ${type}*`)
