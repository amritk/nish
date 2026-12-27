// A C extern variable (WP99 S8): `declare const environ: CPtr`,
// `declare let optind: i32`. The storage is C's, so this module names it with
// an external global and nothing else: no initialiser, no `constant` (C may
// write what the program cannot), and no alignment beyond the type's own.
//
// Each read is a load where it stands, except of an array or a struct, whose
// name is its address and which nothing loads. Nothing here caches one, because any
// call may run C code that writes the variable.

import { Emitter } from "../../codegen/emit"
import {
  compoundIntegerOpcode,
  emitBitwiseCombine,
  emitFloatArithmetic,
  emitIntBinary,
  isBitwiseAssignment,
  withoutEquals,
} from "../../codegen/ops"
import { CGlobalInfo } from "../../checker/program"
import { isFloat, T_BOOL } from "../../checker/types"
import { FLAG_POSTFIX, Node } from "../../syntax/nodes"

/** The type `@name` is declared with. C's `_Bool` is a byte, so a `boolean` is declared as one. */
const storageType = (emitter: Emitter, info: CGlobalInfo): string =>
  info.type === T_BOOL ? "i8" : emitter.llvm(info.type)

/** Declares the storage as `ty` and gives its address. */
const address = (emitter: Emitter, info: CGlobalInfo, ty: string): string => {
  emitter.declareGlobal(`@${info.name} = external global ${ty}`)
  return `${ty}* @${info.name}`
}

const load = (emitter: Emitter, info: CGlobalInfo): string => {
  const ty = storageType(emitter, info)
  const loaded = emitter.fn.emitValue(
    `load ${ty}, ${address(emitter, info, ty)}${emitter.alignSuffix(info.type)}`
  )
  return info.type === T_BOOL ? emitter.fn.emitValue(`icmp ne i8 ${loaded}, 0`) : loaded
}

const store = (emitter: Emitter, info: CGlobalInfo, value: string): void => {
  const ty = storageType(emitter, info)
  const stored = info.type === T_BOOL ? emitter.fn.emitValue(`zext i1 ${value} to i8`) : value
  emitter.fn.emit(`store ${ty} ${stored}, ${address(emitter, info, ty)}${emitter.alignSuffix(info.type)}`)
}

/**
 * The name in a value position: the variable's value, or a struct or array
 * variable's address. The struct is declared as the bytes `readStruct` copies,
 * because its fields are only ever read from that copy. An array is declared
 * as no bytes at all: `CAddress` does not say how many C gave it, and a length
 * LLVM believed would have to be right.
 */
export const emitCGlobalRead = (emitter: Emitter, info: CGlobalInfo): string => {
  if (info.address) {
    return emitter.fn.emitValue(`bitcast ${address(emitter, info, "[0 x i8]")} to i8*`)
  }
  const layout = info.layout
  if (layout === null) {
    return load(emitter, info)
  }
  return emitter.fn.emitValue(`bitcast ${address(emitter, info, `[${layout.size} x i8]`)} to i8*`)
}

/** `x = e` and `x op= e`. JS reads `x` before it evaluates `e`; the value is the stored result. */
export const emitCGlobalAssignment = (emitter: Emitter, expr: Node, info: CGlobalInfo): string => {
  const op = expr.text
  if (op === "=") {
    const assigned = emitter.emitExpression(expr.children[1])
    store(emitter, info, assigned)
    return assigned
  }
  const old = load(emitter, info)
  if (isBitwiseAssignment(op)) {
    const combined = emitBitwiseCombine(emitter, op, info.type, old, expr.children[1])
    store(emitter, info, combined)
    return combined
  }
  const rhs = emitter.emitExpression(expr.children[1])
  const value = isFloat(info.type)
    ? emitFloatArithmetic(emitter, withoutEquals(op), info.type, old, rhs, expr)
    : emitIntBinary(emitter, compoundIntegerOpcode(op, emitter.opts.json), info.type, old, rhs, expr)
  store(emitter, info, value)
  return value
}

/** `++x`/`x++`/`--x`/`x--`: postfix yields the old value, prefix the new one. */
export const emitCGlobalIncDec = (emitter: Emitter, expr: Node, info: CGlobalInfo): string => {
  const increment = expr.text === "++"
  const old = load(emitter, info)
  // `1.0` in LLVM's hex form; the same 64-bit pattern serves `float` and `double`.
  const value = isFloat(info.type)
    ? emitter.fn.emitValue(
        `${increment ? "fadd" : "fsub"} ${emitter.llvm(info.type)} ${old}, 0x3FF0000000000000`
      )
    : emitIntBinary(emitter, increment ? "add" : "sub", info.type, old, "1", expr)
  store(emitter, info, value)
  return expr.flags === FLAG_POSTFIX ? old : value
}
