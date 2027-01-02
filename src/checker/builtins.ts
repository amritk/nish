// Builtins for stage1 (stage0's `src/checker/builtins.ts`, `math.ts`, `io.ts` and the
// dotted-call table of `strings.ts`; docs/wp14-selfhost.md milestone S3,
// pass 2): the functions that exist without a declaration.
//
// Two families. **Dotted callees** (`console.log`, `Math.sqrt`,
// `process.exit`, `Arena.mark`, `String.fromCharCode`) are told from method
// calls by whether the receiver is a value; **plain callees** (`toI32`,
// `parseInt`, `readFileSync`, `panic`) are consulted only when no user
// function of that name is in scope, so a user definition always wins.
//
// `requireStatementPosition` is the one place the missing parent pointers
// show: stage0 asks whether the call's parent is an expression statement, and
// here `checkStatement` records the expression it is about to check so the
// builtin can compare against it. One field instead of a parent chain.

import { typedArrayElement } from "./annotations"
import { readonlyWriteMessage, typedArraySpelling } from "./arrays"
import { isFileText } from "../features/builder/check"
import { DATE_UTC_LOCAL } from "../features/compat/date"
import { CheckContext } from "./context"
import { fitArguments } from "./declarations"
import { checkExpression, literalArithmetic, literalOperand } from "./expressions"
import { internalErrorFor } from "../support/ice"
import { bitCountTop, checkIndexArgument } from "./members"
import {
  isNetBufferLetter,
  isNetExport,
  isNetWrittenLetter,
  isSimdExport,
  isTermExport,
  isUnsafeExport,
  NET_STRING,
  isNetWordsLetter,
  netAnswersResult,
  netOption,
  netSignature,
  PANIC_SPECIFIER,
  unsafeModule,
} from "./nish-modules"
import { Node, NodeKind } from "../syntax/nodes"
import { callsLocal, EnumInfo, FunctionSig } from "./program"
import { checkSimdCall } from "../features/simd/simd"
import { opaqueReferenceMessage } from "../features/fnrefs/fnrefs"
import { routedBuiltinLocal } from "./std-modules"
import { Scope } from "./symbols"
import { layoutClass } from "./structs"
import {
  isNumeric,
  R_UNKNOWN,
  T_BOOL,
  T_CPTR,
  T_ERROR,
  T_F32,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_I16,
  T_I8,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
} from "./types"

/** `Math.sqrt` and friends: one `f64` in, one `f64` out. */
const isF64Unary = (name: string): boolean =>
  name === "sqrt" ||
  name === "floor" ||
  name === "ceil" ||
  name === "trunc" ||
  name === "round" ||
  name === "sin" ||
  name === "cos" ||
  name === "tan" ||
  name === "exp" ||
  name === "log"

/** `Math.pow`, `atan2` and `hypot`: two `f64` in, one `f64` out. */
const isF64Binary = (name: string): boolean => name === "pow" || name === "atan2" || name === "hypot"

/** Whether a bare identifier names a builtin namespace rather than a value. */
const isNamespace = (name: string): boolean =>
  name === "console" ||
  name === "Math" ||
  name === "process" ||
  name === "String" ||
  name === "Arena" ||
  name === "Date" ||
  name === "crypto"

/**
 * WP34 N3. `Date` is a namespace with one member, the wall clock. Everything
 * else JavaScript hangs on it — `new Date()`, `Date.parse`, `Date.UTC`, a
 * `Date` passed as a value — is an object with a time zone and a calendar, so
 * each is refused by this one rule, wherever the checker meets it. WP28
 * C-lib's `date` feature binds a UTC `Date` object (`src/features/compat/date.ts`), and
 * the rule refuses what that object leaves out too, in the same words in
 * either dialect, which the erasure invariant holds a refusal to.
 */
export const dateRefusal = (what: string): string =>
  `\`${what}\` is refused: Nish's \`Date\` reads no time zone and parses no string; it is \`Date.now()\`, the wall clock in milliseconds, and under the compatibility dialect's \`date\` feature a UTC \`Date\` object, made by \`new Date()\`, \`new Date(ms)\` or \`Date.UTC(...)\` and read by \`getTime\`, \`toISOString\` and the \`getUTC*\` methods`

/**
 * The same for `crypto`, whose one member is the entropy source, answering a
 * `Result` instead of exiting.
 */
export const cryptoRefusal = (what: string): string =>
  `\`${what}\` is refused: the one \`crypto\` member is \`crypto.getRandomValues(bytes)\`, ` +
  "which answers `Ok(bytes)` or `Err(errno)`"

/**
 * Refuses a builtin that reaches the operating system when `refused`, on a wasm
 * build that has none to reach. True when the call was refused.
 */
const refuseWhen = (ctx: CheckContext, refused: boolean, call: Node, name: string): boolean => {
  if (!refused) {
    return false
  }
  ctx.error(call, `\`${name}\` reaches the operating system, and a wasm32 build has none to reach`)
  return true
}

/**
 * WP34 N3. The host builtins call `runtime-host.c`, which is empty on a wasm
 * target, so there they are refused here rather than failing to link. True
 * when the call was refused.
 */
export const refuseOnWasm = (ctx: CheckContext, call: Node, name: string): boolean =>
  refuseWhen(ctx, ctx.wasm, call, name)

/**
 * `nish:term` runs under WASI, whose libc has `read` and `poll` on stdin, so
 * only a freestanding wasm32 build, whose `runtime-wasm.c` has no stdin, refuses
 * it. True when the call was refused.
 */
const refuseOnFreestandingWasm = (ctx: CheckContext, call: Node, name: string): boolean =>
  refuseWhen(ctx, ctx.wasmFreestanding, call, name)

/**
 * WP44 Q7. The four `file*` builtins read through a libc a freestanding
 * wasm32 build does not have, while `--profile wasi` reads through wasi-libc,
 * so the refusal is keyed on the target, with words of its own that name the
 * build that has one. True when the call was refused.
 */
const refuseFileOnFreestandingWasm = (ctx: CheckContext, call: Node, name: string): boolean => {
  if (!ctx.wasmFreestanding) {
    return false
  }
  ctx.error(
    call,
    `\`${name}\` reads a file, and a freestanding wasm32 build has no file system to read (build with \`--profile wasi\`)`
  )
  return true
}

/** The type a plain-identifier builtin converts to, or -1 when the name is not one. */
export const conversionTarget = (name: string): i32 => {
  if (name === "toI32") {
    return T_I32
  }
  if (name === "toI64") {
    return T_I64
  }
  if (name === "toI8") {
    return T_I8
  }
  if (name === "toI16") {
    return T_I16
  }
  if (name === "toU8") {
    return T_U8
  }
  if (name === "toU16") {
    return T_U16
  }
  if (name === "toU32") {
    return T_U32
  }
  if (name === "toU64") {
    return T_U64
  }
  if (name === "toF32") {
    return T_F32
  }
  if (name === "toF64") {
    return T_F64
  }
  return -1
}

/**
 * The path builtins (#2888): `renameSync`, `unlinkSync`, `mkdirSync`,
 * `mkdirSyncMode`, `readdirSync` and `realpathSync`, each answering a `Result`
 * whose `Err` is the positive errno.
 */
export const isPathBuiltin = (name: string): boolean =>
  name === "renameSync" ||
  name === "unlinkSync" ||
  name === "mkdirSync" ||
  name === "mkdirSyncMode" ||
  name === "readdirSync" ||
  name === "realpathSync"

/**
 * The descriptor and stat builtins (#2889): `fileOpen`, `fileOpenNoLinks`,
 * `fileReadAt`, `fileSize`, `fileMtime`, `fileClose`, `lstatOwnerModeSync` and
 * `statMtimeSync`, each answering a `Result` whose `Err` is the positive errno.
 */
export const isFdBuiltin = (name: string): boolean =>
  name === "fileOpen" ||
  name === "fileOpenNoLinks" ||
  name === "fileReadAt" ||
  name === "fileSize" ||
  name === "fileMtime" ||
  name === "fileClose" ||
  name === "lstatOwnerModeSync" ||
  name === "statMtimeSync"

/** The sentence that sends a removed `…Result` bridge to its real name. */
const useInstead = (call: string, answer: string): string => `use \`${call}\`, which answers \`${answer}\``

/**
 * The `…Result` bridge of a path, descriptor or stat builtin (#2981), removed
 * once its real name answered the same `Result` (#2890): the sentence naming
 * that name, or "".
 */
const removedBridge = (name: string): string => {
  if (name === "renameSyncResult") {
    return useInstead("renameSync(from, to)", "Result<void, i32>")
  }
  if (name === "unlinkSyncResult") {
    return useInstead("unlinkSync(path)", "Result<void, i32>")
  }
  if (name === "mkdirSyncResult") {
    return useInstead("mkdirSync(path)", "Result<void, i32>")
  }
  if (name === "mkdirSyncModeResult") {
    return useInstead("mkdirSyncMode(path, mode)", "Result<void, i32>")
  }
  if (name === "readdirSyncResult") {
    return useInstead("readdirSync(path)", "Result<string[], i32>")
  }
  if (name === "realpathSyncResult") {
    return useInstead("realpathSync(path)", "Result<string, i32>")
  }
  if (name === "fileOpenResult") {
    return useInstead("fileOpen(path)", "Result<i32, i32>")
  }
  if (name === "fileReadAtResult") {
    return useInstead("fileReadAt(fd, buf, off, len, pos)", "Result<i32, i32>")
  }
  if (name === "fileSizeResult") {
    return useInstead("fileSize(fd)", "Result<i64, i32>")
  }
  if (name === "fileCloseResult") {
    return useInstead("fileClose(fd)", "Result<void, i32>")
  }
  if (name === "lstatOwnerModeSyncResult") {
    return useInstead("lstatOwnerModeSync(path)", "Result<i64, i32>")
  }
  if (name === "statMtimeSyncResult") {
    return useInstead("statMtimeSync(path)", "Result<f64, i32>")
  }
  return ""
}

/**
 * The file builtins removed in favour of their `Result` forms (the four twins
 * and the twelve `…Result` bridges), each with the sentence that names its
 * replacement, so a program that still calls one is told where to go; "" for
 * any other name.
 */
export const removedFileBuiltin = (name: string): string => {
  if (name === "readFileBytesSync") {
    return "use `readBytesSync(path)`, which answers `Result<u8[], i32>`"
  }
  if (name === "writeFileBytesSync") {
    return "use `writeFileSync(path, bytes)`, which answers `Result<void, i32>`"
  }
  if (name === "writeFileSyncMode") {
    return "use `writeFileSync(path, data, mode)`, which answers `Result<void, i32>`"
  }
  if (name === "createFileExclusiveSync") {
    return "use `createFileSync(path, data, mode)`, which answers `Result<void, i32>` and `Err(17)` when the file exists"
  }
  return removedBridge(name)
}

export const isBuiltinFunction = (name: string): boolean => {
  if (conversionTarget(name) >= 0) {
    return true
  }
  return (
    name === "f64ToBits" ||
    name === "f32ToBits" ||
    name === "bitsToF64" ||
    name === "bitsToF32" ||
    name === "ctSelect" ||
    name === "ctEq" ||
    name === "mulHigh" ||
    name === "mulHighIsNative" ||
    name === "parseInt" ||
    name === "parseFloat" ||
    name === "Number" ||
    name === "readFileSync" ||
    name === "writeFileSync" ||
    name === "appendFileSync" ||
    name === "readBytesSync" ||
    name === "createFileSync" ||
    name === "write" ||
    name === "writeError" ||
    name === "panic" ||
    name === "mkdirSync" ||
    name === "spawnSync" ||
    name === "spawnSyncTo" ||
    name === "readdirSync" ||
    name === "monotonicNanos" ||
    name === "wallClockNanos" ||
    name === "isDirectorySync" ||
    name === "getenv" ||
    name === "realpathSync" ||
    name === "statMtimeSync" ||
    name === "signalFd" ||
    name === "readSignal" ||
    name === "arena" ||
    name === "secureZero" ||
    name === "lstatOwnerModeSync" ||
    name === "geteuid" ||
    name === "isExecutableSync" ||
    name === "spawn" ||
    name === "spawnPiped" ||
    name === "spawnPipedWithin" ||
    name === "spawnWithFds" ||
    name === "kill" ||
    name === "waitPid" ||
    name === "availableParallelism" ||
    name === "totalMemory" ||
    isPathBuiltin(name) ||
    isFdBuiltin(name) ||
    name === "writeBytes" ||
    name === "setNice" ||
    name === "setIdlePriority" ||
    name === "setCpuAffinity" ||
    isTermExport(name) ||
    isNetExport(name) ||
    isUnsafeExport(name) ||
    name === "enumOrdinal" ||
    name === "enumCount" ||
    name === "misuse"
  )
}

/** `console.log(x)`, `write(s)` and the rest accept these and nothing else. */
const isStringifiable = (type: i32): boolean => isNumeric(type) || type === T_BOOL || type === T_STRING

/**
 * The arity wording every builtin and every array or string method uses:
 * "expects exactly 1 argument". A *user* method says "expects 1 argument(s)"
 * instead (`checkMethodArguments`), and both are pinned by `.err` goldens.
 */
export const checkBuiltinArity = (
  ctx: CheckContext,
  call: Node,
  name: string,
  args: Node,
  arity: i32
): boolean => {
  if (args.children.length === arity) {
    return true
  }
  const plural = arity === 1 ? "" : "s"
  ctx.error(call, `\`${name}\` expects exactly ${arity} argument${plural}, got ${args.children.length}`)
  return false
}

/** A `void` builtin used as a value; the check stage0 makes against the parent node. */
export const requireStatementPosition = (ctx: CheckContext, call: Node, name: string): void => {
  const statement = ctx.statementExpression
  if (statement === null || statement !== call) {
    ctx.error(call, `\`${name}\` returns void and can only be used as a statement`)
  }
}

export const checkArgumentType = (
  ctx: CheckContext,
  arg: Node,
  scope: Scope,
  name: string,
  want: i32
): void => {
  const got = checkExpression(ctx, arg, scope, want)
  if (got !== T_ERROR && got !== want) {
    // "an argument of type" rather than the bare type, so the message has a
    // literal run a diagnostic code can be derived from; stage0 words it the
    // same way in stage0's `src/checker/builtins.ts` and stage0's `src/checker/math.ts`.
    ctx.error(
      arg,
      `\`${name}\` expects an argument of type ${ctx.table.typeName(want)}, got ${ctx.table.typeName(got)}`
    )
  }
}

/**
 * `ctSelect(mask, a, b)` and `ctEq(a, b)` (WP34 N6): every operand one type,
 * and that type `u32` or `u64`, which is also the answer.
 *
 * Only the two unsigned words, because a mask is a bit pattern: all-ones in a
 * signed type reads as -1, and a mask narrower than a word is not what the
 * limb arithmetic the crypto lanes write deals in.
 */
const checkConstantTime = (ctx: CheckContext, call: Node, scope: Scope, name: string, args: Node): i32 =>
  checkOneWordType(
    ctx,
    call,
    scope,
    name,
    args,
    name === "ctSelect" ? 3 : 2,
    T_U32,
    T_U64,
    "u32 or u64 operands (convert with toU32 or toU64)"
  )

/**
 * `mulHigh(a, b)` (WP41): the high 64 bits of the 128-bit product of two
 * `u64`s, and a `u64` itself. Only `u64`, because the high half is a fact of
 * one width: a `u32` product already fits in a `u64`, and a signed high half
 * is a different answer. Each operand is checked against `u64`, so a bare
 * literal takes that type, and one that does not fit is the literal's own
 * refusal.
 */
const checkMulHigh = (ctx: CheckContext, call: Node, scope: Scope, name: string, args: Node): i32 => {
  if (!checkBuiltinArity(ctx, call, name, args, 2)) {
    return T_ERROR
  }
  const first = checkMulHighOperand(ctx, args.children[0], scope, name)
  const second = checkMulHighOperand(ctx, args.children[1], scope, name)
  return first && second ? T_U64 : T_ERROR
}

/**
 * One `mulHigh` operand, checked against `u64`: true when it is one, and
 * false after an error otherwise. Called once per operand rather than from a
 * loop, whose passes would each keep the error's type name (NL9011).
 */
const checkMulHighOperand = (ctx: CheckContext, arg: Node, scope: Scope, name: string): boolean => {
  const got = checkExpression(ctx, arg, scope, T_U64)
  if (got === T_ERROR) {
    return false
  }
  if (got !== T_U64) {
    ctx.error(arg, `\`${name}\` takes u64 operands (convert with toU64), got ${ctx.table.typeName(got)}`)
    return false
  }
  return true
}

/**
 * The enum whose type is `type`, wherever the program declares it: a generic
 * body is checked in its own module, which need not import the enum it is
 * instantiated over. `null` for a type that is no enum.
 */
const enumOfType = (ctx: CheckContext, type: i32): EnumInfo | null => {
  const base = ctx.table.enumBase(type)
  if (base < 0) {
    return null
  }
  for (const info of ctx.program.enumList) {
    if (info.type === base) {
      return info
    }
  }
  for (const peer of ctx.peers) {
    for (const info of peer.program.enumList) {
      if (info.type === base) {
        return info
      }
    }
  }
  return null
}

/**
 * `enumOrdinal(k)`, the index of `k` among its enum's distinct values, and
 * `enumCount(k)`, how many there are. The ordinal's type is the range it lands
 * in. The count is recorded on either call for the prover, since an index or an
 * operand is recorded at its base type and says nothing of its range, and for
 * the emitter.
 */
const checkEnumBuiltin = (ctx: CheckContext, call: Node, scope: Scope, name: string, args: Node): i32 => {
  if (!checkBuiltinArity(ctx, call, name, args, 1)) {
    return T_ERROR
  }
  const arg = args.children[0]
  const got = checkExpression(ctx, arg, scope, -1)
  if (got === T_ERROR) {
    return T_ERROR
  }
  const info = enumOfType(ctx, got)
  if (info === null) {
    return ctx.errorType(arg, `\`${name}\` takes a value of an enum, got ${ctx.table.typeName(got)}`)
  }
  const count = info.distinctValues().length
  ctx.program.nodeCaseValues[call.id] = toI64(count)
  return name === "enumCount" ? T_I32 : ctx.table.rangedOf(0, count - 1)
}

/**
 * `wrappingAdd(a, b)`, `wrappingSub(a, b)` and `wrappingMul(a, b)`, from
 * `nish:unsafe`: both operands one type, and that type `i32` or `i64`, which
 * is also the answer. Only the signed words, because they are the ones whose
 * `+ - *` carry `nsw`: an unsigned operator already wraps, and a narrower
 * width than a word has no instruction of its own to wrap in.
 */
const checkWrapping = (ctx: CheckContext, call: Node, scope: Scope, name: string, args: Node): i32 =>
  checkOneWordType(
    ctx,
    call,
    scope,
    name,
    args,
    2,
    T_I32,
    T_I64,
    "i32 or i64 operands (convert with toI32 or toI64)"
  )

/**
 * Every operand one type, and that type `narrow` or `wide`, which is also the
 * answer; `takes` names the two in the refusal. A bare numeric literal takes
 * its type from the first operand that is not one, so `ctEq(x, 0)` and
 * `wrappingAdd(1, n)` read naturally whichever side the literal is on; what
 * counts as the literal (`-1` and `(0)` do) is the operators' rule,
 * `literalOperand`.
 */
const checkOneWordType = (
  ctx: CheckContext,
  call: Node,
  scope: Scope,
  name: string,
  args: Node,
  arity: i32,
  narrow: i32,
  wide: i32,
  takes: string
): i32 => {
  if (!checkBuiltinArity(ctx, call, name, args, arity)) {
    return T_ERROR
  }
  let lead = 0
  while (lead < arity - 1 && literalOperand(args.children[lead])) {
    lead = lead + 1
  }
  const type = checkExpression(ctx, args.children[lead], scope, -1)
  // The type is judged first, at the operand it was read from: a boolean mask
  // is told the types the builtin takes rather than that it differs from `a`,
  // and a literal is never measured against a type that was not admissible
  // (`ctSelect(m, 0x80000000, 0)` on an `i32` mask is NL2399, not "does not
  // fit in i32"). Every other operand is still checked, so an error inside
  // one is reported too.
  const admitted = type === narrow || type === wide
  if (type !== T_ERROR && !admitted) {
    ctx.error(args.children[lead], `\`${name}\` takes ${takes}, got ${ctx.table.typeName(type)}`)
  }
  let other = -1
  let failed = !admitted
  for (let i = 0; i < arity; i++) {
    if (i !== lead && (admitted || !literalOperand(args.children[i]))) {
      const got = checkExpression(ctx, args.children[i], scope, admitted ? type : -1)
      if (got === T_ERROR) {
        failed = true
      } else if (admitted && got !== type && other < 0) {
        other = got
      }
    }
  }
  if (failed) {
    return T_ERROR
  }
  if (other >= 0) {
    return ctx.errorType(
      call,
      `\`${name}\` needs every operand of one type, got ${ctx.table.typeName(type)} and ${ctx.table.typeName(other)}`
    )
  }
  return type
}

/**
 * `uncheckedGet(xs, i)` and `uncheckedSet(xs, i, v)`, from `nish:unsafe`: the
 * element `xs[i]` reads or writes, with no bounds check. The receiver is an
 * array of numbers, the index an `i32`, as `runtime/nish.d.ts` declares it,
 * and the value of a store the element type itself.
 *
 * Numbers only, because an element of any other type is a pointer or a
 * struct that a store would make the array hold, and what an array holds is a
 * fact the escape and inline-array analyses read off `xs[i] = v` alone. A
 * number is copied in and out and is held by nothing. A `readonly` array is
 * read and never written, as everywhere else.
 */
const checkUncheckedAccess = (ctx: CheckContext, call: Node, scope: Scope, name: string, args: Node): i32 => {
  const store = name === "uncheckedSet"
  if (!checkBuiltinArity(ctx, call, name, args, store ? 3 : 2)) {
    return store ? T_VOID : T_ERROR
  }
  const receiver = args.children[0]
  const array = checkExpression(ctx, receiver, scope, -1)
  let elem = T_ERROR
  if (array !== T_ERROR) {
    if (!ctx.table.isArray(array) || !isNumeric(ctx.table.refOf(array))) {
      ctx.error(
        receiver,
        `\`${name}\` takes an array of numbers (i32, i64, i8, i16, u8, u16, u32, u64, f32 or f64), got ${ctx.table.typeName(array)}`
      )
    } else if (store && ctx.table.isReadonlyArray(array)) {
      ctx.error(receiver, readonlyWriteMessage(ctx, array, `\`${name}\` through`))
    } else {
      elem = ctx.table.refOf(array)
    }
  }
  checkArgumentType(ctx, args.children[1], scope, name, T_I32)
  if (!store) {
    return elem
  }
  if (elem === T_ERROR) {
    checkExpression(ctx, args.children[2], scope, -1)
  } else {
    checkArgumentType(ctx, args.children[2], scope, name, elem)
  }
  requireStatementPosition(ctx, call, name)
  return T_VOID
}

/**
 * A `nish:unsafe` function called by its global name. The ten are declared
 * as globals in `runtime/nish.d.ts`, as every `nish:` export is, but a
 * program reaches them only through the import: an unchecked index and a
 * defined wrap are each a decision about one site, and the import is what
 * makes every module that takes one say so where a reader looks first.
 */
const unsafeImportMessage = (name: string): string =>
  `\`${name}\` is a \`${unsafeModule()}\` function and is called only through an import of it, so that each module that gives up a check or defines a wrap says so at its top: add \`import { ${name} } from "${unsafeModule()}"\``

/**
 * `misuse` is reached only through `nish:panic`, for the reason the unsafe
 * functions are: the no-panic scope allows the site, and the import is what
 * makes each module that takes that allowance say so at its top.
 */
const misuseImportMessage = (): string =>
  `\`misuse\` is a \`${PANIC_SPECIFIER}\` name and is used only through an import of it: add \`import { misuse } from "${PANIC_SPECIFIER}"\``

// ---- Namespace properties -----------------------------------------------------------

/** `Math.PI`, `Math.E`, `process.argv`, `process.platform`, `process.arch`. */
export const checkNamespaceProperty = (
  ctx: CheckContext,
  expr: Node,
  namespace: string,
  member: string
): i32 => {
  if (namespace === "Math" && (member === "PI" || member === "E")) {
    return T_F64
  }
  if (namespace === "process" && member === "argv") {
    if (!ctx.entryHasMain) {
      return ctx.errorType(
        expr,
        "`process.argv` requires a `main` entry point (this program has no `export const main`)"
      )
    }
    ctx.program.usesArgv = true
    return ctx.table.arrayOf(T_STRING)
  }
  // WP14 §7a. What machine the *program* runs on, and unlike `process.argv`
  // there is nothing for an entry wrapper to build, so no rule is attached: a
  // library without a `main` may read them too. They exist because
  // `--target host` has to ask the machine what it is and nothing else in the
  // language does; the spellings are Node's, so `src/codegen/target.ts` composes the
  // triple from them exactly as stage0's `src/codegen/target.ts` does.
  if (namespace === "process" && (member === "platform" || member === "arch")) {
    return T_STRING
  }
  // `nish:net`'s socket option ids, the one integer constants a `nish:`
  // module exports: read as a value like `platform`, and folded to the id.
  if (namespace === "" && netOption(member) > 0) {
    return T_I32
  }
  if (namespace === "Date") {
    return ctx.errorType(expr, dateRefusal(`Date.${member}`))
  }
  if (namespace === "crypto") {
    return ctx.errorType(expr, cryptoRefusal(`crypto.${member}`))
  }
  if (!isNamespace(namespace)) {
    return ctx.errorType(expr.children[0], `Unknown identifier \`${namespace}\``)
  }
  return ctx.errorType(expr, `Unknown builtin \`${namespace}.${member}\``)
}

// ---- Dotted calls -------------------------------------------------------------------

/** `console.log(x)`, `Math.sqrt(x)`, `process.exit(n)`, `Arena.mark()`, ... */
/**
 * Every dotted builtin, in the order stage0's `src/checker/strings.ts` builds its
 * `builtinCalls` table — `Object.keys` there, so the order is the table's and
 * the string is the tail of the one refusal stage0 has for an unknown one.
 * stage1 refused in four places with four shorter sentences and named the
 * receiver rather than the call when the namespace itself was unknown, so
 * `foo.bar(1)` was `Unknown identifier \`foo\`` here and
 * `Unknown builtin \`foo.bar\` (supported: …)` there (WP19 §A3,
 * `tests/cases/reject_unknown_builtin`).
 */
const SUPPORTED_BUILTINS: string =
  "console.log, console.error, String.fromCharCode, String.fromBytes, Math.sqrt, Math.floor, Math.ceil, " +
  "Math.trunc, Math.round, Math.sin, Math.cos, Math.tan, Math.exp, Math.log, Math.pow, Math.atan2, " +
  "Math.hypot, Math.abs, Math.sign, Math.min, Math.max, Math.clz32, Math.ctz32, Math.popcount32, Math.clz64, " +
  "Math.ctz64, Math.popcount64, Math.imul, Math.random, process.exit, " +
  "Arena.mark, Arena.used, Date.now, crypto.getRandomValues"

/**
 * Whether `arg` holds a function reference, possibly `null`: a local, a field
 * or an element of a reference type, or a top-level function. `JSON.stringify`
 * of one is refused as printing a reference is, since Node would print the
 * function's source. A field or element is checked for its type; any other
 * argument is left unchecked, as the call is refused either way.
 */
const namesReference = (ctx: CheckContext, arg: Node, scope: Scope): boolean => {
  if (arg.kind === NodeKind.Member || arg.kind === NodeKind.Index) {
    const got = checkExpression(ctx, arg, scope, -1)
    return got !== T_ERROR && ctx.table.isFnRef(ctx.table.stripNull(got))
  }
  if (arg.kind !== NodeKind.Ident) {
    return false
  }
  const local = scope.lookup(arg.text)
  if (local !== null) {
    return ctx.table.isFnRef(ctx.table.stripNull(scope.typeOf(local)))
  }
  return ctx.signature(arg.text) !== null
}

/** stage0's one sentence for a call whose dotted name is not a builtin. */
const unknownBuiltin = (ctx: CheckContext, at: Node, name: string): i32 =>
  ctx.errorType(at, `Unknown builtin \`${name}\` (supported: ${SUPPORTED_BUILTINS})`)

/**
 * A dotted builtin reached without its dot, because a `nish:` import renamed
 * it. `process.exit` is the only one any module exports today; a second would
 * add a branch here rather than a path of its own.
 */
export const checkImportedDottedBuiltin = (
  ctx: CheckContext,
  call: Node,
  scope: Scope,
  namespace: string,
  member: string
): i32 => checkProcess(ctx, call, call.children[1], `${namespace}.${member}`, member, scope)

export const checkBuiltinCall = (ctx: CheckContext, call: Node, scope: Scope): i32 => {
  const access = call.children[0]
  const receiver = access.children[0]
  const args = call.children[1]
  if (receiver.kind !== NodeKind.Ident) {
    return ctx.errorType(call, "Only direct calls to named functions are supported")
  }
  const namespace = receiver.text
  const member = access.text
  const name = `${namespace}.${member}`
  if (!isNamespace(namespace)) {
    if (
      name === "JSON.stringify" &&
      args.children.length === 1 &&
      namesReference(ctx, args.children[0], scope)
    ) {
      return ctx.errorType(args.children[0], opaqueReferenceMessage(ctx.textOf(args.children[0])))
    }
    // stage0 looks the whole dotted name up in one table and names the call,
    // not the receiver: the callee is what was not found.
    return unknownBuiltin(ctx, call.children[0], name)
  }
  if (namespace === "console") {
    return checkConsole(ctx, call, args, name, member, scope)
  }
  if (namespace === "Math") {
    return checkMath(ctx, call, args, name, member, scope)
  }
  if (namespace === "process") {
    return checkProcess(ctx, call, args, name, member, scope)
  }
  if (namespace === "Arena") {
    return checkArena(ctx, call, args, name, member)
  }
  if (namespace === "Date") {
    return checkDate(ctx, call, args, name, member, scope)
  }
  if (namespace === "crypto") {
    return checkCrypto(ctx, call, args, name, member, scope)
  }
  if (member === "fromCharCode") {
    if (checkBuiltinArity(ctx, call, "String.fromCharCode", args, 1)) {
      checkIndexArgument(ctx, args.children[0], scope, "String.fromCharCode")
    }
    return T_STRING
  }
  if (member === "fromBytes") {
    return checkFromBytes(ctx, call, args, scope)
  }
  return unknownBuiltin(ctx, call.children[0], name)
}

/**
 * `String.fromBytes(bytes, start, end)`: the string of `bytes[start..end)`,
 * one allocation and one copy, where a loop of `String.fromCharCode` and a
 * `join` would allocate once per byte. The bytes are a `u8[]`, `readonly` or
 * not, since the call only reads them; the two ends are numbers, converted as
 * `fromCharCode`'s is, and the range is checked when it runs.
 */
const checkFromBytes = (ctx: CheckContext, call: Node, args: Node, scope: Scope): i32 => {
  if (!checkBuiltinArity(ctx, call, "String.fromBytes", args, 3)) {
    return T_STRING
  }
  const bytes = args.children[0]
  const got = checkExpression(ctx, bytes, scope, ctx.table.arrayOf(T_U8))
  const want = ctx.table.readonlyArrayOf(T_U8)
  if (got !== T_ERROR && !ctx.table.assignable(got, want)) {
    ctx.error(bytes, `\`String.fromBytes\` expects an argument of type u8[], got ${ctx.table.typeName(got)}`)
  }
  checkIndexArgument(ctx, args.children[1], scope, "String.fromBytes")
  checkIndexArgument(ctx, args.children[2], scope, "String.fromBytes")
  return T_STRING
}

const checkConsole = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  name: string,
  member: string,
  scope: Scope
): i32 => {
  if (member !== "log" && member !== "error") {
    return unknownBuiltin(ctx, call.children[0], name)
  }
  if (args.children.length !== 1) {
    return ctx.errorType(call, `\`${name}\` expects exactly 1 argument, got ${args.children.length}`)
  }
  const got = checkExpression(ctx, args.children[0], scope, -1)
  if (got !== T_ERROR && ctx.table.isFnRef(ctx.table.stripNull(got))) {
    ctx.error(args.children[0], opaqueReferenceMessage(ctx.textOf(args.children[0])))
  } else if (got !== T_ERROR && !isStringifiable(got)) {
    ctx.error(
      args.children[0],
      `\`${name}\` accepts string, number, or boolean, got ${ctx.table.typeName(got)}`
    )
  }
  requireStatementPosition(ctx, call, name)
  return T_VOID
}

/**
 * One operand of `Math.imul`: an `i32` or a `u32`, for `Math.clz32`'s reason.
 * A function of its own, not a loop over the operands, so the type name it
 * builds for a diagnostic is not an allocation the loop keeps.
 */
const checkImulOperand = (ctx: CheckContext, arg: Node, scope: Scope): void => {
  const got = checkExpression(ctx, arg, scope, T_I32)
  const base = got === T_ERROR ? T_ERROR : ctx.table.baseOf(got)
  if (base !== T_ERROR && base !== T_I32 && base !== T_U32) {
    ctx.error(
      arg,
      `\`Math.imul\` expects an i32 or a u32, got ${ctx.table.typeName(got)} (convert with toI32 or toU32)`
    )
  }
}

/**
 * Under `--deterministic`, record the `std/math.ts` function the checker's
 * `importMath` imported under `routedBuiltinLocal` as the callee of a call to
 * the builtin `name`: `quietBitsF64` or `quietBitsF32` for `f64ToBits` or
 * `f32ToBits`, so a NaN answers one set of bits on every target, and
 * `numberExact` or `parseFloatExact` for `Number` or `parseFloat` of a string,
 * so a `0x` spelling reads one way on every target. The emitter then calls it
 * as any other function.
 */
const bindRouted = (ctx: CheckContext, call: Node, name: string): void => {
  const at = ctx.sigs.get(routedBuiltinLocal(name), -1)
  if (at >= 0) {
    ctx.program.nodeCallees[call.id] = ctx.program.functions[at]
  }
}

const checkMath = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  name: string,
  member: string,
  scope: Scope
): i32 => {
  if (isF64Unary(member) || isF64Binary(member)) {
    const arity = isF64Binary(member) ? 2 : 1
    if (checkBuiltinArity(ctx, call, name, args, arity)) {
      for (const arg of args.children) {
        requireF64(ctx, name, arg, scope)
      }
    }
    // `std/math.ts`'s, bound by the checker's `importMath` under this spelling:
    // `atan2`, `tan` and `hypot` always, and on a page module or under
    // `--deterministic` `sin`, `cos`, `exp`, `log` and `pow` too. Everywhere
    // else those five stay intrinsics.
    const at = ctx.sigs.get(name, -1)
    if (at >= 0) {
      ctx.program.nodeCallees[call.id] = ctx.program.functions[at]
    } else if (member === "atan2" || member === "tan" || member === "hypot") {
      // `importMath` binds every such call its scan finds, so one it missed
      // would otherwise reach the emitter as a builtin it has no lowering for.
      process.exit(
        internalErrorFor(`checker: \`${name}\` has no \`nish/math\` import (importMath)`, ctx.table.json)
      )
    }
    return T_F64
  }
  if (member === "abs") {
    if (!checkBuiltinArity(ctx, call, name, args, 1)) {
      return T_F64
    }
    const got = checkExpression(ctx, args.children[0], scope, ctx.numberType())
    if (got !== T_ERROR && !isNumeric(got)) {
      return ctx.errorType(args.children[0], `\`Math.abs\` expects a number, got ${ctx.table.typeName(got)}`)
    }
    return got
  }
  // `-1`, `0` or `1` in the operand's own type, and for a float `-0` or NaN
  // as JavaScript answers them.
  if (member === "sign") {
    if (!checkBuiltinArity(ctx, call, name, args, 1)) {
      return T_ERROR
    }
    const got = checkExpression(ctx, args.children[0], scope, ctx.numberType())
    if (got !== T_ERROR && !isNumeric(got)) {
      return ctx.errorType(args.children[0], `\`Math.sign\` expects a number, got ${ctx.table.typeName(got)}`)
    }
    // A ranged operand's base: `Math.sign` of an `integer<5, 9>` is 1, outside it.
    return got === T_ERROR ? T_ERROR : ctx.table.baseOf(got)
  }
  if (member === "min" || member === "max") {
    if (!checkBuiltinArity(ctx, call, name, args, 2)) {
      return T_ERROR
    }
    // A literal takes the other operand's type whichever side it is on (#4504),
    // so a literal on the left waits for the right. Two literals agree in the
    // mode's type and are read in order.
    const [first, second] = args.children
    const swap = literalArithmetic(first) && !literalArithmetic(second)
    const known = checkExpression(ctx, swap ? second : first, scope, -1)
    const other = checkExpression(ctx, swap ? first : second, scope, known)
    const a = swap ? other : known
    const b = swap ? known : other
    if (a === T_ERROR || b === T_ERROR) {
      return T_ERROR
    }
    if (!isNumeric(a) || a !== b) {
      const x = ctx.table.typeName(a)
      return ctx.errorType(
        call,
        `\`${name}\` requires two operands of the same numeric type, got ${x} and ${ctx.table.typeName(b)}`
      )
    }
    return a
  }
  // The bit counts. `clz32` is the leading zero bits of a 32-bit integer.
  // JavaScript reads any number through ToUint32 first; here the operand must
  // already be one of the two 32-bit integer types, whose bits are the ones
  // ToUint32 would give, so the answer is JavaScript's and there is no
  // conversion to hide. `ctz32` and `popcount32` (trailing zeros, set bits) take
  // the same operands; `clz64`, `ctz64` and `popcount64` take an `i64` or a
  // `u64`, whose two's-complement bits they count. The answer is an
  // `integer<0, 32>` or `integer<0, 64>` (WP31) because that is what it is:
  // `31 - Math.clz32(b)`, the index of a bit, then needs no overflow check, and
  // a ranged value reads as an `i32` everywhere else.
  const top = bitCountTop(member)
  if (top >= 0) {
    const answer = ctx.table.rangedOf(0, top)
    if (!checkBuiltinArity(ctx, call, name, args, 1)) {
      return answer
    }
    const wide = top === 64
    const got = checkExpression(ctx, args.children[0], scope, wide ? T_I64 : T_I32)
    const base = got === T_ERROR ? T_ERROR : ctx.table.baseOf(got)
    const fits = wide ? base === T_I64 || base === T_U64 : base === T_I32 || base === T_U32
    if (base !== T_ERROR && !fits) {
      const want = wide ? "an i64 or a u64" : "an i32 or a u32"
      const convert = wide ? "toI64 or toU64" : "toI32 or toU32"
      ctx.error(
        args.children[0],
        `\`${name}\` expects ${want}, got ${ctx.table.typeName(got)} (convert with ${convert})`
      )
    }
    return answer
  }
  // The low 32 bits of the product, as a signed `i32`. Either operand may be
  // an `i32` or a `u32` for `clz32`'s reason: its bits are what ToInt32 would
  // give, so the wrapping `mul` is JavaScript's answer.
  if (member === "imul") {
    if (checkBuiltinArity(ctx, call, name, args, 2)) {
      checkImulOperand(ctx, args.children[0], scope)
      checkImulOperand(ctx, args.children[1], scope)
    }
    return T_I32
  }
  if (member === "random") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_F64
  }
  return unknownBuiltin(ctx, call.children[0], name)
}

const requireF64 = (ctx: CheckContext, name: string, arg: Node, scope: Scope): void => {
  const got = checkExpression(ctx, arg, scope, T_F64)
  if (got === T_F64 || got === T_ERROR) {
    return
  }
  if (isNumeric(got)) {
    ctx.error(
      arg,
      `\`${name}\` requires an f64 argument, got ${ctx.table.typeName(got)} (use --number-mode f64 or toF64(x))`
    )
    return
  }
  ctx.error(arg, `\`${name}\` expects f64, got ${ctx.table.typeName(got)}`)
}

const checkProcess = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  name: string,
  member: string,
  scope: Scope
): i32 => {
  if (member !== "exit") {
    return unknownBuiltin(ctx, call.children[0], name)
  }
  if (checkBuiltinArity(ctx, call, name, args, 1)) {
    checkArgumentType(ctx, args.children[0], scope, name, T_I32)
  }
  requireStatementPosition(ctx, call, name)
  return T_VOID
}

const checkArena = (ctx: CheckContext, call: Node, args: Node, name: string, member: string): i32 => {
  if (member === "mark" || member === "used") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_I64
  }
  return unknownBuiltin(ctx, call.children[0], name)
}

/**
 * WP34 N3: `Date.now()`, the wall clock in whole milliseconds since the epoch,
 * as JavaScript answers it. An `f64` in either number mode: an `i32` of
 * milliseconds overflowed in January 1970, and a double holds every
 * millisecond exactly for the next 285,000 years.
 */
const checkDate = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  name: string,
  member: string,
  scope: Scope
): i32 => {
  if (member === "UTC") {
    // WP28 C-lib: `std/date.ts`'s `dateUTC`, bound by `importDate` under
    // the `date` feature; without it, the refusal names the feature.
    const at = ctx.sigs.get(DATE_UTC_LOCAL, -1)
    if (at < 0) {
      ctx.errorFeature(call.children[0], dateRefusal(name), "date")
      return T_ERROR
    }
    return checkBoundStatic(ctx, call, args, ctx.program.functions[at], name, scope)
  }
  if (member !== "now") {
    return ctx.errorType(call.children[0], dateRefusal(name))
  }
  if (checkBuiltinArity(ctx, call, name, args, 0)) {
    refuseOnWasm(ctx, call, name)
  }
  return T_F64
}

/**
 * A static the checker bound to a `std/` function whose parameters may take
 * defaults, `Date.UTC(y)`: its arguments held to the signature as a direct
 * call's are, and the call recorded as one to it for the emitter.
 */
const checkBoundStatic = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  sig: FunctionSig,
  name: string,
  scope: Scope
): i32 => {
  if (!fitArguments(ctx, call, args, sig, 0, name)) {
    return T_ERROR
  }
  let bad = -1
  let badType = T_ERROR
  let i = 0
  while (i < args.children.length) {
    const got = checkExpression(ctx, args.children[i], scope, sig.paramTypes[i])
    if (bad < 0 && got !== T_ERROR && !ctx.table.assignable(got, sig.paramTypes[i])) {
      bad = i
      badType = got
    }
    i = i + 1
  }
  if (bad >= 0 && bad < args.children.length && bad < sig.paramTypes.length) {
    const want = ctx.table.typeName(sig.paramTypes[bad])
    ctx.error(
      args.children[bad],
      `Argument ${bad + 1} of \`${name}\`: expected ${want}, got ${ctx.table.typeName(badType)}`
    )
  }
  ctx.program.nodeCallees[call.id] = sig
  return sig.returnType
}

/**
 * WP34 N3: `crypto.getRandomValues(bytes)` fills every byte of a `u8[]` from
 * the kernel's CSPRNG. Only a `u8[]`, where the Web API takes any integer
 * typed array: the bytes are the unit a key or a nonce is written in, and a
 * wider element would make the byte order of the answer a fact about the
 * machine. It answers a `Result<u8[], i32>`: `Ok(bytes)`, the argument itself
 * filled in place, as the Web API answers its argument, or `Err(errno)`, a
 * positive errno, where the source fails or more than 65,536 bytes are asked
 * for (`EINVAL`, 22). It never exits, so it is no panic site
 * (`src/analysis/panics.ts`), and the must-use rule refuses a call that drops it.
 */
const checkCrypto = (
  ctx: CheckContext,
  call: Node,
  args: Node,
  name: string,
  member: string,
  scope: Scope
): i32 => {
  if (member !== "getRandomValues") {
    return ctx.errorType(call.children[0], cryptoRefusal(name))
  }
  if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnWasm(ctx, call, name)) {
    checkBuffer(ctx, args.children[0], scope, name, T_U8, true)
  }
  return ctx.table.resultOf(ctx.table.arrayOf(T_U8), T_I32, R_UNKNOWN)
}

/**
 * `readCString(p)`, from `nish:unsafe` (WP27 S3.3, `docs/wp27-ffi.md` §8e):
 * the `NUL`-terminated bytes at `p`, copied into the arena as a `string`.
 *
 * The argument is a `CPtr`, but a C function declared to answer a plain
 * `CPtr` may still answer `NULL`, so the emitter tests the pointer first and
 * panics with `ffi-null`, as `readStruct` does (`emitFfiNullTest`). What
 * nothing can test — that the address is a C string, and still live — is why
 * the call is in `nish:unsafe`.
 */
const checkReadCString = (ctx: CheckContext, call: Node, scope: Scope, args: Node): i32 => {
  if (checkBuiltinArity(ctx, call, "readCString", args, 1)) {
    checkArgumentType(ctx, args.children[0], scope, "readCString", T_CPTR)
  }
  return T_STRING
}

/**
 * `readCBytes(p, n)`, from `nish:unsafe` (WP99 S3): the `n` bytes at `p`,
 * copied into a new `u8[]`. The count is an `i32` because it is the array's
 * length, checked as `new Array`'s is, so a negative one panics with
 * `array-length`; a `u64` count from C is narrowed with `toI32` where the
 * program can see it. `p` is not tested for `NULL`: C pairs a `NULL` with a
 * count of 0, which copies nothing and answers an empty array.
 */
const checkReadCBytes = (ctx: CheckContext, call: Node, scope: Scope, args: Node): i32 => {
  if (checkBuiltinArity(ctx, call, "readCBytes", args, 2)) {
    checkArgumentType(ctx, args.children[0], scope, "readCBytes", T_CPTR)
    checkArgumentType(ctx, args.children[1], scope, "readCBytes", T_I32)
  }
  return ctx.table.arrayOf(T_U8)
}

/**
 * `writeCBytes(p, src)`, from `nish:unsafe` (WP99 S3): every byte of `src`,
 * copied to `p`. The array brings its own length, so there is no count to get
 * wrong, and nothing here can panic. It only reads `src`, so a `readonly
 * u8[]` is taken as it is.
 */
const checkWriteCBytes = (ctx: CheckContext, call: Node, scope: Scope, args: Node): i32 => {
  if (checkBuiltinArity(ctx, call, "writeCBytes", args, 2)) {
    checkArgumentType(ctx, args.children[0], scope, "writeCBytes", T_CPTR)
    checkBuffer(ctx, args.children[1], scope, "writeCBytes", T_U8, false)
  }
  requireStatementPosition(ctx, call, "writeCBytes")
  return T_VOID
}

/**
 * `readStruct(p)`, from `nish:unsafe` (WP27 S4.2, `docs/wp27-ffi.md` §9h): the
 * struct at `p`, copied into a fresh instance of the `declare class` layout
 * the call's context names. A type argument is never written at a call site
 * (`reject_generic_call_type_args`), so the layout comes from where the copy
 * goes, as `Ok(v)`'s `Result` does: an annotation, a parameter or a return
 * type. That type is the decision, so a `type` alias and a `| null` arrive
 * here as the layout itself.
 */
const checkReadStruct = (ctx: CheckContext, call: Node, scope: Scope, args: Node, want: i32): i32 => {
  if (checkBuiltinArity(ctx, call, "readStruct", args, 1)) {
    checkArgumentType(ctx, args.children[0], scope, "readStruct", T_CPTR)
  }
  if (want === T_ERROR) {
    return T_ERROR // typed by its context alone, and the context was refused
  }
  if (want < 0) {
    return ctx.errorType(
      call,
      "`readStruct(p)` needs a contextual `declare class` type to copy into (annotate it, e.g. `const s: Stat = readStruct(p)`)"
    )
  }
  const layout = ctx.table.stripNull(want)
  if (layoutClass(ctx.program, ctx.table, layout) === null) {
    return ctx.errorType(
      call,
      `\`readStruct(p)\` copies into a \`declare class\` layout, and ${ctx.table.typeName(want)} is not one`
    )
  }
  return layout
}

/**
 * `cErrno()`, from `nish:unsafe` (WP27 S5, `docs/wp27-ffi.md` §10): the errno
 * the most recent `declare function` call on this thread left. Naming it is
 * what makes every foreign call in the program zero errno before and save it
 * after (`capturesErrno`); a freestanding wasm32 build has no libc and so no
 * errno, and refuses it.
 */
const checkCErrno = (ctx: CheckContext, call: Node, args: Node): i32 => {
  if (!refuseOnFreestandingWasm(ctx, call, "cErrno") && checkBuiltinArity(ctx, call, "cErrno", args, 0)) {
    ctx.program.capturesErrno = true
  }
  return T_I32
}

// ---- Plain calls ----------------------------------------------------------------------

/** `toI32(x)`, `parseInt(s)`, `readFileSync(p)`, `panic(m)`, ... */
export const checkBuiltinFunction = (ctx: CheckContext, call: Node, scope: Scope): i32 => {
  const name = call.children[0].text
  if (isUnsafeExport(name)) {
    return ctx.errorType(call.children[0], unsafeImportMessage(name))
  }
  if (name === "misuse") {
    return ctx.errorType(call.children[0], misuseImportMessage())
  }
  return checkBuiltinFunctionNamed(ctx, call, scope, name, -1)
}

/**
 * The same, under a name the call site does not spell. A `nish:` import binds
 * a local name to a builtin, so the rule to apply is chosen by what was
 * imported rather than by what the identifier says — which is also what makes
 * `as` work.
 */
export const checkBuiltinFunctionNamed = (
  ctx: CheckContext,
  call: Node,
  scope: Scope,
  name: string,
  want: i32
): i32 => {
  const args = call.children[1]
  if (isSimdExport(name)) {
    return checkSimdCall(ctx, call, scope, name)
  }

  const target = conversionTarget(name)
  if (target >= 0) {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      // `toF32(2.75)` and `toF64(3)` give the literal the target type, so they
      // read naturally in i32 mode; `toI32`/`toI64` leave an integer alone.
      const literal = target === T_F32 || target === T_F64 ? target : -1
      const got = checkExpression(ctx, args.children[0], scope, literal)
      if (got !== T_ERROR && !isNumeric(got)) {
        ctx.error(
          args.children[0],
          `\`${name}\` expects a number (i32, i64, i8, i16, u8, u16, u32, u64, f32, or f64), got ${ctx.table.typeName(got)}`
        )
      }
    }
    return target
  }
  if (name === "f64ToBits" || name === "bitsToF64") {
    const from = name === "f64ToBits" ? T_F64 : T_I64
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, from)
    }
    if (name === "f64ToBits") {
      bindRouted(ctx, call, name)
    }
    return name === "f64ToBits" ? T_I64 : T_F64
  }
  if (name === "f32ToBits") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_F32)
    }
    bindRouted(ctx, call, name)
    return T_I32
  }
  // Not routed: the pattern reaches the bitcast as given, NaN payloads included.
  if (name === "bitsToF32") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_I32)
    }
    return T_F32
  }
  if (name === "ctSelect" || name === "ctEq") {
    return checkConstantTime(ctx, call, scope, name, args)
  }
  if (name === "mulHigh") {
    return checkMulHigh(ctx, call, scope, name, args)
  }
  if (name === "mulHighIsNative") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_BOOL
  }
  if (name === "enumOrdinal" || name === "enumCount") {
    return checkEnumBuiltin(ctx, call, scope, name, args)
  }
  // Reached only through a `nish:unsafe` import (`checkBuiltinFunction`), so
  // every call here is a site the module chose; each is recorded for the
  // `--emit-checked` dump, whatever its arguments turn out to be.
  if (isUnsafeExport(name)) {
    ctx.program.noteUnsafeCall(call, name)
    if (name === "readCString") {
      return checkReadCString(ctx, call, scope, args)
    }
    if (name === "readStruct") {
      return checkReadStruct(ctx, call, scope, args, want)
    }
    if (name === "cErrno") {
      return checkCErrno(ctx, call, args)
    }
    if (name === "readCBytes") {
      return checkReadCBytes(ctx, call, scope, args)
    }
    if (name === "writeCBytes") {
      return checkWriteCBytes(ctx, call, scope, args)
    }
    return name === "uncheckedGet" || name === "uncheckedSet"
      ? checkUncheckedAccess(ctx, call, scope, name, args)
      : checkWrapping(ctx, call, scope, name, args)
  }
  if (name === "parseInt" || name === "parseFloat") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      const got = checkExpression(ctx, args.children[0], scope, T_STRING)
      if (got !== T_ERROR && got !== T_STRING) {
        ctx.error(args.children[0], `\`${name}\` expects a string, got ${ctx.table.typeName(got)}`)
      } else if (got === T_STRING && name === "parseFloat") {
        bindRouted(ctx, call, name)
      }
    }
    return name === "parseInt" ? T_I32 : T_F64
  }
  if (name === "Number") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      const got = checkExpression(ctx, args.children[0], scope, T_F64)
      if (got !== T_ERROR && !isStringifiable(got)) {
        ctx.error(
          args.children[0],
          `\`Number\` expects a string, number, or boolean, got ${ctx.table.typeName(got)}`
        )
      } else if (got === T_STRING) {
        bindRouted(ctx, call, name)
      }
    }
    return T_F64
  }
  // `readFileSync`, `writeFileSync` and `appendFileSync` answer a `Result`
  // whose `Err` is a positive errno, where Node throws: they never exit, so
  // they are no panic site (`src/analysis/panics.ts`), and the must-use rule refuses a
  // call that drops the answer.
  if (name === "readFileSync") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return ctx.table.resultOf(T_STRING, T_I32, R_UNKNOWN)
  }
  // The file's bytes as they are on disk, for a DER key or a packet capture:
  // no UTF-8 is assumed, so a zero byte and a byte of 0x80 or above survive.
  // The `Err` is the errno the open or read failed with.
  if (name === "readBytesSync") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return ctx.table.resultOf(ctx.table.arrayOf(T_U8), T_I32, R_UNKNOWN)
  }
  if (name === "writeFileSync") {
    return checkWriteFileSync(ctx, call, scope, args)
  }
  // A new file, `O_EXCL`: `Err(17)` when the path exists, and the mode set
  // before the first byte as `writeFileSync`'s.
  if (name === "createFileSync") {
    if (checkBuiltinArity(ctx, call, name, args, 3) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
      checkArgumentType(ctx, args.children[1], scope, name, T_STRING)
      checkArgumentType(ctx, args.children[2], scope, name, T_I32)
    }
    return ctx.table.resultOf(T_VOID, T_I32, R_UNKNOWN)
  }
  if (name === "appendFileSync") {
    if (checkBuiltinArity(ctx, call, name, args, 2)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
      const text = args.children[1]
      const got = checkExpression(ctx, text, scope, T_STRING)
      if (got !== T_ERROR && !isFileText(ctx.program, ctx.table, got)) {
        ctx.error(
          text,
          `\`${name}\` expects an argument of type string or Builder, got ${ctx.table.typeName(got)}`
        )
      }
    }
    return ctx.table.resultOf(T_VOID, T_I32, R_UNKNOWN)
  }
  if (name === "write" || name === "writeError") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    requireStatementPosition(ctx, call, name)
    return T_VOID
  }
  // `misuse` is `panic` under another name: one check, one lowering, one
  // exit. Only the no-panic scope tells them apart (`src/analysis/panics.ts`).
  if (name === "panic" || name === "misuse") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    requireStatementPosition(ctx, call, name)
    return T_VOID
  }
  // `spawnSync` is checked down to the element type — a `number[]` is not a
  // command line — which an interned type id gives for nothing here and cost
  // stage0's `src/checker/builtins.ts` a change from comparing kinds to `sameType`.
  if (name === "spawnSync") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, ctx.table.arrayOf(T_STRING))
    }
    return ctx.numberType()
  }
  // `spawnSyncTo` is that same run with a stream sent to a file, and it is a
  // second builtin rather than two more parameters on the first because the
  // language has no optional parameters. The vector is checked down to its
  // element type exactly as above; the two paths are plain strings, and that an
  // empty one leaves the stream inherited is a fact about the value rather than
  // about the type, so it is stated in `docs/LANGUAGE.md` and not here.
  if (name === "spawnSyncTo") {
    if (checkBuiltinArity(ctx, call, name, args, 3)) {
      checkArgumentType(ctx, args.children[0], scope, name, ctx.table.arrayOf(T_STRING))
      checkArgumentType(ctx, args.children[1], scope, name, T_STRING)
      checkArgumentType(ctx, args.children[2], scope, name, T_STRING)
    }
    return ctx.numberType()
  }
  // The monotonic clock, an `i64` in either number mode rather than
  // `ctx.numberType()`: the default `number` is an `i32` and would overflow
  // inside a tenth of a second, and an f64 stops counting whole nanoseconds
  // after about 104 days of uptime. The name carries what the type cannot, that
  // only the difference between two reads means anything. Zero arguments, which
  // `checkBuiltinArity` words the way `Math.random` already does.
  if (name === "monotonicNanos") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_I64
  }
  // The wall clock, nanoseconds since the Unix epoch, an `i64` for the reason
  // `monotonicNanos` is one. Unlike that clock it can step backwards when the
  // system time is set, which is why the two are separate names: this one is
  // for a timestamp, the other for a duration.
  if (name === "wallClockNanos") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_I64
  }
  // `using a = arena()`: the arena's mark, taken where the block's arena opens
  // and released to on every edge that leaves the block. The language spells
  // its type `Disposable`, and nothing may read it (`arenaBindingMessage` in
  // `src/features/parallel/parallel.ts`); here it is the `i64` the emitter keeps the mark in,
  // and the binding's slot is where the block's exits load it from.
  if (name === "arena") {
    checkBuiltinArity(ctx, call, name, args, 0)
    return T_I64
  }
  // WP14 §7a. One `stat`, answering the one question a driver asks of a path
  // it was handed: is `-o out` a directory that is already there? A value like
  // `mkdirSync`'s, never an exit.
  if (name === "isDirectorySync") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return T_BOOL
  }
  // WP19 R1. One environment variable, or null when it is unset — nullable
  // rather than an empty string because "unset" and "set to nothing" are
  // different answers and a driver acts on the difference. A call and not
  // `process.env.NAME`: member access on a key chosen at runtime is what
  // Phase 0 refuses.
  if (name === "getenv") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return ctx.table.nullableOf(T_STRING)
  }
  // WP34 N3. A descriptor, rather than a handler a function value would need,
  // that becomes readable when SIGTERM or SIGINT arrives, and the blocking
  // read that says which. Both `i32` in either number mode, because a
  // descriptor is one: an `f64` fd is refused, not converted.
  if (name === "signalFd") {
    if (checkBuiltinArity(ctx, call, name, args, 0)) {
      refuseOnWasm(ctx, call, name)
    }
    return T_I32
  }
  if (name === "readSignal") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_I32)
    }
    return T_I32
  }
  // #385. Every byte of a `u8[]` set to zero by `nish_wipe`, whose stores no
  // optimisation may drop: the one way to clear a key once it is used, since
  // `fill(0)` on an array nothing reads again is a dead store at `-O2`. A
  // `u8[]` only, as `crypto.getRandomValues`'s is, because the byte is the unit
  // a secret is written in; written, so a `readonly u8[]` is refused; and a
  // statement, because there is nothing to answer. Not refused on wasm:
  // `nish_wipe` is in runtime.c, which the wasi profile links.
  if (name === "secureZero") {
    if (checkBuiltinArity(ctx, call, name, args, 1)) {
      checkBuffer(ctx, args.children[0], scope, name, T_U8, true)
    }
    requireStatementPosition(ctx, call, name)
    return T_VOID
  }
  // #386, runtime-host.c (RT-9). Whether a path runs, which a driver asks
  // before it trusts a program it found on its own (docs/security/cli.md,
  // CLI-9): `access(X_OK)`. Refused on wasm, as `statMtimeSync` is, because
  // runtime-host.c is empty on a wasm build. `lstatOwnerModeSync`, the owner
  // and mode to compare with `geteuid`, is a descriptor and stat builtin below.
  if (name === "isExecutableSync") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return T_BOOL
  }
  if (name === "geteuid") {
    if (checkBuiltinArity(ctx, call, name, args, 0)) {
      refuseOnWasm(ctx, call, name)
    }
    return T_I64
  }
  // WP34 N12. `spawnSync` without its wait, and the two calls that let a
  // supervisor manage the children it starts. Each is `i32` in either number
  // mode, as `signalFd` is, because a pid, a signal and a flag word are; an
  // `f64` is refused rather than converted. `waitPid` answers `[pid, status]`
  // as an `i32[]`: the language has no tuple, and a class would need a
  // declaration no program wrote. runtime-os.c answers -ENOSYS for all three
  // on wasi, so they are refused there rather than lowered to a call that
  // cannot succeed.
  if (name === "spawn") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, ctx.table.arrayOf(T_STRING))
    }
    return T_I32
  }
  // `spawnSync` with the child's three streams on pipes: `stdin` is read and
  // never written, so a `readonly u8[]` is accepted there, and the two output
  // arrays are appended to, so they are written arrays as `push`'s receiver
  // is. The status is `i32` in either number mode, as `spawn`'s pid is. On
  // wasm there is no child to start.
  // `spawnPipedWithin` is the same run with a deadline, its fifth argument an
  // `i32` of milliseconds where a negative one means none, as `pollWait`'s is.
  if (name === "spawnPiped" || name === "spawnPipedWithin") {
    const within = name === "spawnPipedWithin"
    if (checkBuiltinArity(ctx, call, name, args, within ? 5 : 4) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, ctx.table.arrayOf(T_STRING))
      checkBuffer(ctx, args.children[1], scope, name, T_U8, false)
      checkBuffer(ctx, args.children[2], scope, name, T_U8, true)
      checkBuffer(ctx, args.children[3], scope, name, T_U8, true)
      if (within) {
        checkArgumentType(ctx, args.children[4], scope, name, T_I32)
      }
    }
    return T_I32
  }
  // `spawn` with descriptors handed on: the child gets `fds[i]` as `3 + i`.
  // The array is only read, so a `readonly i32[]` is accepted, and the pid is
  // `i32` as `spawn`'s is.
  if (name === "spawnWithFds") {
    if (checkBuiltinArity(ctx, call, name, args, 2) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, ctx.table.arrayOf(T_STRING))
      checkBuffer(ctx, args.children[1], scope, name, T_I32, false)
    }
    return T_I32
  }
  if (name === "kill" || name === "waitPid") {
    if (checkBuiltinArity(ctx, call, name, args, 2) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_I32)
      checkArgumentType(ctx, args.children[1], scope, name, T_I32)
    }
    return name === "kill" ? T_I32 : ctx.table.arrayOf(T_I32)
  }
  // WP34 N12. The CPUs this process may use, at least 1, and the bytes of
  // physical memory, or -1. Neither reaches anything a wasm32 build could
  // answer for the host it runs on, so both are refused there too.
  if (name === "availableParallelism" || name === "totalMemory") {
    if (checkBuiltinArity(ctx, call, name, args, 0)) {
      refuseOnWasm(ctx, call, name)
    }
    return name === "totalMemory" ? T_I64 : T_I32
  }
  // This process's nice value, its move to `SCHED_IDLE` and its CPU pin, each
  // 0 or a negative errno. A wasm32 build schedules nothing of the host's, and
  // runtime-os.c answers -ENOSYS there, so all three are refused as `kill` is.
  if (name === "setNice" || name === "setCpuAffinity") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_I32)
    }
    return T_I32
  }
  if (name === "setIdlePriority") {
    if (checkBuiltinArity(ctx, call, name, args, 0)) {
      refuseOnWasm(ctx, call, name)
    }
    return T_I32
  }
  // `nish:term`, runtime-term.c. `readStdin` is `netRead` without the
  // descriptor: the `u8[]` it writes and the range of it, checked as
  // `netRead`'s are. Refused on freestanding wasm32 only: wasi-libc has `read`
  // and `poll` for stdin, and the three TTY questions answer "not a terminal"
  // there.
  if (name === "readStdin") {
    if (checkBuiltinArity(ctx, call, name, args, 3) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkBuffer(ctx, args.children[0], scope, name, T_U8, true)
      checkArgumentType(ctx, args.children[1], scope, name, T_I32)
      checkArgumentType(ctx, args.children[2], scope, name, T_I32)
    }
    return T_I32
  }
  // The frame clock: a timeout in milliseconds, negative for none, and
  // whether stdin is readable when it ends. An `i32`, as `pollWait`'s is.
  if (name === "waitStdin" || name === "isTerminal") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_I32)
    }
    return T_BOOL
  }
  // A fresh `[columns, rows]`, or `[-errno, 0]`, as `waitPid` answers a pair.
  if (name === "terminalSize") {
    if (checkBuiltinArity(ctx, call, name, args, 0)) {
      refuseOnFreestandingWasm(ctx, call, name)
    }
    return ctx.table.arrayOf(T_I32)
  }
  if (name === "setRawMode") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_BOOL)
    }
    return T_I32
  }
  if (name === "setTerminalRestore") {
    if (checkBuiltinArity(ctx, call, name, args, 1) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
    }
    return T_I32
  }
  // Bytes out: an `i32`, `>= 0` on success and a negative errno otherwise,
  // never an exit. A freestanding wasm32 build has no stdout to reach.
  // `writeBytes` takes `netWrite`'s range-checked `(bytes, off, len)` without
  // the descriptor, as `readStdin` takes `netRead`'s.
  // The path builtins (#2888, #2981): the answer a `Result` whose `Err` is the
  // positive errno.
  if (isPathBuiltin(name)) {
    const arity = name === "renameSync" || name === "mkdirSyncMode" ? 2 : 1
    const refused = name === "renameSync" || name === "unlinkSync" || name === "mkdirSyncMode"
    if (
      checkBuiltinArity(ctx, call, name, args, arity) &&
      !(refused && refuseOnFreestandingWasm(ctx, call, name))
    ) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
      if (arity === 2) {
        checkArgumentType(ctx, args.children[1], scope, name, name === "renameSync" ? T_STRING : T_I32)
      }
    }
    let ok = T_VOID
    if (name === "readdirSync") {
      ok = ctx.table.arrayOf(T_STRING)
    } else if (name === "realpathSync") {
      ok = T_STRING
    }
    return ctx.table.resultOf(ok, T_I32, R_UNKNOWN)
  }
  // The descriptor and stat builtins (#2889, #2981): the answer a `Result`
  // whose `Err` is the positive errno.
  if (isFdBuiltin(name)) {
    const stat = name === "lstatOwnerModeSync" || name === "statMtimeSync"
    // WASI preview 1 has neither `openat2` nor a modification time the runtime
    // reads, so these two are refused on both wasm targets, as the stat calls are.
    const host = stat || name === "fileOpenNoLinks" || name === "fileMtime"
    if (
      checkBuiltinArity(ctx, call, name, args, name === "fileReadAt" ? 5 : 1) &&
      !(host ? refuseOnWasm(ctx, call, name) : refuseFileOnFreestandingWasm(ctx, call, name))
    ) {
      const path = stat || name === "fileOpen" || name === "fileOpenNoLinks"
      checkArgumentType(ctx, args.children[0], scope, name, path ? T_STRING : T_I32)
      if (name === "fileReadAt") {
        checkBuffer(ctx, args.children[1], scope, name, T_U8, true)
        checkArgumentType(ctx, args.children[2], scope, name, T_I32)
        checkArgumentType(ctx, args.children[3], scope, name, T_I32)
        checkArgumentType(ctx, args.children[4], scope, name, T_I64)
      }
    }
    let ok = T_I32
    if (name === "fileClose") {
      ok = T_VOID
    } else if (name === "fileSize" || name === "lstatOwnerModeSync") {
      ok = T_I64
    } else if (name === "statMtimeSync" || name === "fileMtime") {
      ok = T_F64
    }
    return ctx.table.resultOf(ok, T_I32, R_UNKNOWN)
  }
  if (name === "writeBytes") {
    if (checkBuiltinArity(ctx, call, name, args, 3) && !refuseOnFreestandingWasm(ctx, call, name)) {
      checkBuffer(ctx, args.children[0], scope, name, T_U8, false)
      checkArgumentType(ctx, args.children[1], scope, name, T_I32)
      checkArgumentType(ctx, args.children[2], scope, name, T_I32)
    }
    return T_I32
  }
  if (isNetExport(name)) {
    return checkNet(ctx, call, scope, name)
  }
  return ctx.errorType(call.children[0], `Unknown function \`${name}\``)
}

/**
 * WP34 N5, `nish:net`: each argument against its letter in `netSignature`, and
 * an `i32` answer in either number mode, as `signalFd`'s is. A descriptor, an
 * offset and a length are `i32` because they are one: an `f64` is refused
 * rather than converted, and the two batch calls answer a `Result<i32, i32>`
 * instead (`netAnswersResult`). `runtime-net.c` is empty on wasm, so every call is
 * refused there as the host builtins are, but `netMss`: it answers a fact
 * whose absence is `-1` anywhere, so a wasm build compiles it to that.
 */
const checkNet = (ctx: CheckContext, call: Node, scope: Scope, name: string): i32 => {
  const params = netSignature(name)
  const args = call.children[1]
  if (
    checkBuiltinArity(ctx, call, name, args, params.length) &&
    (name === "netMss" || !refuseOnWasm(ctx, call, name))
  ) {
    for (let i = 0; i < params.length && i < args.children.length; i++) {
      const param = params.charCodeAt(i)
      const arg = args.children[i]
      if (isNetBufferLetter(param)) {
        checkBuffer(ctx, arg, scope, name, isNetWordsLetter(param) ? T_I32 : T_U8, isNetWrittenLetter(param))
      } else {
        checkArgumentType(ctx, arg, scope, name, param === NET_STRING ? T_STRING : T_I32)
      }
    }
  }
  return netAnswersResult(name) ? ctx.table.resultOf(T_I32, T_I32, R_UNKNOWN) : T_I32
}

/**
 * `writeFileSync`'s four forms, each answering `Result<void, i32>`:
 * `(path, text)` with a string or a `nish:string` builder, `(path, bytes)` with
 * a `u8[]` written as it is, and `(path, text, mode)` with the mode set before
 * the first byte. A freestanding wasm32 build refuses the bytes and mode forms,
 * which need the host's file system; an array literal is checked as the buffer
 * it can only be.
 */
const checkWriteFileSync = (ctx: CheckContext, call: Node, scope: Scope, args: Node): i32 => {
  const name = "writeFileSync"
  const answer = ctx.table.resultOf(T_VOID, T_I32, R_UNKNOWN)
  if (args.children.length === 3) {
    if (!refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
      checkArgumentType(ctx, args.children[1], scope, name, T_STRING)
      checkArgumentType(ctx, args.children[2], scope, name, T_I32)
    }
    return answer
  }
  if (args.children.length !== 2) {
    ctx.error(call, `\`${name}\` expects exactly 2 arguments, or 3 with a mode, got ${args.children.length}`)
    return answer
  }
  const data = args.children[1]
  if (data.kind === NodeKind.Array) {
    if (!refuseOnFreestandingWasm(ctx, call, name)) {
      checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
      checkBuffer(ctx, data, scope, name, T_U8, false)
    }
    return answer
  }
  checkArgumentType(ctx, args.children[0], scope, name, T_STRING)
  const got = checkExpression(ctx, data, scope, T_STRING)
  if (got === T_ERROR || isFileText(ctx.program, ctx.table, got)) {
    return answer
  }
  if (ctx.table.isArray(got) && ctx.table.refOf(got) === T_U8) {
    refuseOnFreestandingWasm(ctx, call, name)
    return answer
  }
  ctx.error(
    data,
    `\`${name}\` expects an argument of type string, u8[] or Builder, got ${ctx.table.typeName(got)}`
  )
  return answer
}

/**
 * A `u8[]` a builtin writes (`written`) or only reads: `crypto.getRandomValues`'s,
 * `secureZero`'s and the `nish:net` buffers. Only a `u8[]`: bytes are what a key, a nonce and
 * a socket are written in, and a wider element would make the byte order a
 * fact about the machine. A `readonly u8[]` is refused where the call writes
 * it, with the words every write through a readonly array gets, and accepted
 * where it only reads. The one other `element` is `i32`, for `udpRecvFrom`'s
 * `meta`, `pollWait`'s `ready` and the batch calls' offsets, lengths and
 * segment sizes, which are numbers rather than bytes.
 */
const checkBuffer = (
  ctx: CheckContext,
  arg: Node,
  scope: Scope,
  name: string,
  element: i32,
  written: boolean
): void => {
  const want = ctx.table.arrayOf(element)
  const got = checkExpression(ctx, arg, scope, want)
  if (got === T_ERROR) {
    return
  }
  // `spawnPiped` and `spawnPipedWithin` append to their two output arrays, so one spelled with a
  // typed-array name is refused as `push` refuses that receiver: the name
  // promises a length that never changes, and the TypeScript the program is
  // emitted to would throw on the append.
  const alias =
    written && (name === "spawnPiped" || name === "spawnPipedWithin")
      ? typedArraySpelling(ctx, arg, scope)
      : ""
  if (typedArrayElement(alias) >= 0) {
    ctx.error(
      arg,
      `\`${name}\` appends to this array, spelled \`${alias}\`, whose length is fixed: declare it \`u8[]\``
    )
    return
  }
  if (got === want) {
    return
  }
  const readonlyWant = ctx.table.isReadonlyArray(got) && ctx.table.refOf(got) === element
  if (readonlyWant && written) {
    ctx.error(arg, readonlyWriteMessage(ctx, got, `\`${name}\` through`))
  } else if (!readonlyWant) {
    let what = written ? "fills a `u8[]`" : "sends from a `u8[]`"
    if (element !== T_U8) {
      what = written ? "fills an `i32[]`" : "takes an `i32[]`"
    }
    ctx.error(arg, `\`${name}\` ${what}, got ${ctx.table.typeName(got)}`)
  }
}

/**
 * Whether an expression statement ends the path: `process.exit(n)` and
 * `panic(m)` do, exactly as `return` does, which is what lets a non-`void`
 * function end with one.
 *
 * Only the builtins count, and the call is asked how the checker resolved
 * it rather than how it is spelled: `process.exit(3)` on a parameter
 * `process: Proc`, or `panic(3)` through a function parameter called `panic`,
 * has a callee, and a call of a local arrow called `panic`, or of one that
 * shadows an imported `exit`, is a `callsLocal`. Each is the user call it is
 * and falls through. The bounds proof drops a check behind a path this answers
 * `true` for, so a spelling match here would be an out-of-bounds read
 * (`tests/cases/bounds_guard_shadowed_exit`, `bounds_guard_shadowed_panic`,
 * `bounds_guard_local_panic`, `bounds_guard_local_exit`).
 * Every caller asks after the expression has been checked.
 */
export const terminatesControlFlow = (ctx: CheckContext, expr: Node): boolean => {
  if (
    expr.kind !== NodeKind.Call ||
    ctx.program.nodeCallees[expr.id] !== null ||
    callsLocal(ctx.program, expr)
  ) {
    return false
  }
  const callee = expr.children[0]
  if (callee.kind === NodeKind.Ident) {
    // An import is unambiguous: `exit` from `nish:process` ends the path, and
    // so does an `as` rename of it, while an identifier that only looks like
    // one still has to pass the test below.
    const imported = ctx.program.builtinImport(callee.text)
    if (imported !== null) {
      return (
        imported.canonical === "process.exit" ||
        imported.canonical === "panic" ||
        imported.canonical === "misuse"
      )
    }
    return callee.text === "panic" && ctx.signature("panic") === null
  }
  if (callee.kind !== NodeKind.Member || callee.children[0].kind !== NodeKind.Ident) {
    return false
  }
  return (
    callee.children[0].text === "process" &&
    callee.text === "exit" &&
    ctx.program.nodeLocals[callee.children[0].id] === null
  )
}

/**
 * Whether an expression *is* `process.argv`. The array is built once by the
 * `@main` wrapper and lives outside the arena, so a program may read it any
 * way it likes and may not write it: a store, a `push` or a `pop` would
 * change what every other module sees and would outlive the arena it was made in.
 */
export const isArgvExpression = (ctx: CheckContext, expr: Node, scope: Scope): boolean => {
  // `(process.argv).push(...)` is the same write as `process.argv.push(...)`,
  // so the parentheses are stepped through rather than hiding it.
  let inner = expr
  while (inner.kind === NodeKind.Paren) {
    inner = inner.children[0]
  }
  // The same array under `import { argv } from "nish:process"`, where there is
  // no `process.` to match on. Read-only is a fact about the array the entry
  // wrapper built, not about how a module spells its name.
  if (inner.kind === NodeKind.Ident) {
    const imported = ctx.program.builtinImport(inner.text)
    return imported !== null && imported.canonical === "process.argv" && scope.lookup(inner.text) === null
  }
  if (inner.kind !== NodeKind.Member || inner.text !== "argv") {
    return false
  }
  const receiver = inner.children[0]
  if (receiver.kind !== NodeKind.Ident || receiver.text !== "process") {
    return false
  }
  // A local called `process` shadows the namespace, as it would in TypeScript.
  return scope.lookup("process") === null && ctx.program.constant("process") === null
}
