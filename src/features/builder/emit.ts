// The emitter's half of `nish:string` (docs/wp56-flat-memory-generators.md §5):
// the bodies of the module's intrinsics, the append of a template literal
// with no string built for the literal itself, and the builder stack's
// brackets. The runtime behind them is the end of `runtime/runtime-text.c`.

import { Node, NodeKind } from "../../syntax/nodes"
import { makesBuildersIn } from "../../analysis/escape"
import { FunctionSig } from "../../checker/program"
import { isFloat, isUnsigned, T_BOOL, T_F64, T_I64, T_U64 } from "../../checker/types"
import { loadData } from "../../codegen/arrays"
import { emitConversion } from "../../codegen/builtins"
import { Emitter } from "../../codegen/emit"
import { paramValue } from "../../codegen/ir"
import { boolText, loadStringLength, stringData, stringifyCallee } from "../../codegen/strings"
import { templateParts } from "../../codegen/util"
import { BuilderCall, isFileRole } from "./check"

/** The depth of the thread's builder stack, read inline: a scope's bracket is one load on its way in. */
export const loadBuilderDepth = (emitter: Emitter): string => {
  emitter.readsBuildersGlobal = true
  return emitter.fn.emitValue(
    "load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8"
  )
}

/**
 * Free the builders made since `depth` was read, before the arena memory their
 * headers are in is given back. The runtime is called only where there is one:
 * a scope that made none pays a load and a compare. `""` is a scope that makes
 * no builders, and emits nothing.
 */
export const releaseBuildersTo = (emitter: Emitter, depth: string): void => {
  if (depth.length === 0) {
    return
  }
  const fn = emitter.fn
  const made = fn.emitValue(`icmp ugt i32 ${loadBuilderDepth(emitter)}, ${depth}`)
  const free = fn.newBlock("builders.free")
  const freed = fn.newBlock("builders.freed")
  fn.emit(`br i1 ${made}, label %${free.label}, label %${freed.label}`)
  fn.placeBlock(free)
  fn.emit(`call void ${emitter.useRuntime("nish_builders_release")}(i32 ${depth})`)
  fn.emit(`br label %${freed.label}`)
  fn.placeBlock(freed)
}

/**
 * After a statement of `block` that found `opened` scopes open: a `using a =
 * arena()` it added takes the builder stack's depth beside the arena mark, if
 * the block makes builders. Called only in a function that makes builders:
 * in any other the depths stay empty, which is what `emitBlock` tests.
 */
export const noteBlockBuilders = (emitter: Emitter, block: Node, opened: i32): void => {
  const depths = emitter.openScopeBuilders
  while (depths.length > opened) {
    depths.pop()
  }
  while (depths.length < emitter.openScopes.length) {
    const at = depths.length
    const arena = at >= opened && at < emitter.openScopeArenas.length && emitter.openScopeArenas[at]
    const makes = arena && makesBuildersIn(emitter.program, emitter.table, emitter.facts, block)
    depths.push(makes ? loadBuilderDepth(emitter) : "")
  }
}

/** Free the builders made in the open `using a = arena()` blocks from `from` in: the outermost one's depth covers the rest. */
export const releaseBlockBuilders = (emitter: Emitter, from: i32): void => {
  const depths = emitter.openScopeBuilders
  for (let i: i32 = 0; i < depths.length && i < emitter.openScopes.length; i++) {
    if (i >= from && depths[i].length > 0) {
      releaseBuildersTo(emitter, depths[i])
      return
    }
  }
}

/** Parameter `at` of `sig` as the `i8*` the runtime takes. */
const headerOf = (emitter: Emitter, sig: FunctionSig, at: i32): string =>
  emitter.fn.emitValue(`bitcast ${emitter.llvm(sig.paramTypes[at])} ${paramValue(sig.paramNames[at])} to i8*`)

/** Append `bytes`, a pointer and a byte count, to the builder at `b`. */
const appendRaw = (emitter: Emitter, b: string, bytes: string): void => {
  emitter.fn.emit(`call void ${emitter.useRuntime("nish_builder_append")}(i8* ${b}, ${bytes})`)
}

/** Append the bytes of the string `text`. */
const appendString = (emitter: Emitter, b: string, text: string): void => {
  const n = loadStringLength(emitter, text)
  appendRaw(emitter, b, `i8* ${stringData(emitter, text)}, i64 ${n}`)
}

/**
 * The window of the `u8[]` parameter `at` of `sig` that the two after it bound,
 * as the pointer and byte count a runtime call takes. `appendBytes` and
 * `writeBytes`, the only callers, have checked the range
 * (`src/features/builder/module.ts`).
 */
const windowOf = (emitter: Emitter, sig: FunctionSig, at: i32): string => {
  const fn = emitter.fn
  const from = fn.emitValue(`sext i32 ${paramValue(sig.paramNames[at + 1])} to i64`)
  const to = fn.emitValue(`sext i32 ${paramValue(sig.paramNames[at + 2])} to i64`)
  const data = loadData(emitter, paramValue(sig.paramNames[at]))
  const first = fn.emitValue(`getelementptr inbounds i8, i8* ${data}, i64 ${from}`)
  return `i8* ${first}, i64 ${fn.emitValue(`sub i64 ${to}, ${from}`)}`
}

/** The one runtime call that is the body of a write handle's intrinsic: each answers a descriptor or an errno. */
const fileCall = (emitter: Emitter, sig: FunctionSig, role: BuilderCall): string => {
  const first = paramValue(sig.paramNames[0])
  if (role === BuilderCall.Create) {
    return `${emitter.useRuntime("nish_file_create")}(i8* ${first})`
  }
  if (role === BuilderCall.Write) {
    return `${emitter.useRuntime("nish_file_write_builder")}(i32 ${first}, i8* ${headerOf(emitter, sig, 1)})`
  }
  if (role === BuilderCall.WriteRange) {
    return `${emitter.useRuntime("nish_file_write")}(i32 ${first}, ${windowOf(emitter, sig, 1)})`
  }
  return `${emitter.useRuntime("nish_file_close")}(i32 ${first})`
}

/** The body of the intrinsic `role` names: one runtime call, or `clear`'s store. */
export const emitBuilderBody = (emitter: Emitter, sig: FunctionSig, role: BuilderCall): void => {
  const fn = emitter.fn
  if (isFileRole(role)) {
    fn.emit(`ret i32 ${fn.emitValue(`call i32 ${fileCall(emitter, sig, role)}`)}`)
    return
  }
  const b = headerOf(emitter, sig, 0)
  if (role === BuilderCall.TextOf) {
    fn.emit(`ret i8* ${fn.emitValue(`call i8* ${emitter.useRuntime("nish_builder_to_string")}(i8* ${b})`)}`)
    return
  }
  if (role === BuilderCall.Open) {
    fn.emit(`call void ${emitter.useRuntime("nish_builder_open")}(i8* ${b})`)
  } else if (role === BuilderCall.Reserve) {
    fn.emit(
      `call void ${emitter.useRuntime("nish_builder_reserve")}(i8* ${b}, i32 ${paramValue(sig.paramNames[1])})`
    )
  } else if (role === BuilderCall.Append) {
    appendString(emitter, b, paramValue(sig.paramNames[1]))
  } else if (role === BuilderCall.AppendRange) {
    appendRaw(emitter, b, windowOf(emitter, sig, 1))
  } else if (role === BuilderCall.AppendOther) {
    const other = headerOf(emitter, sig, 1)
    fn.emit(`call void ${emitter.useRuntime("nish_builder_append_builder")}(i8* ${b}, i8* ${other})`)
  } else if (role === BuilderCall.Clear) {
    const at = fn.emitValue(`getelementptr inbounds i8, i8* ${b}, i64 8`)
    const length = fn.emitValue(`bitcast i8* ${at} to i32*`)
    fn.emit(`store i32 0, i32* ${length}, align 4`)
  }
  fn.emit("ret void")
}

/** Append `value`, a template part of type `type` already evaluated, formatting a number in the block. */
const appendPart = (emitter: Emitter, b: string, type: i32, value: string): void => {
  const fn = emitter.fn
  if (type === T_BOOL) {
    appendString(emitter, b, boolText(emitter, value))
    return
  }
  if (stringifyCallee(type).length === 0) {
    appendString(emitter, b, value)
    return
  }
  if (isFloat(type)) {
    const wide = emitConversion(emitter, value, type, T_F64)
    fn.emit(`call void ${emitter.useRuntime("nish_builder_append_f64")}(i8* ${b}, double ${wide})`)
    return
  }
  const unsigned = isUnsigned(type)
  const wide = emitConversion(emitter, value, type, unsigned ? T_U64 : T_I64)
  const callee = unsigned ? "nish_builder_append_u64" : "nish_builder_append_i64"
  fn.emit(`call void ${emitter.useRuntime(callee)}(i8* ${b}, i64 ${wide})`)
}

/**
 * `b.append(`...`)`: every part is evaluated left to right and then appended,
 * so a part that appends to `b` itself lands before the whole template, as it
 * does where the template is a string. The template itself makes no string: a
 * constant part appends its literal and a number is formatted on the stack. A
 * hole that is a string expression, a nested template say, still makes its own.
 */
export const emitTemplateAppend = (emitter: Emitter, receiver: Node, template: Node): string => {
  const object = emitter.emitExpression(receiver)
  const parts = templateParts(template)
  const values = parts.map((part) =>
    part.kind === NodeKind.TemplateText ? emitter.stringConstant(part.text) : emitter.emitExpression(part)
  )
  const b = emitter.fn.emitValue(`bitcast ${emitter.llvm(emitter.typeOf(receiver))} ${object} to i8*`)
  for (let i = 0; i < parts.length && i < values.length; i++) {
    if (parts[i].kind === NodeKind.TemplateText) {
      appendString(emitter, b, values[i])
    } else {
      appendPart(emitter, b, emitter.typeOf(parts[i]), values[i])
    }
  }
  return ""
}
