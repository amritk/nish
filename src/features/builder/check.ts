// The checker's half of `nish:string` (`src/features/builder/emit.ts` is the emitter's):
// which function of the module a signature is, and what a program is told when
// it breaks one of the module's rules.

import { FactsTable, FunctionFacts } from "../../analysis/attributes"
import { CheckedProgram, FunctionSig, ParallelCall, StructInfo } from "../../checker/program"
import { T_STRING, TypeTable } from "../../checker/types"
import { Node, NodeKind } from "../../syntax/nodes"
import { ParentTable } from "../../syntax/parents"
import { signatureHandle } from "../handles/handles"
import { capturesOf, parallelBodyOf, ScopeFinding } from "../parallel/parallel"

/** What one of `nish:string`'s functions is, or that it is none of them. */
export enum BuilderCall {
  None = 0,
  /** `openIn(b)`: `nish_builder_open`, the one that puts a builder on the stack. */
  Open = 1,
  /** `reserveIn(b, bytes)`: `nish_builder_reserve`. */
  Reserve = 2,
  /** `appendTo(b, text)`: `nish_builder_append` of a string's bytes. */
  Append = 3,
  /** `appendRange(b, bytes, start, end)`: `nish_builder_append` of an array's window. */
  AppendRange = 4,
  /** `appendOther(b, other)`: `nish_builder_append_builder`. */
  AppendOther = 5,
  /** `textOf(b)`: `nish_builder_to_string`. */
  TextOf = 6,
  /** `clearIn(b)`: a store of 0 to `length`. */
  Clear = 7,
  /** `createOut(path)`: `nish_file_create`. */
  Create = 8,
  /** `writeOut(fd, text)`: `nish_file_write_builder`. */
  Write = 9,
  /** `writeRange(fd, bytes, start, end)`: `nish_file_write` of an array's window. */
  WriteRange = 10,
  /** `closeOut(fd)`: `nish_file_close`. */
  Close = 11,
}

/** The role of a function of `nish:string`'s source named `name`. */
const roleNamed = (name: string): BuilderCall => {
  if (name === "openIn") {
    return BuilderCall.Open
  }
  if (name === "reserveIn") {
    return BuilderCall.Reserve
  }
  if (name === "appendTo") {
    return BuilderCall.Append
  }
  if (name === "appendRange") {
    return BuilderCall.AppendRange
  }
  if (name === "appendOther") {
    return BuilderCall.AppendOther
  }
  if (name === "textOf") {
    return BuilderCall.TextOf
  }
  if (name === "createOut") {
    return BuilderCall.Create
  }
  if (name === "writeOut") {
    return BuilderCall.Write
  }
  if (name === "writeRange") {
    return BuilderCall.WriteRange
  }
  if (name === "closeOut") {
    return BuilderCall.Close
  }
  return name === "clearIn" ? BuilderCall.Clear : BuilderCall.None
}

/** Whether `role` is one of a write handle's intrinsics, which write a file and no builder. */
export const isFileRole = (role: BuilderCall): boolean =>
  role === BuilderCall.Create ||
  role === BuilderCall.Write ||
  role === BuilderCall.WriteRange ||
  role === BuilderCall.Close

/** The `BuilderCall` role of `sig` where `program` defines it: none takes a type parameter, so the module names them. */
export const builderRoleIn = (program: CheckedProgram, sig: FunctionSig): BuilderCall =>
  program.isBuilderLibrary() && sig.owner === null && sig.instance === null && sig.definedIn(program.source)
    ? roleNamed(sig.sourceName)
    : BuilderCall.None

/** Whether `sig` is one of the intrinsics whose body the emitter writes. */
export const isBuilderIntrinsic = (program: CheckedProgram, sig: FunctionSig): boolean =>
  builderRoleIn(program, sig) !== BuilderCall.None

/** Mark `info` as the builder module's `Builder` or `FileWriter` when `program` is that module, as the class is collected. */
export const markBuilderClass = (program: CheckedProgram, info: StructInfo): void => {
  if (program.isBuilderLibrary()) {
    info.builder = info.name === "Builder"
    info.fileWriter = info.name === "FileWriter"
  }
}

/**
 * Whether a call of `callee` reaches a file through a write handle: it is
 * `fileCreate`, or a method of the `FileWriter` that answers. The constructor
 * is neither: only `fileCreate` calls it, over a descriptor it has opened.
 */
export const reachesFileWriter = (
  program: CheckedProgram,
  table: TypeTable,
  callee: FunctionSig
): boolean => {
  const owner = callee.owner
  if (owner !== null) {
    return owner.fileWriter && callee.decl.kind === NodeKind.Method
  }
  const origin = callee.origin
  const made = signatureHandle(program, table, callee.returnType)
  return (
    callee.sourceName === "fileCreate" &&
    origin !== null &&
    made !== null &&
    made.fileWriter &&
    origin.path === made.origin.path
  )
}

/** Whether a parameter or the result of `sig` is a `FileWriter`, or the `Result` of one. */
export const namesFileWriter = (program: CheckedProgram, table: TypeTable, sig: FunctionSig): boolean => {
  const made = signatureHandle(program, table, sig.returnType)
  if (made !== null && made.fileWriter) {
    return true
  }
  for (const type of sig.paramTypes) {
    const taken = signatureHandle(program, table, type)
    if (taken !== null && taken.fileWriter) {
      return true
    }
  }
  return false
}

/** Whether `type` is `nish:string`'s `Builder`. */
export const isBuilderType = (program: CheckedProgram, table: TypeTable, type: i32): boolean => {
  if (type < 0 || !table.isStruct(type)) {
    return false
  }
  const info = program.structByType(type)
  return info !== null && info.builder
}

/** Whether a text writer of `nish:fs` takes `type`: a string or a `Builder`. */
export const isFileText = (program: CheckedProgram, table: TypeTable, type: i32): boolean =>
  type === T_STRING || isBuilderType(program, table, type)

/** Whether `sig` is `Builder.append`, whose template argument is appended part by part. */
const isBuilderAppend = (sig: FunctionSig): boolean => {
  const owner = sig.owner
  return (
    owner !== null &&
    owner.builder &&
    sig.decl.kind === NodeKind.Method &&
    sig.decl.children[0].text === "append"
  )
}

/**
 * Whether `call` is `b.append(`...`)`, whose parts are appended one by one and
 * whose template is never a string. The analyses and the emitter both ask this
 * one question, so what one leaves uncounted the other does not build.
 */
export const isTemplateAppend = (program: CheckedProgram, call: Node): boolean => {
  if (call.kind !== NodeKind.Call) {
    return false
  }
  const sig = program.nodeCallees[call.id]
  if (sig === null || !isBuilderAppend(sig)) {
    return false
  }
  const args = call.children[1].children
  return args.length === 1 && args[0].kind === NodeKind.Template
}

/** Whether `template` is the argument of a `b.append(`...`)`, so that no string is built for the literal itself. */
export const isAppendedTemplate = (
  program: CheckedProgram,
  parents: ParentTable,
  template: Node
): boolean => {
  const list = parents.parentOf(template)
  if (list === null || list.kind !== NodeKind.List) {
    return false
  }
  const call = parents.parentOf(list)
  return call !== null && isTemplateAppend(program, call)
}

/** Whether `sig`'s first argument is text it copies and keeps no pointer to: `Builder.append` and the intrinsic it calls. */
export const isAppendOfText = (program: CheckedProgram, sig: FunctionSig): boolean =>
  isBuilderAppend(sig) || builderRoleIn(program, sig) === BuilderCall.Append

/** What `new Builder()` outside the module is told: the class's constructor would leave the builder off the stack. */
export const builderNewMessage = (): string =>
  "A `Builder` is made by `builder()` from `nish:string`, which records it so that its scope's exit frees its bytes, not by `new`"

/** What `new FileWriter(fd)` and a literal of the type are told outside the module: either would own, and close, a descriptor it never opened. */
export const fileWriterNewMessage = (): string =>
  "A `FileWriter` is made by `fileCreate(path)` from `nish:fs`, which opens the file the handle closes, not by `new` or an object literal"

/**
 * Whether `name` is a field of the builder's header that a program may not
 * reach. Nish refuses no access for `private` alone, and a program that wrote
 * the capacity or the block's address would make the runtime write outside it,
 * so outside the module a `Builder` has `length` and its methods.
 */
export const hidesBuilderField = (program: CheckedProgram, info: StructInfo, name: string): boolean =>
  info.builder && name !== "length" && !program.isBuilderLibrary()

/** What importing `nish:string` on wasm32 is told: `runtime/runtime-wasm.c` has no heap beside the arena to keep the bytes in. */
export const BUILDER_WASM_MESSAGE: string =
  "`nish:string` is not on wasm32: a builder keeps its bytes outside the arena, and a wasm32 module has no other memory; collect the parts in a `string[]` and `join` them"

/** Whether `fn` puts a builder on its thread's stack, itself or through what it calls. */
const makesBuilders = (fn: FunctionSig, facts: FactsTable): boolean => {
  const own: FunctionFacts | null = facts.get(fn.name)
  return own !== null && own.makesBuilders
}

/** What a body `runner` starts on several threads is told when it makes a builder, or "" when it makes none. */
export const threadMakerMessage = (runner: string, fn: FunctionSig, facts: FactsTable): string =>
  makesBuilders(fn, facts)
    ? `\`${fn.sourceName}\` makes a builder, and \`${runner}\` runs it on another thread, whose builders no scope of the caller frees: ` +
      "return the text as a `string` and append it to a builder of the caller"
    : ""

/**
 * What a task started by `runner` (`spawn`, `awaitAll` or `raceAll`) is told when it makes
 * a builder, or "" when it makes none. The stack is freed down to the depth a
 * scope opened at, so a task that is suspended while another opens and closes
 * a scope on the same thread would have its builder freed under it.
 */
const taskMakerMessage = (runner: string, fn: FunctionSig, facts: FactsTable): string =>
  makesBuilders(fn, facts)
    ? `\`${fn.sourceName}\` makes a builder, and \`${runner}\` runs it interleaved with other tasks on one thread, where a scope's exit frees every builder made since it opened: ` +
      "make the builder where the task is started, and append what the task answers"
    : ""

/** What a value of `type` that `what` names is told when it holds a builder and leaves the function that owns it. */
const builderCrossingMessage = (table: TypeTable, what: string, type: i32): string =>
  `${what} holds a \`Builder\` (\`${table.typeName(type)}\`), and a builder is used only by the thread and the task that made it: pass the \`string\` its \`toString()\` answers`

/**
 * Whether a value of `type` holds a `Builder` at any depth: itself, an element,
 * a field, an arm, or, for an interface, a class that implements it.
 */
export const holdsBuilder = (programs: CheckedProgram[], table: TypeTable, type: i32): boolean =>
  holdsBuilderIn(programs, table, type, false, [])

/**
 * Whether a value of `type` may keep a `Builder` alive: it holds one, or it
 * holds a function reference with captures, whose type does not say what was
 * captured.
 */
export const mayKeepBuilder = (programs: CheckedProgram[], table: TypeTable, type: i32): boolean =>
  holdsBuilderIn(programs, table, type, true, [])

/** The walk of `holdsBuilder`, or of `mayKeepBuilder` when `closures` is set; `seen` is the types it has walked. */
const holdsBuilderIn = (
  programs: CheckedProgram[],
  table: TypeTable,
  type: i32,
  closures: boolean,
  seen: i32[]
): boolean => {
  if (type < 0 || seen.indexOf(type) >= 0) {
    return false
  }
  seen.push(type)
  if (closures && table.fnRefWidth(type) > 0) {
    return true
  }
  if (table.isNullable(type)) {
    return holdsBuilderIn(programs, table, table.stripNull(type), closures, seen)
  }
  if (table.isArray(type)) {
    return holdsBuilderIn(programs, table, table.refOf(type), closures, seen)
  }
  if (table.isResult(type)) {
    return (
      holdsBuilderIn(programs, table, table.okOf(type), closures, seen) ||
      holdsBuilderIn(programs, table, table.errOf(type), closures, seen)
    )
  }
  if (table.isUnion(type)) {
    return table.variantsOf(type).some((variant) => holdsBuilderIn(programs, table, variant, closures, seen))
  }
  if (!table.isStruct(type)) {
    return false
  }
  for (const program of programs) {
    const info = program.structByType(type)
    if (info !== null) {
      return (
        info.builder ||
        info.fields.some((field) => holdsBuilderIn(programs, table, field.type, closures, seen)) ||
        (info.implemented && implementerHolds(programs, table, info, closures, seen))
      )
    }
  }
  return false
}

/**
 * Whether a class that implements `iface` holds a builder. The
 * interface's own fields do not say so, and an `Error` gives its class back to
 * `findCause`, so what the class holds goes where the interface goes.
 */
const implementerHolds = (
  programs: CheckedProgram[],
  table: TypeTable,
  iface: StructInfo,
  closures: boolean,
  seen: i32[]
): boolean => {
  for (const program of programs) {
    const holds = program.structList.some(
      (info) =>
        info.implementsInfos.indexOf(iface) >= 0 && holdsBuilderIn(programs, table, info.type, closures, seen)
    )
    if (holds) {
      return true
    }
  }
  return false
}

/** The first of `types` that holds a builder, or -1. */
export const firstHolder = (programs: CheckedProgram[], table: TypeTable, types: i32[]): i32 => {
  for (const type of types) {
    if (holdsBuilder(programs, table, type)) {
      return type
    }
  }
  return -1
}

/** The first builder holder captured by a function given to the spawned task `sig`, or -1. */
const capturedHolder = (programs: CheckedProgram[], table: TypeTable, sig: FunctionSig): i32 =>
  firstHolder(
    programs,
    table,
    capturesOf(sig).map((slot) => slot.type())
  )

/** The first builder holder the caller of the parallel or `scope()` call `call` shares with its body `fn`, or -1. */
const sharedHolder = (
  programs: CheckedProgram[],
  table: TypeTable,
  call: ParallelCall,
  fn: FunctionSig
): i32 => {
  const instance = call.sig.instance
  if (instance !== null) {
    const typeArg = firstHolder(programs, table, instance.typeArgs)
    if (typeArg >= 0) {
      return typeArg
    }
  }
  const param = firstHolder(programs, table, fn.paramTypes)
  return param >= 0 ? param : firstHolder(programs, table, [fn.returnType])
}

/** Adds to `findings` each of `calls`, run together by the join `runner`, that makes a builder. */
const laneMakerFindings = (
  findings: ScopeFinding[],
  runner: string,
  calls: ParallelCall[],
  facts: FactsTable
): void => {
  for (const call of calls) {
    const maker = taskMakerMessage(runner, call.sig, facts)
    if (maker.length > 0) {
      findings.push(new ScopeFinding(call.node, maker))
    }
  }
}

/**
 * Every place `program` lets a builder, or a function that makes one, run
 * beside another thread or task. What a parallel body and a `scope()` task may
 * make is reported beside their other rules (`threadMakerMessage`), and a
 * channel already refuses any object as its element.
 */
export const builderFindings = (
  programs: CheckedProgram[],
  table: TypeTable,
  facts: FactsTable,
  program: CheckedProgram
): ScopeFinding[] => {
  const findings: ScopeFinding[] = []
  for (const call of program.asyncSpawns) {
    const maker = taskMakerMessage("spawn", call.sig, facts)
    if (maker.length > 0) {
      findings.push(new ScopeFinding(call.node, maker))
    }
    const type = firstHolder(programs, table, call.sig.paramTypes)
    if (type >= 0) {
      const what = `An argument of the task \`${call.sig.sourceName}\``
      findings.push(new ScopeFinding(call.node, builderCrossingMessage(table, what, type)))
    }
    const captured = capturedHolder(programs, table, call.sig)
    if (captured >= 0) {
      const what = `A value captured by a function given to the task \`${call.sig.sourceName}\``
      findings.push(new ScopeFinding(call.node, builderCrossingMessage(table, what, captured)))
    }
  }
  laneMakerFindings(findings, "awaitAll", program.awaitedLanes, facts)
  laneMakerFindings(findings, "raceAll", program.racedLanes, facts)
  for (const calls of [program.spawnCalls, program.parallelCalls]) {
    for (const call of calls) {
      const fn = parallelBodyOf(call.sig)
      if (fn === null) {
        continue
      }
      const type = sharedHolder(programs, table, call, fn)
      if (type >= 0) {
        const what = `A value that \`${fn.sourceName}\` takes or answers on another thread`
        findings.push(new ScopeFinding(call.node, builderCrossingMessage(table, what, type)))
      }
    }
  }
  return findings
}
