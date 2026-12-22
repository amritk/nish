// A C extern variable (WP99 S8): `declare const environ: CPtr`,
// `declare let optind: i32`. The storage is C's, so this module names it with
// an external global and nothing else: no initialiser, no `constant` (C may
// write what the program cannot), and no alignment beyond the type's own.
//
// Each read is a load where it stands. Nothing here caches one, because any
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
import { isFloat } from "../../checker/types"
import { FLAG_POSTFIX, Node } from "../../syntax/nodes"

/** The type `@name` is declared with. C's `_Bool` is a byte, so a `boolean` is declared as one. */
const storageType = (emitter: Emitter, info: CGlobalInfo): string => {
  const ty = emitter.llvm(info.type)
  return ty === "i1" ? "i8" : ty
}

const load = (emitter: Emitter, info: CGlobalInfo): string => {
  const ty = storageType(emitter, info)
  emitter.declareGlobal(`@${info.name} = external global ${ty}`)
  const loaded = emitter.fn.emitValue(`load ${ty}, ${ty}* @${info.name}${emitter.alignSuffix(info.type)}`)
  return ty === emitter.llvm(info.type) ? loaded : emitter.fn.emitValue(`icmp ne i8 ${loaded}, 0`)
}

const store = (emitter: Emitter, info: CGlobalInfo, value: string): void => {
  const ty = storageType(emitter, info)
  const stored = ty === emitter.llvm(info.type) ? value : emitter.fn.emitValue(`zext i1 ${value} to i8`)
  emitter.declareGlobal(`@${info.name} = external global ${ty}`)
  emitter.fn.emit(`store ${ty} ${stored}, ${ty}* @${info.name}${emitter.alignSuffix(info.type)}`)
}

/**
 * The name in a value position: the variable's value, or a struct variable's
 * address. The struct is declared as the bytes `readStruct` copies, because
 * its fields are only ever read from that copy.
 */
export const emitCGlobalRead = (emitter: Emitter, info: CGlobalInfo): string => {
  const layout = info.layout
  if (layout === null) {
    return load(emitter, info)
  }
  const bytes = `[${layout.size} x i8]`
  emitter.declareGlobal(`@${info.name} = external global ${bytes}`)
  return emitter.fn.emitValue(`bitcast ${bytes}* @${info.name} to i8*`)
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
