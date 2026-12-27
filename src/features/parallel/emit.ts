// WP29 P1: a `parallelMapInto`, `parallelFrom` or `parallelReduce` instance,
// lowered onto the partitioner (docs/wp29-thread-surface.md §4.1,
// runtime/runtime-parallel.c).
//
// The instance is emitted from its own body, as any instantiation is, so the
// length check and its panic, the reduce's block count and the in-order
// combine are `std/threads.ts`'s code and not this file's. One call is
// different: the one to the chunk loop that walks the whole range —
// `mapRange(src, dst, f, 0, n)` in a map, `fromRange(dst, f, 0, n)` in a
// `parallelFrom`, `reduceBlocks(src, f, identity, partials, 0, blocks)` in a
// reduce. It becomes a region (a body's captures, which the chunk loop takes
// after the range, travel in the context after the other arguments):
//
//   %par.ctx = alloca { <every argument but the range> }   ; in the entry block
//   br i1 (<hi> <= <grain>), label %par.seq, label %par.region
// par.seq:                          ; one chunk: the loop, called directly
//   call void @<chunk>(<every argument>, i32 0, i32 <hi>)
// par.region:
//   store ... into each field
//   call void @nish_parallel_range(@<instance>$chunk, i8* <ctx>, i64 <hi>, i64 <grain>)
//
// where `<grain>` is a constant sized from the body (`regionGrain`), and
// `@<instance>$chunk(lo, hi, ctx)` loads the arguments back and calls the
// chunk loop over `[lo, hi)`. That loop is an ordinary instance of a private
// template, with its bounds proofs and TBAA, and the partitioner runs it once
// per contiguous chunk, chunk 0 on the calling thread. What each thread may do
// inside it was settled at the call (`src/features/parallel/parallel.ts`), and every fact the
// fixpoint holds about the instance counts the region (`markParallelEntry` in
// `src/analysis/attributes.ts`).
//
// The context is on the caller's stack, which is sound because
// `nish_parallel_range` joins every thread before it returns; a worker only
// ever reads it. The trampoline has no `-g` subprogram: it is not in the
// source, and a function without one may call one that has one.

import { Emitter, LoopTarget } from "../../codegen/emit"
import { openedHandle } from "../handles/handles"
import { isScalarArgument } from "../../analysis/escape"
import { checkedFieldElement } from "../../codegen/arrays"
import { loadField, structFieldPointer, structInfoOf } from "../../codegen/classes"
import { internalErrorFor } from "../../support/ice"
import { IRBlock, IRFunction, IRParam, paramValue } from "../../codegen/ir"
import { loadLocal } from "../../codegen/ops"
import { isArenaCall, unwrapParens } from "../../codegen/util"
import { Node } from "../../syntax/nodes"
import { Local } from "../../checker/symbols"
import {
  capturesOf,
  isLockCall,
  isRegionEntry,
  isScopeJoin,
  mapGrain,
  parallelBodyOf,
  parallelRoleOf,
  taskStoreOf,
} from "./parallel"
import {
  FieldInfo,
  FunctionSig,
  StructInfo,
  TemplateInfo,
  elementStride,
  ParallelKind,
} from "../../checker/program"
import { emitStatusResult, packResultObject, unpackReturnedResult } from "../../codegen/result"
import { RESULT_ARMS, RESULT_WIDE_ARMS, T_STRING, CallAbi } from "../../checker/types"

/**
 * The grain the region in `caller` is divided at: for a map, the one its body
 * earns (`mapGrain`, `src/features/parallel/parallel.ts`), so a map whose elements are cheap
 * stays one chunk on the calling thread — the loop it would have been — until
 * there is a millisecond of work for each thread, and one whose elements are
 * dear is divided sooner.
 *
 * A reduce's region divides its blocks, with a grain of one block. The block
 * width is `BLOCK` in `std/threads.ts`, which decides the reduce's answer and is
 * independent of this: the grain decides only how a map is divided, and moving
 * it never changes a result.
 */
const regionGrain = (caller: FunctionSig): i32 => {
  const body = parallelBodyOf(caller)
  const role = parallelRoleOf(caller)
  return body === null || (role !== ParallelKind.Map && role !== ParallelKind.From) ? 1 : mapGrain(body)
}

/** Whether the call from `caller` to `callee` is the one that becomes a region. */
export const isParallelRegionCall = (caller: FunctionSig | null, callee: FunctionSig): boolean =>
  caller !== null && isRegionEntry(caller) && parallelRoleOf(callee) === ParallelKind.Chunk

/**
 * The region in place of `chunk(args..., 0, hi)`: `types` and `values` are the
 * lowered arguments, the range and then the `captured` values of the body's
 * captures last (`capturesOf`). The start is always the literal `0` —
 * `std/threads.ts` writes it, and a region covers `[0, len)` — so anything
 * else is a broken invariant, not a program to compile. The captures travel in
 * the context after the written arguments, and the trampoline hands them back
 * after the range, where the chunk loop takes them.
 */
export const emitParallelRegion = (
  emitter: Emitter,
  chunk: FunctionSig,
  types: string[],
  values: string[],
  captured: i32
): void => {
  const caller = emitter.currentSig
  if (caller === null) {
    process.exit(internalErrorFor(`emitter: \`${chunk.name}\` called outside a function`, emitter.opts.json))
  }
  const count = types.length
  const range = count - captured
  if (
    captured < 0 ||
    range < 2 ||
    values.length !== count ||
    values[range - 2] !== "0" ||
    types[range - 2] !== "i32" ||
    types[range - 1] !== "i32"
  ) {
    process.exit(
      internalErrorFor(`emitter: \`${chunk.name}\` is not a chunk loop over [0, n)`, emitter.opts.json)
    )
  }
  // Every argument but the range, in order: the written ones, then the captures.
  const fieldTypes: string[] = []
  const fieldValues: string[] = []
  let i = 0
  while (i < types.length && i < values.length) {
    // Both read before either push, which ends the length facts.
    const type = types[i]
    const value = values[i]
    if (i < range - 2 || i >= range) {
      fieldTypes.push(type)
      fieldValues.push(value)
    }
    i = i + 1
  }
  // A region whose elements cross ends its context with the list its chunks
  // push their transfer blocks on (`nish_cross_keep`), which no chunk loop
  // reads.
  const keepSize = regionKeepSize(emitter, caller)
  const crosses = keepSize >= 0
  const ctxType = crosses ? `{ ${fieldTypes.join(", ")}, i8* }` : `{ ${fieldTypes.join(", ")} }`
  const fn = emitter.fn
  const slot = fn.emitAlloca("par.ctx", ctxType, emitter.opts.optimizeAttributes ? 8 : 0)
  const hi = values[range - 1]
  const grain = regionGrain(caller)
  // A range the partitioner would not divide is the chunk loop over all of it
  // on this thread, which is what `nish_parallel_range` would run too; called
  // directly it is a call LLVM can inline, where the partitioner's is through a
  // pointer. That is what keeps a short map as cheap as the loop it replaces.
  const seqBlock = fn.newBlock("par.seq")
  const regionBlock = fn.newBlock("par.region")
  const doneBlock = fn.newBlock("par.done")
  const small = fn.emitValue(`icmp sle i32 ${hi}, ${grain}`)
  fn.emit(`br i1 ${small}, label %${seqBlock.label}, label %${regionBlock.label}`)
  fn.placeBlock(seqBlock)
  const operands: string[] = []
  i = 0
  while (i < types.length && i < values.length) {
    operands.push(`${types[i]} ${values[i]}`)
    i = i + 1
  }
  // On this path the elements are not packed: a state with no list hides the
  // one of any chunk this map runs inside, so they cannot land in its block.
  const seqState = crosses ? beginTransfer(emitter, fn, "null") : ""
  fn.emit(`call void @${chunk.name}(${operands.join(", ")})`)
  if (crosses) {
    fn.emit(`call void ${emitter.useRuntime("nish_cross_end")}(i8* ${seqState})`)
  }
  fn.emit(`br label %${doneBlock.label}`)
  fn.placeBlock(regionBlock)
  i = 0
  while (i < fieldTypes.length && i < fieldValues.length) {
    // Read before the call below, which ends the length facts.
    const type = fieldTypes[i]
    const value = fieldValues[i]
    const at = fn.emitValue(`getelementptr inbounds ${ctxType}, ${ctxType}* ${slot}, i32 0, i32 ${i}`)
    fn.emit(`store ${type} ${value}, ${type}* ${at}${slotAlign(type)}`)
    i = i + 1
  }
  const list = crosses
    ? fn.emitValue(`getelementptr inbounds ${ctxType}, ${ctxType}* ${slot}, i32 0, i32 ${fieldTypes.length}`)
    : ""
  if (crosses) {
    fn.emit(`store i8* null, i8** ${list}`)
  }
  const raw = fn.emitValue(`bitcast ${ctxType}* ${slot} to i8*`)
  const len = fn.emitValue(`sext i32 ${hi} to i64`)
  const trampoline = `${caller.name}$chunk`
  fn.emit(
    `call void ${emitter.useRuntime("nish_parallel_range")}(void (i64, i64, i8*)* @${trampoline}, i8* ${raw}, i64 ${len}, i64 ${grain})`
  )
  if (crosses) {
    // Every chunk left its elements in malloc'd blocks (`chunkTrampoline`);
    // the blocks become chunks of this thread's arena here, and the elements
    // stay where they are, or, when they are few, the elements are copied
    // into the arena and repointed in the array the region wrote, which is
    // the argument before the range in both chunk loops.
    const blocks = fn.emitValue(`load i8*, i8** ${list}`)
    const dstAt = range - 3
    if (dstAt < 0 || dstAt >= types.length || dstAt >= values.length) {
      process.exit(
        internalErrorFor(`emitter: \`${chunk.name}\` writes no array before its range`, emitter.opts.json)
      )
    }
    const dstType = types[dstAt]
    const dst = values[dstAt]
    const dstRaw = dstType === "i8*" ? dst : fn.emitValue(`bitcast ${dstType} ${dst} to i8*`)
    fn.emit(
      `call void ${emitter.useRuntime("nish_cross_adopt")}(i8* ${blocks}, i8* ${dstRaw}, i64 ${keepSize})`
    )
  }
  fn.emit(`br label %${doneBlock.label}`)
  fn.placeBlock(doneBlock)
  emitter.module.addFunction(
    chunkTrampoline(emitter, trampoline, chunk, ctxType, fieldTypes, captured, crosses)
  )
}

/**
 * The `esize` of a region's elements when they cross by copy: a map's or a
 * `parallelFrom`'s whose element is a string or an array of scalars
 * (`crossingSize`); -1 when they do not. A reduce's partials are scalars
 * (`resultMessage`), so a reduce never crosses.
 */
const regionKeepSize = (emitter: Emitter, caller: FunctionSig): i32 => {
  const role = parallelRoleOf(caller)
  const instance = caller.instance
  if (
    (role !== ParallelKind.Map && role !== ParallelKind.From) ||
    instance === null ||
    instance.typeArgs.length === 0
  ) {
    return -1
  }
  return crossingSize(emitter, instance.typeArgs[instance.typeArgs.length - 1])
}

/**
 * A chunk's transfer state on the stack, pushed with `nish_cross_begin` on the
 * `list` its blocks go on (`null`: none); answers the state, as an `i8*`, for
 * the `nish_cross_end` that pops it.
 */
const beginTransfer = (emitter: Emitter, fn: IRFunction, list: string): string => {
  const slot = fn.emitAlloca("par.xfer", "{ i8*, i8*, i64, i8* }", 8)
  const state = fn.emitValue(`bitcast { i8*, i8*, i64, i8* }* ${slot} to i8*`)
  fn.emit(`call void ${emitter.useRuntime("nish_cross_begin")}(i8* ${state}, i8** ${list})`)
  return state
}

/**
 * `void <name>(i64 lo, i64 hi, i8* ctx)`, the `nish_par_body` the partitioner
 * calls once per chunk: the arguments back out of the context, and the chunk
 * loop over `[lo, hi)`, with the `captured` values the context ends with
 * passed after the range. The range fits an `i32` because it is inside
 * `[0, len)` of an array whose length does.
 */
const chunkTrampoline = (
  emitter: Emitter,
  name: string,
  chunk: FunctionSig,
  ctxType: string,
  fieldTypes: string[],
  captured: i32,
  crosses: boolean
): IRFunction => {
  const optimize = emitter.opts.optimizeAttributes
  const attrs: string[] = []
  if (optimize) {
    attrs.push("noundef")
  }
  const params: IRParam[] = []
  params.push(new IRParam("lo", "i64", attrs))
  params.push(new IRParam("hi", "i64", attrs))
  params.push(new IRParam("ctx", "i8*", attrs))
  const fn = new IRFunction(name, params, "void")
  fn.linkage = "internal"
  if (optimize) {
    // As `nish_parallel_range`'s entry says: nothing unwinds, and nothing
    // more is claimed about a body that runs a whole chunk.
    const group: string[] = []
    group.push("nounwind")
    fn.attrGroup = emitter.module.attrGroupFor(group)
  }
  const typed = fn.emitValue(`bitcast i8* %ctx to ${ctxType}*`)
  const operands: string[] = []
  const tail: string[] = []
  const written = fieldTypes.length - captured
  let i = 0
  while (i < fieldTypes.length) {
    const type = fieldTypes[i]
    const at = fn.emitValue(`getelementptr inbounds ${ctxType}, ${ctxType}* ${typed}, i32 0, i32 ${i}`)
    const value = fn.emitValue(`load ${type}, ${type}* ${at}${slotAlign(type)}`)
    if (i < written) {
      operands.push(`${type} ${value}`)
    } else {
      tail.push(`${type} ${value}`)
    }
    i = i + 1
  }
  const lo = fn.emitValue("trunc i64 %lo to i32")
  const hi = fn.emitValue("trunc i64 %hi to i32")
  operands.push(`i32 ${lo}`)
  operands.push(`i32 ${hi}`)
  for (const operand of tail) {
    operands.push(operand)
  }
  // An element that crosses by copy was made in this thread's arena, which
  // the next chunk or job reuses: as the chunk loop keeps each one, it moves
  // to the end of the chunk's malloc'd transfer block, pushed on the
  // context's list for the caller to adopt (`nish_cross_keep`), and with them
  // out, everything else the chunk allocated is a temporary its arena gives
  // back.
  let state = ""
  if (crosses) {
    const list = fn.emitValue(
      `getelementptr inbounds ${ctxType}, ${ctxType}* ${typed}, i32 0, i32 ${fieldTypes.length}`
    )
    state = beginTransfer(emitter, fn, list)
  }
  const mark = crosses ? fn.emitValue(`call i64 ${emitter.useRuntime("nish_arena_mark")}()`) : ""
  fn.emit(`call void @${chunk.name}(${operands.join(", ")})`)
  if (crosses) {
    fn.emit(`call void ${emitter.useRuntime("nish_cross_end")}(i8* ${state})`)
    fn.emit(`call void ${emitter.useRuntime("nish_arena_release")}(i64 ${mark})`)
  }
  fn.emit("ret void")
  return fn
}

// ---- WP29 P2: a scope's tasks -----------------------------------------------------------
//
// `s.spawn(entry, arg, dst, at)` is an instance of `ThreadScope.spawn`, and
// its body's call `runTask(entry, arg, dst, at)` is the task
// (`std/threads.ts`). That call is split in two and filed on the scope:
//
//   %task.payload = alloca { A, R[]*, i32, R }         ; in the entry block
//   store arg, dst, at into its first three fields
//   call void @nish_scope_spawn(i8* %this, @<spawn>$run, @<spawn>$finish,
//                               i8* <payload>, i64 <size of the payload>)
//
// The runtime copies the payload, so the frame it came from may end.
// `<spawn>$run` is `entry(arg)` into the fourth field, and runs on a thread of
// its own when the scope joins; `<spawn>$finish` is the checked store
// `storeResult(dst, at, r)`, and runs on the thread that opened the scope once
// every task of it has finished. The join is `nish_scope_join(scope)`, emitted
// at every exit of the block that declared the scope: its end, a `return`, and
// a `break` or `continue` that leaves it — before the release of any arena
// scope around it, so a task never reads memory freed under it.

/** Whether the call from `caller` to `callee` is the one a `spawn` instance files as a task. */
export const isSpawnTaskCall = (caller: FunctionSig | null, callee: FunctionSig): boolean =>
  caller !== null &&
  parallelRoleOf(caller) === ParallelKind.Spawn &&
  parallelRoleOf(callee) === ParallelKind.Task

/** `taskStoreOf`, or an internal error when the template no longer has the shape this file reads. */
const storeOf = (emitter: Emitter, task: FunctionSig): FunctionSig => {
  const store = taskStoreOf(task)
  if (store === null) {
    process.exit(
      internalErrorFor(
        `emitter: \`${task.name}\` is not \`storeResult(dst, at, entry(arg))\``,
        emitter.opts.json
      )
    )
  }
  return store
}

/** `entry(arg)`'s function, or an internal error when the task was given none. */
const taskEntryOf = (emitter: Emitter, task: FunctionSig): FunctionSig => {
  const body = parallelBodyOf(task)
  if (body === null) {
    process.exit(internalErrorFor(`emitter: \`${task.name}\` has no task`, emitter.opts.json))
  }
  return body
}

/** A task payload's operands, in payload order, and their LLVM types. */
class TaskOperands {
  types: string[]
  values: string[]

  constructor(types: string[], values: string[]) {
    this.types = types
    this.values = values
  }
}

/**
 * The spawn instance's operands as `entry` takes them. The instance and its
 * `runTask` lower a `Result` in their own ABI, which need not be `entry`'s: an
 * exported `entry` under `--emit-header` takes a pointer where the instance
 * passes arms. `<spawn>$run` calls `entry` with what the payload holds, so a
 * `Result` the two ABIs lower differently is converted here, on the thread
 * that spawns, into an object of the caller's arena when `entry` wants a
 * pointer: the scope joins before that arena is rewound. Operands `entry` is
 * not given (a destination and its index) stay as they are.
 */
const entryOperands = (
  emitter: Emitter,
  body: FunctionSig,
  types: string[],
  values: string[],
  written: i32
): TaskOperands => {
  const table = emitter.table
  const abi = body.resultAbi(table)
  const args = written > 0 ? 1 : 0
  const outTypes: string[] = []
  const outValues: string[] = []
  let j = 0
  while (j < types.length && j < values.length) {
    let param = -1
    if (j < args) {
      param = j
    } else if (j >= written) {
      param = args + j - written
    }
    const nish = param >= 0 && param < body.paramTypes.length ? body.paramTypes[param] : -1
    const from = types[j]
    const value = values[j]
    if (nish < 0 || !table.isResult(nish) || from === emitter.llvmAbi(nish, abi)) {
      outTypes.push(from)
      outValues.push(value)
    } else {
      const object =
        from === emitter.llvm(nish)
          ? value
          : unpackReturnedResult(
              emitter,
              nish,
              value,
              false,
              from === RESULT_ARMS || from === RESULT_WIDE_ARMS ? CallAbi.Private : CallAbi.Host
            )
      outTypes.push(emitter.llvmAbi(nish, abi))
      outValues.push(
        table.passesResultByValue(nish, abi) ? packResultObject(emitter, nish, object, abi) : object
      )
    }
    j = j + 1
  }
  return new TaskOperands(outTypes, outValues)
}

/**
 * The task in place of `runTask(arg, dst, at)`, `runWith(arg)` or
 * `runThunk()`, whose lowered operands are `types` and `values` (the task
 * itself is a compile-time argument and has none), with the values of an
 * arrow task's captures after the written ones (`capturesOf`). The receiver
 * is the `spawn` instance's own `this`: the scope. A task with a destination
 * keeps its answer in the payload's last field for `<spawn>$finish` to store;
 * one without has nothing to store, and its `$finish` returns.
 */
export const emitSpawnTask = (
  emitter: Emitter,
  task: FunctionSig,
  types: string[],
  values: string[]
): void => {
  const caller = emitter.currentSig
  const captured = capturesOf(task).length
  const stores = storesAnswer(task)
  const written = types.length - captured
  if (caller === null || values.length !== types.length || written !== (stores ? 3 : arityOf(task))) {
    process.exit(
      internalErrorFor(
        `emitter: \`${task.name}\` is not a task over its argument and captures`,
        emitter.opts.json
      )
    )
  }
  const body = taskEntryOf(emitter, task)
  const store: FunctionSig | null = stores ? storeOf(emitter, task) : null
  const result = emitter.llvm(body.returnType)
  // WP29 P3 counts senders on the argument as the instance received it.
  const arg = written > 0 ? values[0] : ""
  const lowered = entryOperands(emitter, body, types, values, written)
  const fields: string[] = []
  for (const type of lowered.types) {
    fields.push(type)
  }
  if (store !== null) {
    fields.push(result)
  }
  const payloadType = `{ ${fields.join(", ")} }`
  const fn = emitter.fn
  const slot = fn.emitAlloca("task.payload", payloadType, emitter.opts.optimizeAttributes ? 8 : 0)
  let i = 0
  while (i < lowered.types.length && i < lowered.values.length) {
    // Read before the call below, which ends the length facts.
    const type = lowered.types[i]
    const value = lowered.values[i]
    const at = fn.emitValue(`getelementptr inbounds ${payloadType}, ${payloadType}* ${slot}, i32 0, i32 ${i}`)
    fn.emit(`store ${type} ${value}, ${type}* ${at}${slotAlign(type)}`)
    i = i + 1
  }
  // WP29 P3: every channel the task may send on stays open until it returns.
  countSenders(emitter, fn, caller, arg, 1)
  const raw = fn.emitValue(`bitcast ${payloadType}* ${slot} to i8*`)
  const scope = fn.emitValue(`bitcast ${emitter.llvm(caller.paramTypes[0])} %this to i8*`)
  const size = `ptrtoint (${payloadType}* getelementptr (${payloadType}, ${payloadType}* null, i32 1) to i64)`
  const run = `${caller.name}$run`
  const finish = `${caller.name}$finish`
  fn.emit(
    `call void ${emitter.useRuntime("nish_scope_spawn")}(i8* ${scope}, void (i8*)* @${run}, void (i8*)* @${finish}, i8* ${raw}, i64 ${size})`
  )
  const inputs = new TaskInputs(payloadType, lowered.types, written > 0 ? 1 : 0, written)
  emitter.module.addFunction(taskRun(emitter, run, caller, body, inputs, result, store !== null))
  emitter.module.addFunction(taskFinish(emitter, finish, store, payloadType, types, result, body.returnType))
}

/**
 * What `<spawn>$run` reads out of a task's payload: `entry`'s written
 * argument when it has one (`args` is 1, at field 0), and the captures, which
 * follow the `written` operands of the task's call. `types` are every
 * operand's, in payload order.
 */
class TaskInputs {
  payloadType: string
  types: string[]
  args: i32
  written: i32

  constructor(payloadType: string, types: string[], args: i32, written: i32) {
    this.payloadType = payloadType
    this.types = types
    this.args = args
    this.written = written
  }
}

/** Whether `task` is `runTask`, whose answer the scope stores at the join. */
const storesAnswer = (task: FunctionSig): boolean => {
  const instance = task.instance
  const template: TemplateInfo | null = instance?.template ?? null
  return template !== null && template.sourceName === "runTask"
}

/** How many operands a task with no destination is called with: `runWith`'s argument, or none for `runThunk`. */
const arityOf = (task: FunctionSig): i32 => {
  const instance = task.instance
  const template: TemplateInfo | null = instance?.template ?? null
  return template !== null && template.sourceName === "runThunk" ? 0 : 1
}

/** An internal `void <name>(i8* %p)`, the shape of both halves of a task. */
const taskFunction = (emitter: Emitter, name: string): IRFunction => {
  const attrs: string[] = []
  if (emitter.opts.optimizeAttributes) {
    attrs.push("noundef")
  }
  const params: IRParam[] = []
  params.push(new IRParam("p", "i8*", attrs))
  const fn = new IRFunction(name, params, "void")
  fn.linkage = "internal"
  if (emitter.opts.optimizeAttributes) {
    // As `nish_scope_join`'s callbacks: nothing unwinds, and nothing more is
    // claimed about a function that runs a whole task.
    const group: string[] = []
    group.push("nounwind")
    fn.attrGroup = emitter.module.attrGroupFor(group)
  }
  return fn
}

/**
 * The alignment a context or payload slot's access states: a vector's eight,
 * because its block is aligned to eight and a bare access would claim the
 * vector's sixteen. Every other slot's type asks no more than eight, which an
 * access without one already claims.
 */
const slotAlign = (type: string): string => (type.startsWith("<") ? ", align 8" : "")

/** Field `index` of the payload `%p` points at, loaded as `type`. */
const loadPayload = (
  fn: IRFunction,
  typed: string,
  payloadType: string,
  index: i32,
  type: string
): string => {
  const at = fn.emitValue(
    `getelementptr inbounds ${payloadType}, ${payloadType}* ${typed}, i32 0, i32 ${index}`
  )
  return fn.emitValue(`load ${type}, ${type}* ${at}${slotAlign(type)}`)
}

/**
 * How a value of `type` crosses from one thread's arena to another's
 * (`nish_cross_out` and `nish_cross_in`, runtime/runtime-cross.c): 0 for a
 * string, an element's size for an array of numbers, booleans or enums, and
 * -1 for a scalar, which crosses as it is. The checker admits nothing else
 * across (`crossesByCopy` in parallel.ts).
 */
const crossingSize = (emitter: Emitter, type: i32): i32 => {
  const table = emitter.table
  if (type === T_STRING) {
    return 0
  }
  if (table.isArray(type) && isScalarArgument(table, table.refOf(type))) {
    return elementStride(emitter.program, table, table.refOf(type))
  }
  return -1
}

/** `value`, of LLVM type `type`, through `nish_cross_out(value, size, mark)`. */
const crossOut = (
  emitter: Emitter,
  fn: IRFunction,
  type: string,
  value: string,
  size: i32,
  mark: string
): string => {
  const raw = type === "i8*" ? value : fn.emitValue(`bitcast ${type} ${value} to i8*`)
  const out = fn.emitValue(
    `call i8* ${emitter.useRuntime("nish_cross_out")}(i8* ${raw}, i64 ${size}, i64 ${mark})`
  )
  return type === "i8*" ? out : fn.emitValue(`bitcast i8* ${out} to ${type}`)
}

/**
 * The `esize` of the element the call to `callee` answers inside a map's
 * or a `parallelFrom`'s chunk loop (`mapRange` and `fromRange` in
 * `std/threads.ts`), when the call is to the loop's body and the element is a
 * string or a scalar array; -1 for every other call. The emitter brackets
 * such a call with a mark and `nish_cross_keep`, so the chunk keeps each
 * element and gives back what the body bumped to make it: without the
 * bracket, a body that builds a 2 KB string to answer a short one held all of
 * a chunk's 2 KB strings until the chunk's own release, 2.1 GB over a million
 * elements. A reduce's body (`reduceBlocks`) answers a scalar, so it has none.
 */
export const elementKeepSize = (emitter: Emitter, caller: FunctionSig | null, callee: FunctionSig): i32 => {
  if (caller === null) {
    return -1
  }
  const body = parallelBodyOf(caller)
  const instance = caller.instance
  if (
    parallelRoleOf(caller) !== ParallelKind.Chunk ||
    body === null ||
    body !== callee ||
    instance === null
  ) {
    return -1
  }
  const template = instance.template
  if (template === null || template.sourceName === "reduceBlocks") {
    return -1
  }
  return crossingSize(emitter, instance.typeArgs[instance.typeArgs.length - 1])
}

/** The element a chunk loop's body call answered, `value` of LLVM type `type`, kept as the arena rewinds to `mark`. */
export const keepElement = (
  emitter: Emitter,
  type: string,
  value: string,
  size: i32,
  mark: string
): string => {
  const fn = emitter.fn
  const raw = type === "i8*" ? value : fn.emitValue(`bitcast ${type} ${value} to i8*`)
  const kept = fn.emitValue(
    `call i8* ${emitter.useRuntime("nish_cross_keep")}(i8* ${raw}, i64 ${size}, i64 ${mark})`
  )
  return type === "i8*" ? kept : fn.emitValue(`bitcast i8* ${kept} to ${type}`)
}

/** `value`, of LLVM type `type`, through `nish_cross_in(value, size)`. */
const crossIn = (emitter: Emitter, fn: IRFunction, type: string, value: string, size: i32): string => {
  const raw = type === "i8*" ? value : fn.emitValue(`bitcast ${type} ${value} to i8*`)
  const back = fn.emitValue(`call i8* ${emitter.useRuntime("nish_cross_in")}(i8* ${raw}, i64 ${size})`)
  return type === "i8*" ? back : fn.emitValue(`bitcast i8* ${back} to ${type}`)
}

/**
 * `<spawn>$run`: `entry(arg, captures...)`, its answer into the payload's last
 * field when the scope will store it. It runs on the task's thread.
 */
const taskRun = (
  emitter: Emitter,
  name: string,
  spawn: FunctionSig,
  body: FunctionSig,
  inputs: TaskInputs,
  result: string,
  keeps: boolean
): IRFunction => {
  const fn = taskFunction(emitter, name)
  const payloadType = inputs.payloadType
  const typed = fn.emitValue(`bitcast i8* %p to ${payloadType}*`)
  const operands: string[] = []
  let arg = ""
  if (inputs.args > 0 && inputs.types.length > 0) {
    arg = loadPayload(fn, typed, payloadType, 0, inputs.types[0])
    operands.push(`${inputs.types[0]} ${arg}`)
  }
  let k = inputs.written
  while (k < inputs.types.length) {
    const type = inputs.types[k]
    operands.push(`${type} ${loadPayload(fn, typed, payloadType, k, type)}`)
    k = k + 1
  }
  const call = `call ${result} @${body.name}(${operands.join(", ")})`
  // What the task bumps is rewound once it has answered, on whichever thread
  // ran it, whatever it answers: a worker's arena is also reset by the pool,
  // but the caller's, which runs the lead task and every task it drains, is
  // not (as in `chunkTrampoline`). A task's answer is a scalar or a value
  // that crosses by copy (`taskResultMessage`), so nothing it answers is left
  // pointing into what is rewound.
  const mark = fn.emitValue(`call i64 ${emitter.useRuntime("nish_arena_mark")}()`)
  if (keeps) {
    // A string or an array the task made leaves its arena before the arena
    // is rewound; one that is older than the task, its parent's, does not.
    const size = crossingSize(emitter, body.returnType)
    const answer = fn.emitValue(call)
    const r = size < 0 ? answer : crossOut(emitter, fn, result, answer, size, mark)
    fn.emit(`call void ${emitter.useRuntime("nish_arena_release")}(i64 ${mark})`)
    const at = fn.emitValue(
      `getelementptr inbounds ${payloadType}, ${payloadType}* ${typed}, i32 0, i32 ${inputs.types.length}`
    )
    fn.emit(`store ${result} ${r}, ${result}* ${at}${slotAlign(result)}`)
  } else {
    fn.emit(call) // a task with no destination answers `void` (`voidTaskResultMessage`)
    fn.emit(`call void ${emitter.useRuntime("nish_arena_release")}(i64 ${mark})`)
  }
  countSenders(emitter, fn, spawn, arg, -1) // WP29 P3: it has sent all it will
  fn.emit("ret void")
  return fn
}

/**
 * `<spawn>$finish`: `storeResult(dst, at, r)`, on the thread that opened the
 * scope, after the join; for a task with no destination, nothing.
 */
const taskFinish = (
  emitter: Emitter,
  name: string,
  store: FunctionSig | null,
  payloadType: string,
  types: string[],
  result: string,
  answer: i32
): IRFunction => {
  const fn = taskFunction(emitter, name)
  if (store === null) {
    fn.emit("ret void")
    return fn
  }
  const typed = fn.emitValue(`bitcast i8* %p to ${payloadType}*`)
  const dst = loadPayload(fn, typed, payloadType, 1, types[1])
  const at = loadPayload(fn, typed, payloadType, 2, types[2])
  const loaded = loadPayload(fn, typed, payloadType, types.length, result)
  const size = crossingSize(emitter, answer)
  const r = size < 0 ? loaded : crossIn(emitter, fn, result, loaded, size)
  fn.emit(`call void @${store.name}(${types[1]} ${dst}, ${types[2]} ${at}, ${result} ${r})`)
  fn.emit("ret void")
  return fn
}

// ---- WP29 P3: a lock that owns its data -----------------------------------------------
//
// `using g = m.lock()` calls `Mutex<T>.lock`, whose body this file writes in
// place of `std/threads.ts`'s `return this.guard`:
//
//   %guard = load %struct.MutexGuard$$T*, ... ; the one guard the `Mutex` holds
//   %swap = cmpxchg i32* <guard.word>, i32 0, i32 1 acquire monotonic
//   br i1 <swapped>, label %lock.held, label %lock.wait
// lock.wait:                          ; held by another task: wait, and take it
//   call void @nish_mutex_wait(i32* <guard.word>)
//
// and the release is a release store of 0 into the same word, emitted at every
// exit of the guard's block — its end, a `break` or `continue` that leaves it,
// and a `return` or an `orReturn`, after the value is computed (unlike a
// scope's join, which runs before it), since the value may read through the
// guard. The acquire keeps every guarded access after the swap, and the
// release every one before the store, which is the whole of what the lock has
// to promise; there is nothing to create or destroy, because the word is a
// field of the guard and lives where the `Mutex` does.

/** The guard's lock word, as `field` of its layout, or an internal error when the layout lacks it. */
const lockWord = (emitter: Emitter, info: StructInfo, name: string): FieldInfo => {
  const field = info.field(name)
  if (field === null) {
    process.exit(internalErrorFor(`emitter: \`${info.name}\` has no field \`${name}\``, emitter.opts.json))
  }
  return field
}

/** The body of `Mutex<T>.lock`: the guard, once its word is taken. */
export const emitLockBody = (emitter: Emitter, sig: FunctionSig): void => {
  const mutex = sig.owner
  if (mutex === null) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not a method`, emitter.opts.json))
  }
  const fn = emitter.fn
  const guardField = lockWord(emitter, mutex, "guard")
  const guardInfo = structInfoOf(emitter, guardField.type)
  const guard = loadField(emitter, mutex, "%this", guardField)
  const word = structFieldPointer(emitter, guardInfo, guard, lockWord(emitter, guardInfo, "word"))
  const swap = fn.emitValue(`cmpxchg i32* ${word}, i32 0, i32 1 acquire monotonic`)
  const took = fn.emitValue(`extractvalue { i32, i1 } ${swap}, 1`)
  const wait = fn.newBlock("lock.wait")
  const held = fn.newBlock("lock.held")
  fn.emit(`br i1 ${took}, label %${held.label}, label %${wait.label}`)
  fn.placeBlock(wait)
  fn.emit(`call void ${emitter.useRuntime("nish_mutex_wait")}(i32* ${word})`)
  fn.emit(`br label %${held.label}`)
  fn.placeBlock(held)
  fn.emit(`ret ${emitter.llvm(sig.returnType)} ${guard}`)
}

/**
 * The body of an atomic's method (docs/IR_COOKBOOK.md, "Atomics"): one
 * sequentially consistent instruction at the word's natural alignment. The
 * word is `AtomicI32`'s or `AtomicI64`'s `value` field, or, for an
 * `AtomicI32Array` or `AtomicI64Array`, the element of its `values` the first
 * parameter names, once that index is checked as `a[i]`'s is: the elements
 * are one buffer, so the instruction is on a GEP into it. The source body
 * beside it is Node's.
 */
export const emitAtomicBody = (emitter: Emitter, sig: FunctionSig): void => {
  const owner = sig.owner
  if (owner === null) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not a method`, emitter.opts.json))
  }
  const fn = emitter.fn
  const values = owner.field("values")
  // The parameter the operation's operand is: `paramNames[0]` is `this`, and
  // an array's index comes before the operand.
  let operand = 1
  let ty = ""
  let word = ""
  if (values !== null) {
    operand = 2
    ty = emitter.llvm(emitter.table.refOf(values.type))
    const arr = values.boxed || values.inline() ? "" : loadField(emitter, owner, "%this", values)
    const idx = fn.emitValue(`sext i32 ${paramValue(sig.paramNames[1])} to i64`)
    word = checkedFieldElement(emitter, owner, "%this", values, arr, idx)
  } else {
    const field = lockWord(emitter, owner, "value")
    ty = emitter.llvm(field.type)
    word = structFieldPointer(emitter, owner, "%this", field)
  }
  const align = ty === "i64" ? ", align 8" : ", align 4"
  const op = sig.decl.children[0].text
  const first = sig.paramNames.length > operand ? paramValue(sig.paramNames[operand]) : ""
  if (op === "load") {
    fn.emit(`ret ${ty} ${fn.emitValue(`load atomic ${ty}, ${ty}* ${word} seq_cst${align}`)}`)
  } else if (op === "store") {
    fn.emit(`store atomic ${ty} ${first}, ${ty}* ${word} seq_cst${align}`)
    fn.emit("ret void")
  } else if (op === "compareExchange") {
    const pair = fn.emitValue(
      `cmpxchg ${ty}* ${word}, ${ty} ${first}, ${ty} ${paramValue(sig.paramNames[operand + 1])} seq_cst seq_cst${align}`
    )
    fn.emit(`ret ${ty} ${fn.emitValue(`extractvalue { ${ty}, i1 } ${pair}, 0`)}`)
  } else {
    const rmw = atomicRmwOperation(op)
    if (rmw.length === 0) {
      process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not an atomic operation`, emitter.opts.json))
    }
    fn.emit(`ret ${ty} ${fn.emitValue(`atomicrmw ${rmw} ${ty}* ${word}, ${ty} ${first} seq_cst${align}`)}`)
  }
}

/**
 * The `atomicrmw` operation an atomic's read-modify-write method `name` is, or
 * "" when it is none: the list is closed, so a method added to the class
 * without a lowering is an internal error rather than an instruction LLVM
 * does not have. `min` and `max` are the signed operations, as both widths are.
 */
const atomicRmwOperation = (name: string): string => {
  if (name === "add" || name === "sub" || name === "min" || name === "max") {
    return name
  }
  return name === "exchange" ? "xchg" : ""
}

/**
 * A `using` declarator has just been emitted: its scope is open until the
 * block that declared it ends. The scope's address, as the `i8*` its tasks
 * are filed under, is read once here; every exit of the block is dominated by
 * the declaration, so each join can name the same value. A `using a = arena()`
 * goes on the same stack, as the mark its local holds, a guard as the address
 * of its lock word, and a handle (WP53 H1.2) as the object whose pointer it
 * closes, so that every exit closes the four kinds in the reverse of the order
 * they opened in. What it allocates is the name of a value every exit of the
 * block reads, so it is kept on purpose.
 */
export const openScope = (emitter: Emitter, decl: Node): void => {
  const local = emitter.program.nodeLocals[decl.id]
  if (local === null) {
    process.exit(internalErrorFor("emitter: a `using` declaration with no local recorded", emitter.opts.json))
  }
  const value = loadLocal(emitter, local)
  const init = unwrapParens(decl.children[2])
  const arena = isArenaCall(emitter.program, init)
  const lock = isLockCall(emitter.program, init)
  const handle = openedHandle(emitter.program, emitter.table, init)
  if (lock) {
    const info = structInfoOf(emitter, local.type)
    emitter.openScopes.push(structFieldPointer(emitter, info, value, lockWord(emitter, info, "word")))
  } else if (arena || handle !== null) {
    emitter.openScopes.push(value)
  } else {
    emitter.openScopes.push(emitter.fn.emitValue(`bitcast ${emitter.llvm(local.type)} ${value} to i8*`))
  }
  emitter.openScopeLoops.push(emitter.loops.length)
  emitter.openScopeArenas.push(arena)
  emitter.openScopeLocks.push(lock)
  emitter.openScopeHandles.push(handle)
  emitter.openScopeNullable.push(handle !== null && emitter.table.stripNull(local.type) !== local.type)
  const none: string[] = []
  emitter.openScopeSeals.push(arena || lock || handle !== null ? none : scopeSeals(emitter, decl))
  const scoped: Local | null = arena || lock || handle !== null ? null : local
  emitter.openScopeLocals.push(scoped)
  emitter.openScopeJoined.push(false)
}

/** Whether `call` is `s.join()` on a scope from `nish/threads`. */
export const isScopeJoinCall = (emitter: Emitter, call: Node): boolean => {
  const sig = emitter.program.nodeCallees[call.id]
  return sig !== null && isScopeJoin(sig)
}

/**
 * `s.join()`: the scope's channels sealed and its tasks started and joined
 * here, by `nish_scope_try_join`, whose 0 or positive errno is the `Result`
 * the call answers. The checker made this the one join of the scope, at a
 * statement of its block no exit precedes (`judgeJoins`), so the entry is
 * marked joined and the exits emitted after it, which it dominates, close
 * nothing more of it.
 */
export const emitScopeTryJoin = (emitter: Emitter, call: Node): string => {
  const receiver = unwrapParens(call.children[0].children[0])
  const local = emitter.program.nodeLocals[receiver.id]
  let i = -1
  if (local !== null) {
    let k = emitter.openScopeLocals.length - 1
    while (k >= 0 && i < 0) {
      const open = emitter.openScopeLocals[k]
      if (open !== null && open === local) {
        i = k
      }
      k = k - 1
    }
  }
  if (i < 0 || emitter.openScopeJoined[i]) {
    process.exit(
      internalErrorFor("emitter: a scope's `join()` with no open scope to join", emitter.opts.json)
    )
  }
  for (const state of emitter.openScopeSeals[i]) {
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_channel_count")}(i64* ${state}, i64 -1)`)
  }
  emitter.openScopeJoined[i] = true
  const status = emitter.fn.emitValue(
    `call i32 ${emitter.useRuntime("nish_scope_try_join")}(i8* ${emitter.openScopes[i]})`
  )
  return emitStatusResult(emitter, emitter.typeOf(call), "", status, call)
}

/**
 * WP29 P3: the `state` word of every channel the scope declared by `decl`
 * seals at each exit, read once here: each is a `const` declared before the
 * `using` (C2), so the value dominates every exit, as the scope's does.
 */
const scopeSeals = (emitter: Emitter, decl: Node): string[] => {
  const seals: string[] = []
  for (const record of emitter.program.scopeChannels) {
    if (record.scope === decl) {
      for (const channel of record.channels) {
        const local = emitter.program.nodeLocals[channel.id]
        if (local === null) {
          process.exit(internalErrorFor("emitter: a channel with no local recorded", emitter.opts.json))
        }
        seals.push(channelStateIn(emitter, emitter.fn, local.type, loadLocal(emitter, local)))
      }
    }
  }
  return seals
}

/** Emit `call`, whose result is dropped: a call that yields a value still takes an SSA number. */
const emitDropped = (emitter: Emitter, call: string, result: string): void => {
  if (result === "void") {
    emitter.fn.emit(call)
  } else {
    emitter.fn.emitValue(call)
  }
}

/**
 * WP53 H1.2, WP89 S5a: close what the handle `object` owns, exactly as the
 * disposes of its class and of the handle classes its fields hold do: its
 * owned fields in the reverse of their declaration, a native one by one call
 * of the close its dispose names, behind a test for "none" only when the
 * dispose writes one (§4b shape 2), and a handle-class one by its own closes,
 * behind a `null` test when the field may hold none. `nullable` is whether
 * `object` itself may be `null`. Each field is read here rather than when the
 * `using` opened, because a dispose reads it when it runs.
 */
export const closeHandle = (emitter: Emitter, info: StructInfo, object: string, nullable: boolean): void => {
  let done: IRBlock | null = null
  if (nullable) {
    const open = emitter.fn.newBlock("handle.open")
    const after = emitter.fn.newBlock("handle.none")
    const isNull = emitter.fn.emitValue(`icmp eq ${emitter.llvm(info.type)} ${object}, null`)
    emitter.fn.emit(`br i1 ${isNull}, label %${after.label}, label %${open.label}`)
    emitter.fn.placeBlock(open)
    done = after
  }
  for (let i = info.owned.length - 1; i >= 0; i--) {
    const owned = info.owned[i]
    const field = lockWord(emitter, info, owned.name)
    const value = loadField(emitter, info, object, field)
    const child = owned.child
    const close = owned.close
    if (child !== null) {
      closeHandle(emitter, child, value, owned.tested)
    } else if (close === null) {
      process.exit(
        internalErrorFor(
          `emitter: handle class \`${info.name}\` has no close for \`${owned.name}\``,
          emitter.opts.json
        )
      )
    } else {
      closeNative(emitter, close, field.type, value, owned.tested)
    }
  }
  if (done !== null) {
    emitter.fn.emit(`br label %${done.label}`)
    emitter.fn.placeBlock(done)
  }
}

/** One call of a native field's close on `value`, behind a test for its "none" (`null`, or a `HostHandle`'s `0`) when `tested`. */
const closeNative = (
  emitter: Emitter,
  close: FunctionSig,
  type: i32,
  value: string,
  tested: boolean
): void => {
  const abi = close.resultAbi(emitter.table)
  const param = emitter.llvmAbi(close.paramTypes[0], abi)
  const result = emitter.llvmAbi(close.returnType, abi)
  const call = `call ${result} @${close.name}(${param} ${value})`
  if (!tested) {
    emitDropped(emitter, call, result)
    return
  }
  const open = emitter.fn.newBlock("handle.close")
  const done = emitter.fn.newBlock("handle.closed")
  // A pointer's none is `null`, a `HostHandle`'s, an `i32`, is `0`.
  const llvm = emitter.llvm(type)
  const none = llvm.endsWith("*") || llvm === "ptr" ? "null" : "0"
  const isNone = emitter.fn.emitValue(`icmp eq ${llvm} ${value}, ${none}`)
  emitter.fn.emit(`br i1 ${isNone}, label %${done.label}, label %${open.label}`)
  emitter.fn.placeBlock(open)
  emitDropped(emitter, call, result)
  emitter.fn.emit(`br label %${done.label}`)
  emitter.fn.placeBlock(done)
}

/** Close open entry `i`: join a scope's tasks, release an arena to its mark, give a lock back, or close a handle. */
const closeScope = (emitter: Emitter, i: i32): void => {
  const handle = emitter.openScopeHandles[i]
  if (handle !== null) {
    closeHandle(emitter, handle, emitter.openScopes[i], emitter.openScopeNullable[i])
  } else if (emitter.openScopeLocks[i]) {
    emitter.fn.emit(`store atomic i32 0, i32* ${emitter.openScopes[i]} release, align 4`)
  } else if (emitter.openScopeArenas[i]) {
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_arena_release")}(i64 ${emitter.openScopes[i]})`)
  } else if (!emitter.openScopeJoined[i]) {
    // WP29 P3: the scope's own count on each of its channels goes first, so a
    // channel no task may send on is closed before any task waits on it.
    for (const state of emitter.openScopeSeals[i]) {
      emitter.fn.emit(`call void ${emitter.useRuntime("nish_channel_count")}(i64* ${state}, i64 -1)`)
    }
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_scope_join")}(i8* ${emitter.openScopes[i]})`)
  }
}

/**
 * Close, innermost first, every open entry that `minLoops` or more loops
 * enclosed: 0 for a `return`, which leaves them all, and one more than the
 * target's position for a `break` or `continue`, which leaves the ones
 * opened inside the loop it targets. They stay open for the paths that did
 * not take this exit. A `return` passes `arenas` false: its scopes join
 * before its value is computed, which may read what the tasks stored, and its
 * arenas, locks and handles are given back after (`Emitter.emitScopeExit`),
 * because the value may read what the block allocated, what a guard reaches
 * or what a handle's pointer reads.
 */
export const emitScopeJoins = (emitter: Emitter, minLoops: i32, arenas: boolean): void => {
  let i = emitter.openScopes.length - 1
  while (i >= 0) {
    const later =
      emitter.openScopeArenas[i] || emitter.openScopeLocks[i] || emitter.openScopeHandles[i] !== null
    if (emitter.openScopeLoops[i] >= minLoops && (arenas || !later)) {
      closeScope(emitter, i)
    }
    i = i - 1
  }
}

/**
 * The end of a block that had `count` entries open when it began: the ones
 * it opened close, innermost first, if control reaches the end, and are
 * popped either way.
 */
export const closeBlockScopes = (emitter: Emitter, count: i32): void => {
  if (!emitter.fn.currentBlock().terminated()) {
    let i = emitter.openScopes.length - 1
    while (i >= count) {
      closeScope(emitter, i)
      i = i - 1
    }
  }
  while (emitter.openScopes.length > count) {
    emitter.openScopes.pop()
    emitter.openScopeLoops.pop()
    emitter.openScopeArenas.pop()
    emitter.openScopeLocks.pop()
    emitter.openScopeHandles.pop()
    emitter.openScopeNullable.pop()
    emitter.openScopeSeals.pop()
    emitter.openScopeLocals.pop()
    emitter.openScopeJoined.pop()
  }
}

/**
 * Give back every lock still held and close every handle still open, in one
 * pass, innermost first: a function's exit, after its value
 * (`emitScopeExit`), which may read through a guard or a handle.
 */
export const emitHeldReleases = (emitter: Emitter): void => {
  let i = emitter.openScopes.length - 1
  while (i >= 0) {
    if (emitter.openScopeLocks[i] || emitter.openScopeHandles[i] !== null) {
      closeScope(emitter, i)
    }
    i = i - 1
  }
}

/** Whether a lock is held or a handle open where the emitter stands, which keeps a `return`'s call from being a tail call. */
export const holdsRelease = (emitter: Emitter): boolean => {
  for (const handle of emitter.openScopeHandles) {
    if (handle !== null) {
      return true
    }
  }
  return emitter.openScopeLocks.indexOf(true) >= 0
}

// ---- WP29 P3: a channel of scalars ---------------------------------------------------
//
// A `Channel<T>` object holds an `i64` word, `state`, that the runtime owns
// (runtime/runtime-parallel.c), and every operation passes the word's address.
// A value travels as one `i64` slot, widened from `T` and narrowed back:
//
//   ch.send(x)          call void @nish_channel_send(i64* <state>, i64 <x, widened>)
//   for (const x of ch) chan.recv:  %got = call i32 @nish_channel_receive(i64* <state>, i64* %chan.slot)
//                                   br i1 (%got != 0), label %chan.body, label %chan.end
//                       chan.body:  x = <the slot, narrowed>; the body; br label %chan.recv
//
// What closes a channel is a count the runtime keeps, which starts at one for
// the scope: a `spawn` whose task may send on it adds one before the task is
// filed, the task's `$run` takes it away once the task has returned, and the
// scope's own one is taken away at every exit of its block, just before the
// join — whether or not the join finds a task to run, so a channel whose only
// sender was never spawned closes too. Which tasks may send, and which
// channels a scope seals, the checker records (`Instantiation.channelSenders`,
// `CheckedProgram.scopeChannels`).

/** The address of the `state` word of the `Channel` `receiver` points at, emitted into `fn`. */
const channelStateIn = (emitter: Emitter, fn: IRFunction, type: i32, receiver: string): string => {
  const info = structInfoOf(emitter, type)
  const field = info.field("state")
  if (field === null) {
    process.exit(internalErrorFor(`emitter: \`${info.name}\` has no \`state\``, emitter.opts.json))
  }
  const ty = `%struct.${info.symbol}`
  return fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${receiver}, i32 0, i32 ${field.index}`)
}

/**
 * The `state` word of the channel at `path` from a task's argument `arg` of
 * type `type`: the argument itself for `""`, or its field `path`, read here.
 */
const senderStateIn = (emitter: Emitter, fn: IRFunction, type: i32, arg: string, path: string): string => {
  if (path.length === 0) {
    return channelStateIn(emitter, fn, type, arg)
  }
  const info = structInfoOf(emitter, type)
  const field = info.field(path)
  if (field === null) {
    process.exit(internalErrorFor(`emitter: \`${info.name}\` has no \`${path}\``, emitter.opts.json))
  }
  const ty = `%struct.${info.symbol}`
  const fieldType = emitter.llvm(field.type)
  const at = fn.emitValue(`getelementptr inbounds ${ty}, ${ty}* ${arg}, i32 0, i32 ${field.index}`)
  const channel = fn.emitValue(`load ${fieldType}, ${fieldType}* ${at}`)
  return channelStateIn(emitter, fn, field.type, channel)
}

/** `count` added to the live count of every channel the task given `arg` may send on, emitted into `fn`. */
const countSenders = (
  emitter: Emitter,
  fn: IRFunction,
  spawn: FunctionSig,
  arg: string,
  count: i32
): void => {
  const instance = spawn.instance
  if (instance === null || instance.typeArgs.length === 0) {
    return
  }
  for (const path of instance.channelSenders) {
    const state = senderStateIn(emitter, fn, instance.typeArgs[0], arg, path)
    fn.emit(`call void ${emitter.useRuntime("nish_channel_count")}(i64* ${state}, i64 ${count})`)
  }
}

/** A scalar, or a string's address, of LLVM type `type` widened into a channel's `i64` slot. */
const widenToSlot = (fn: IRFunction, type: string, value: string): string => {
  if (type === "i64") {
    return value
  }
  if (type.endsWith("*")) {
    return fn.emitValue(`ptrtoint ${type} ${value} to i64`)
  }
  if (type === "double") {
    return fn.emitValue(`bitcast double ${value} to i64`)
  }
  if (type === "float") {
    const bits = fn.emitValue(`bitcast float ${value} to i32`)
    return fn.emitValue(`zext i32 ${bits} to i64`)
  }
  return fn.emitValue(`zext ${type} ${value} to i64`)
}

/** A channel's `i64` slot narrowed back to the value of LLVM type `type` it was widened from. */
const narrowFromSlot = (fn: IRFunction, type: string, raw: string): string => {
  if (type === "i64") {
    return raw
  }
  if (type.endsWith("*")) {
    return fn.emitValue(`inttoptr i64 ${raw} to ${type}`)
  }
  if (type === "double") {
    return fn.emitValue(`bitcast i64 ${raw} to double`)
  }
  if (type === "float") {
    const bits = fn.emitValue(`trunc i64 ${raw} to i32`)
    return fn.emitValue(`bitcast i32 ${bits} to float`)
  }
  return fn.emitValue(`trunc i64 ${raw} to ${type}`)
}

/** The body of `Channel<T>.send`: the value, widened, onto the runtime's buffer. */
export const emitChannelSendBody = (emitter: Emitter, sig: FunctionSig): void => {
  const owner = sig.owner
  if (owner === null || sig.paramNames.length !== 2) {
    process.exit(internalErrorFor(`emitter: \`${sig.name}\` is not \`send(x)\``, emitter.opts.json))
  }
  const fn = emitter.fn
  const state = channelStateIn(emitter, fn, owner.type, "%this")
  const type = emitter.llvm(sig.paramTypes[1])
  let value = paramValue(sig.paramNames[1])
  if (sig.paramTypes[1] === T_STRING) {
    // A string crosses by copy: every one sent moves to a malloc'd block the
    // receive copies out of. Asking whether the sender's arena holds it would
    // walk every chunk of that arena on each send, and the arena grows with the
    // sends; a string is immutable, so a copy of a literal is the same string.
    value = fn.emitValue(`call i8* ${emitter.useRuntime("nish_cross_send")}(i8* ${value})`)
  }
  const raw = widenToSlot(fn, type, value)
  fn.emit(`call void ${emitter.useRuntime("nish_channel_send")}(i64* ${state}, i64 ${raw})`)
  fn.emit("ret void")
}

/**
 * `for (const x of ch)` over a `Channel`: a receive at the top of every pass,
 * which waits while the channel is empty and open and ends the loop once it is
 * closed and drained. `continue` receives again and `break` leaves; nothing is
 * left to close on either, or on a `return`, because a loop that stops early
 * leaves the rest where it is.
 */
export const emitChannelWalk = (emitter: Emitter, stmt: Node): void => {
  const decl = stmt.children[0].children[0].children[0]
  const local = emitter.program.nodeLocals[decl.id]
  if (local === null) {
    process.exit(internalErrorFor("emitter: a channel loop with no variable recorded", emitter.opts.json))
  }
  const fn = emitter.fn
  const elem = local.type
  const ty = emitter.llvm(elem)
  const recvBlock = fn.newBlock("chan.recv")
  const bodyBlock = fn.newBlock("chan.body")
  const endBlock = fn.newBlock("chan.end")
  const slot = fn.emitAlloca(`${local.name}.addr`, ty, emitter.align(elem))
  emitter.setSlot(local, slot)
  const debug = emitter.debug
  if (debug !== null) {
    debug.declareLocal(fn, local, slot, decl) // `-g`
  }
  const raw = fn.emitAlloca("chan.slot", "i64", emitter.opts.optimizeAttributes ? 8 : 0)
  const iterable = stmt.children[1]
  const channel = emitter.emitExpression(iterable)
  const state = channelStateIn(emitter, fn, emitter.program.nodeTypes[unwrapParens(iterable).id], channel)
  fn.emit(`br label %${recvBlock.label}`)

  fn.placeBlock(recvBlock)
  const got = fn.emitValue(
    `call i32 ${emitter.useRuntime("nish_channel_receive")}(i64* ${state}, i64* ${raw})`
  )
  const more = fn.emitValue(`icmp ne i32 ${got}, 0`)
  fn.emit(`br i1 ${more}, label %${bodyBlock.label}, label %${endBlock.label}`)

  fn.placeBlock(bodyBlock)
  const bits = fn.emitValue(`load i64, i64* ${raw}${emitter.align8()}`)
  let value = narrowFromSlot(fn, ty, bits)
  if (elem === T_STRING) {
    value = crossIn(emitter, fn, ty, value, 0) // into this thread's arena, and the block freed
  }
  fn.emit(`store ${ty} ${value}, ${ty}* ${slot}${emitter.alignSuffix(elem)}`)
  emitter.loops.push(new LoopTarget(endBlock, recvBlock))
  emitter.emitStatement(stmt.children[2])
  emitter.loops.pop()
  if (!fn.currentBlock().terminated()) {
    fn.emit(`br label %${recvBlock.label}`)
  }

  fn.placeBlock(endBlock)
}
