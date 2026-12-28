import { FunctionSig, StructInfo } from "../checker/program"
import { buildsWasmModule } from "../checker/visibility"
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
import { structBodyLine, structInfoOf, structTypeName } from "./classes"
import { Emitter } from "./emit"
import { resolveTarget } from "./target"

// The IR of a `ByValue<T>` parameter or result (WP99 S5): `src/codegen/c-abi.ts`
// says how the struct travels, and this file writes the `declare` and the call
// from that one answer, so the two cannot name different types.
//
// Every struct crosses through a copy on this function's stack. C may write to
// the argument it was given, and a part can be wider than the bytes the struct
// has there, so neither the object nor the memory after it is ever lent.

/** `llvm.memcpy`, as `emitStructCopy` declares it. */
const MEMCPY: string =
  "declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)"

/** Every copy's alignment: the most any of these conventions gives a stack argument. */
const COPY_ALIGN: i32 = 16

/** The convention `emitter` calls C with. */
export const cAbiFor = (emitter: Emitter): i32 => {
  const opts = emitter.opts
  if (buildsWasmModule(opts)) {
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
  const types: string[] = []
  for (const part of passing.parts) {
    types.push(part.type)
  }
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
    if (!sig.passesByValue(i)) {
      registers.takeScalar(param)
      types.push(param)
      i = i + 1
      continue
    }
    const info = structInfoOf(emitter, sig.paramTypes[i])
    const passing = classifyArgument(emitter.table, info, abi, registers)
    if (passing.mode !== PASS_PARTS) {
      types.push(memoryText(passing, structTypeName(info)))
    }
    for (const part of passing.parts) {
      types.push(`${part.type}${passing.attribute}`)
    }
    i = i + 1
  }
  return `declare ${returned} @${sig.name}(${types.join(", ")})`
}

/** A by-value call ready to be written: `emitCall` writes `text` between its errno and callback brackets. */
export class ByValueCall {
  /** The call instruction, without the name of its answer. */
  text: string
  /** Whether it answers nothing in a register: a `void` C function, or a result C writes to `copy`. */
  silent: boolean
  /** How the struct comes back, or `null` when the result is not one. */
  result: CPassing | null
  /** The stack copy the result is gathered in, an `i8*`, or empty. */
  copy: string

  constructor(text: string, silent: boolean, result: CPassing | null, copy: string) {
    this.text = text
    this.silent = silent
    this.result = result
    this.copy = copy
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
  let i = 0
  for (const operand of operands) {
    if (sig.passesByValue(i)) {
      const info = structInfoOf(emitter, sig.paramTypes[i])
      const passing = classifyArgument(emitter.table, info, abi, registers)
      passArgument(emitter, info, passing, values[i], passed)
    } else {
      registers.takeScalar(operand)
      passed.push(operand)
    }
    i = i + 1
  }
  const text = `call ${returned} @${sig.name}(${passed.join(", ")})`
  return new ByValueCall(text, returned === "void", answer, copy)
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
  copyStruct(emitter, copy, COPY_ALIGN, from, 1, info.size)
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
  const object = emitter.fn.emitValue(`call i8* ${emitter.useRuntime("nish_alloc_struct")}(i64 ${info.size})`)
  copyStruct(emitter, object, 8, call.copy, COPY_ALIGN, info.size)
  return castTo(emitter, object, structTypeName(info))
}

/** An `i8*` to a fresh entry-block slot for one `info`, whose body the module then has. */
const stackCopy = (emitter: Emitter, info: StructInfo): string => {
  declareBody(emitter, info)
  const words = copyBytes(info) / 8
  const slot = emitter.fn.emitAlloca(`${info.name}.copy`, `[${words} x i64]`, COPY_ALIGN)
  return emitter.fn.emitValue(`bitcast [${words} x i64]* ${slot} to i8*`)
}

/** Declares the body of `info`, and of every struct it embeds, for the types a by-value crossing writes. */
const declareBody = (emitter: Emitter, info: StructInfo): void => {
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null) {
      declareBody(emitter, nested)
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

const copyStruct = (
  emitter: Emitter,
  to: string,
  toAlign: i32,
  from: string,
  fromAlign: i32,
  size: i32
): void => {
  emitter.declare(MEMCPY)
  emitter.fn.emit(
    `call void @llvm.memcpy.p0i8.p0i8.i64(i8* align ${toAlign} ${to}, i8* align ${fromAlign} ${from}, i64 ${size}, i1 false)`
  )
}
