// A call that breaks a contract (WP96 S4): where a call's constant arguments
// make its callee's caller-contract test, window check or fault guard fire,
// the call panics every time it runs, and the program is refused at compile
// time instead. The three contracts are the ones `src/analysis/caller-contract.ts`,
// `src/analysis/window-contract.ts` and `src/analysis/fault-contract.ts` read; this module only
// evaluates them on what the call passes.
//
// An argument is constant here when it is an integer literal (a unary minus
// included), a builtin `toI32` or `toI64` of one, a folded integer module
// constant, or the `.length` of an array literal, a constant table or a
// module storage. Anything else is unknown, and an unknown operand makes its
// comparison unknown: unknown is never an error. The fold is this module's own
// rather than `src/analysis/bounds.ts`'s `constantValue`, which needs a bounds walk the
// facts walk has not got and reads only non-negative values, where a negative
// constant is the commonest break. A fault guard's argument is constant when
// it is an inline literal, or a steady `const` local or module constant bound
// to one (`literalArgument`, as S2's proof reads it), and the call is refused
// only where the fault function, run at compile time (`evaluateFault`),
// answers a non-empty string.

import { isBuiltinConversion, unwrapBoundsParens } from "./bounds"
import {
  ATOM_ABOVE_CONST,
  ATOM_AT_END,
  ATOM_AT_LEAST_CONST,
  ATOM_AT_MOST_CONST,
  ATOM_BELOW_CONST,
  ATOM_DIFFERS_CONST,
  ATOM_NEGATIVE,
  ATOM_PAST_END,
  ATOM_PAST_REST,
  ATOM_PRODUCT_OVER,
  ATOM_WIDTH,
  isCallerContract,
} from "./caller-contract"
import { literalArgument } from "./fault-contract"
import { evaluateFault, faultLiteralValue } from "./fault-eval"
import { Node, NodeKind } from "../syntax/nodes"
import { CheckedProgram, FunctionSig } from "../checker/program"
import { isInteger } from "../checker/types"
import { isWindowGuard } from "./window-contract"

/** `p < q`, the one shape `src/analysis/caller-contract.ts` keeps to itself. */
const ATOM_BEFORE: i32 = 4
/** `p === C`. */
const ATOM_EQUALS_CONST: i32 = 10

/** The largest magnitude a literal may have here: past it an `f64` is no longer exact. */
const EXACT_MAX: i64 = 9007199254740991

/** One constant an argument folds to. */
class Known {
  value: i64

  constructor(value: i64) {
    this.value = value
  }
}

/** Whether `k` is a value of `i32`. */
const fitsI32 = (k: Known): boolean => k.value >= toI64(-2147483648) && k.value <= toI64(2147483647)

/** The arguments `call` passes, a `new`'s included; a method's receiver is not among them. */
const breakArguments = (call: Node): Node[] =>
  call.kind === NodeKind.New ? call.children[2].children : call.children[1].children

/** The decimal integer `text` is, or null for anything else (a fraction, an exponent, a radix prefix). */
const decimalOf = (text: string): Known | null => {
  if (text.length === 0) {
    return null
  }
  let value: i64 = 0
  let k = 0
  while (k < text.length) {
    const c = text.charCodeAt(k)
    if (c !== 95) {
      if (c < 48 || c > 57) {
        return null
      }
      value = value * toI64(10) + toI64(c - 48)
      if (value > EXACT_MAX) {
        return null
      }
    }
    k = k + 1
  }
  return new Known(value)
}

/** The length of the array literal, constant table or module storage `expr` is, or null. */
const lengthOf = (program: CheckedProgram, expr: Node | null): Known | null => {
  if (expr === null) {
    return null
  }
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Array) {
    for (const element of e.children) {
      if (element.kind === NodeKind.Spread) {
        return null
      }
    }
    return new Known(toI64(e.children.length))
  }
  if (e.kind !== NodeKind.Ident) {
    return null
  }
  const constant = program.nodeConstants[e.id]
  if (constant === null || !(constant.table || constant.storage) || !constant.folded) {
    return null
  }
  return constant.storage && constant.intValue < toI64(1) ? null : new Known(constant.intValue)
}

/** The integer `expr` always is, or null when it is not a constant this module reads. */
const constantOf = (program: CheckedProgram, expr: Node | null): Known | null => {
  if (expr === null) {
    return null
  }
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Number) {
    return decimalOf(e.text)
  }
  if (e.kind === NodeKind.Unary && e.text === "-") {
    const inner = constantOf(program, e.children[0])
    if (inner === null || inner.value > EXACT_MAX || inner.value < toI64(0) - EXACT_MAX) {
      return null
    }
    return new Known(toI64(0) - inner.value)
  }
  if (e.kind === NodeKind.Call) {
    if (isBuiltinConversion(program, e, "toI64")) {
      return constantOf(program, e.children[1].children[0])
    }
    if (isBuiltinConversion(program, e, "toI32")) {
      const inner = constantOf(program, e.children[1].children[0])
      return inner !== null && fitsI32(inner) ? inner : null
    }
    return null
  }
  if (e.kind === NodeKind.Member && e.text === "length") {
    return lengthOf(program, e.children[0])
  }
  if (e.kind === NodeKind.Ident) {
    const constant = program.nodeConstants[e.id]
    if (
      constant !== null &&
      constant.folded &&
      !constant.table &&
      !constant.storage &&
      isInteger(constant.type) &&
      constant.intIsExact()
    ) {
      return new Known(constant.intValue)
    }
  }
  return null
}

/** The argument at parameter position `at` of `callee` (which counts `this` for a method), or null. */
const argumentAt = (callee: FunctionSig, call: Node, at: i32): Node | null => {
  const shift = callee.paramNames.length > 0 && callee.paramNames[0] === "this" ? 1 : 0
  const args = breakArguments(call)
  const k = at - shift
  return k >= 0 && k < args.length ? args[k] : null
}

/** The name of `callee`'s parameter at `at`, or `?` where it has none. */
const paramName = (callee: FunctionSig, at: i32): string =>
  at >= 0 && at < callee.paramNames.length ? callee.paramNames[at] : "?"

/** The `name = value` a message shows for one operand. */
const binding = (name: string, value: Known): string => `${name} = ${value.value}`

/** The contract message for `callee`: `test` holds for `bindings`. */
const brokenContract = (callee: FunctionSig, test: string, bindings: string): string =>
  `this call breaks \`${callee.sourceName}\`'s contract: \`${test}\` holds for \`${bindings}\``

/** The comparison text a constant shape writes, `p op C`. */
const constantTest = (shape: i32, p: string, c: i64): string => {
  if (shape === ATOM_NEGATIVE) {
    return `${p} < 0`
  }
  if (shape === ATOM_BELOW_CONST) {
    return `${p} < ${c}`
  }
  if (shape === ATOM_ABOVE_CONST) {
    return `${p} > ${c}`
  }
  if (shape === ATOM_AT_LEAST_CONST) {
    return `${p} >= ${c}`
  }
  if (shape === ATOM_AT_MOST_CONST) {
    return `${p} <= ${c}`
  }
  if (shape === ATOM_EQUALS_CONST) {
    return `${p} === ${c}`
  }
  return `${p} !== ${c}`
}

/** Whether the constant shape's `p op C` holds for `v`. */
const constantHolds = (shape: i32, v: i64, c: i64): boolean => {
  if (shape === ATOM_NEGATIVE) {
    return v < toI64(0)
  }
  if (shape === ATOM_BELOW_CONST) {
    return v < c
  }
  if (shape === ATOM_ABOVE_CONST) {
    return v > c
  }
  if (shape === ATOM_AT_LEAST_CONST) {
    return v >= c
  }
  if (shape === ATOM_AT_MOST_CONST) {
    return v <= c
  }
  if (shape === ATOM_EQUALS_CONST) {
    return v === c
  }
  return shape === ATOM_DIFFERS_CONST && v !== c
}

/** The message for the first of `callee`'s caller-contract comparisons `call`'s constants make hold, or null. */
const contractBroken = (program: CheckedProgram, call: Node, callee: FunctionSig): string | null => {
  const atoms = callee.preconditionAtoms
  let k = 0
  // `k + 3`, the last slot of an atom, is `ATOM_WIDTH - 1` spelled so the prover reads it.
  while (k >= 0 && k + 3 < atoms.length) {
    const shape = atoms[k]
    const p = atoms[k + 1]
    const q = atoms[k + 2]
    const b = atoms[k + 3]
    k = k + ATOM_WIDTH
    const pArg = argumentAt(callee, call, p)
    const pv = constantOf(program, pArg)
    if (pv === null) {
      continue
    }
    const pName = paramName(callee, p)
    if (shape === ATOM_NEGATIVE || shape >= ATOM_BELOW_CONST) {
      const c = toI64(b)
      if (constantHolds(shape, pv.value, c)) {
        return brokenContract(callee, constantTest(shape, pName, c), binding(pName, pv))
      }
      continue
    }
    if (shape === ATOM_PRODUCT_OVER || shape === ATOM_BEFORE) {
      const qArg = argumentAt(callee, call, q)
      const qv = constantOf(program, qArg)
      if (qv === null) {
        continue
      }
      const qName = paramName(callee, q)
      // A square (`digits * digits`) names its one parameter once.
      const both = p === q ? binding(pName, pv) : `${binding(pName, pv)}, ${binding(qName, qv)}`
      if (shape === ATOM_BEFORE && pv.value < qv.value) {
        return brokenContract(callee, `${pName} < ${qName}`, both)
      }
      // The factors are `i32` parameters, so a value outside that is no call that type-checked.
      if (shape === ATOM_PRODUCT_OVER && fitsI32(pv) && fitsI32(qv) && pv.value * qv.value > toI64(b)) {
        return brokenContract(callee, `toI64(${pName}) * toI64(${qName}) > ${b}`, both)
      }
      continue
    }
    const bArg = argumentAt(callee, call, b)
    const size = lengthOf(program, bArg)
    if (size === null) {
      continue
    }
    const bName = paramName(callee, b)
    const length = `toI32(${bName}.length)`
    const sized = `${binding(pName, pv)}, ${binding(`${bName}.length`, size)}`
    if (shape === ATOM_PAST_END && pv.value > size.value) {
      return brokenContract(callee, `${pName} > ${length}`, sized)
    }
    if (shape === ATOM_AT_END && pv.value >= size.value) {
      return brokenContract(callee, `${pName} >= ${length}`, sized)
    }
    if (shape === ATOM_PAST_REST) {
      const qArg = argumentAt(callee, call, q)
      const qv = constantOf(program, qArg)
      const qName = paramName(callee, q)
      if (qv !== null && pv.value > size.value - qv.value) {
        return brokenContract(callee, `${pName} > ${length} - ${qName}`, `${sized}, ${binding(qName, qv)}`)
      }
    }
  }
  return null
}

/**
 * The argument of `call` at window slot `k` (buffer, offset, count). A guard's
 * positions are its parameters'; a forwarder's are its call's arguments,
 * `this` left out, and its count may be a literal of its own (-1 here).
 */
const windowArgument = (call: Node, callee: FunctionSig, guard: FunctionSig, k: i32): Node | null => {
  const at = callee.window[k]
  if (guard === callee) {
    return argumentAt(callee, call, at)
  }
  const args = breakArguments(call)
  return at >= 0 && at < args.length ? args[at] : null
}

/**
 * The message for `call`'s window, when its constants put it outside its
 * buffer: `off < 0 || len < 0 || off > size || len > size - off`, read in
 * that order, the last two only where the buffer's length is constant too.
 */
const windowBroken = (program: CheckedProgram, call: Node, callee: FunctionSig): string | null => {
  if (callee.window.length !== 3) {
    return null
  }
  const guard = isWindowGuard(callee) ? callee : callee.windowGuard
  if (guard === null || guard.window.length !== 3) {
    return null
  }
  const offArg = windowArgument(call, callee, guard, 1)
  const off = constantOf(program, offArg)
  const lenArg = windowArgument(call, callee, guard, 2)
  let len: Known | null = constantOf(program, lenArg)
  if (lenArg === null && callee.windowCount >= 0) {
    len = new Known(toI64(callee.windowCount))
  }
  const bufArg = windowArgument(call, callee, guard, 0)
  const size = lengthOf(program, bufArg)
  const bName = paramName(guard, guard.window[0])
  const oName = paramName(guard, guard.window[1])
  const lName = paramName(guard, guard.window[2])
  if (off !== null && off.value < toI64(0)) {
    return brokenContract(callee, `${oName} < 0`, binding(oName, off))
  }
  if (len !== null && len.value < toI64(0)) {
    return brokenContract(callee, `${lName} < 0`, binding(lName, len))
  }
  if (size === null || off === null) {
    return null
  }
  const sized = `${binding(oName, off)}, ${binding(`${bName}.length`, size)}`
  if (off.value > size.value) {
    return brokenContract(callee, `${oName} > ${bName}.length`, sized)
  }
  if (len !== null && len.value > size.value - off.value) {
    return brokenContract(callee, `${lName} > ${bName}.length - ${oName}`, `${sized}, ${binding(lName, len)}`)
  }
  return null
}

/** The message for `call`'s fault guard, when its fault function answers non-empty on the literal argument. */
const faultBroken = (
  program: CheckedProgram,
  caller: FunctionSig,
  call: Node,
  callee: FunctionSig
): string | null => {
  const fault = callee.fault
  const args = breakArguments(call)
  if (
    fault === null ||
    callee.faultAt < 0 ||
    callee.faultAt >= args.length ||
    fault.paramTypes.length !== 1
  ) {
    return null
  }
  const type = fault.paramTypes[0]
  const literal = literalArgument(program, caller, args[callee.faultAt], type)
  if (literal === null) {
    return null
  }
  const value = faultLiteralValue(literal, type, program.structByType(type))
  if (value === null) {
    return null
  }
  const answer = evaluateFault(
    fault.definedIn(program.source) ? program : null,
    program.f64Mode,
    fault,
    value
  )
  if (answer === null || answer.length === 0) {
    return null
  }
  return `\`${callee.sourceName}\` refuses this argument: ${answer}`
}

/**
 * The error `call` into `callee`, made from `caller` in `program`, earns
 * because its constant arguments break the callee's caller contract, window
 * or fault guard (NL2828, or NL2829 for a fault guard); null when they meet it
 * or when any operand is unknown. `windowHeld` and `faultHeld` say the caller
 * already settles that guard at this call (a forwarder's own call, or a fault
 * check it ran and left on), so the call never reaches it with these
 * arguments. The same call answers the same each time it is asked.
 */
export const contractViolation = (
  program: CheckedProgram,
  caller: FunctionSig,
  call: Node,
  callee: FunctionSig,
  windowHeld: boolean,
  faultHeld: boolean
): string | null => {
  if (call.kind !== NodeKind.Call && call.kind !== NodeKind.New) {
    return null
  }
  if (callee.window.length > 0 && !windowHeld) {
    const broken = windowBroken(program, call, callee)
    if (broken !== null) {
      return broken
    }
  }
  if (callee.fault !== null && !faultHeld) {
    const broken = faultBroken(program, caller, call, callee)
    if (broken !== null) {
      return broken
    }
  }
  return isCallerContract(callee) ? contractBroken(program, call, callee) : null
}

/** A call `contractViolation` refuses: where it is, and the error it earns. */
export class ContractBreak {
  node: Node
  message: string

  constructor(node: Node, message: string) {
    this.node = node
    this.message = message
  }
}
