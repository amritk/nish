// The pieces of a WP51 dispatcher (`src/features/fnrefs/places.ts`) that its body, a
// `switch` of direct calls built as source, cannot say itself
// (docs/wp51-function-references.md §2.3, §6), and the table a wide set is
// lowered to (WP93 S2).

import { abiExtension, Emitter, foreignExtended } from "../../codegen/emit"
import { emitPanicTail } from "../../codegen/builtins"
import { IRBlock, IRFunction, paramValue } from "../../codegen/ir"
import { Node } from "../../syntax/nodes"
import { unwrapParens } from "../../codegen/util"
import { CaptureSlot, capturesOf } from "../parallel/parallel"
import { FunctionSig } from "../../checker/program"
import { T_VOID, CallAbi } from "../../checker/types"
import { isWasmBuild } from "../../checker/visibility"

/** The message a debug build panics with when a tag is outside its dispatcher's set. */
const outsideSetMessage: string = "function reference holds a function outside its place's set"

/**
 * The debug profile's check on a dispatcher's entry: the tag `%$t` is one of
 * its members'. Tags are numbered per signature, not per set, so the check is
 * membership, a `switch` over the members' tags, rather than a range. A set of
 * one is a single compare. The speed profile emits nothing: the place pass
 * proves every tag a place can hold is in its set.
 */
export const emitTagCheck = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  const fail = fn.newBlock("ref.outside")
  const ok = fn.newBlock("ref.inside")
  if (sig.refMembers.length === 1) {
    const inside = fn.emitValue(`icmp eq i32 %$t, ${sig.refMembers[0].refTag}`)
    fn.emit(`br i1 ${inside}, label %${ok.label}, label %${fail.label}`)
  } else {
    const cases: string[] = []
    for (const member of sig.refMembers) {
      cases.push(`i32 ${member.refTag}, label %${ok.label}`)
    }
    fn.emit(`switch i32 %$t, label %${fail.label} [ ${cases.join(" ")} ]`)
  }
  fn.placeBlock(fail)
  emitPanicTail(emitter, emitter.stringConstant(outsideSetMessage))
  fn.placeBlock(ok)
}

/**
 * The body of a dispatcher whose set is empty: no store reaches its place, so
 * no call through it can run, and a call that does traps (§2.3).
 */
export const emitEmptyDispatcher = (emitter: Emitter): void => {
  emitter.declare("declare void @llvm.trap()")
  emitter.fn.emit("call void @llvm.trap()")
  emitter.fn.emit("unreachable")
}

/**
 * WP93 S2: a dispatcher whose set passes `WIDE_SET` loads its member from a
 * table rather than branching on a `switch` of them: on a tag stream a
 * branch predictor cannot learn, the switch's jump table pays two
 * mispredictions where the table's call pays one (docs/wp93-closures.md, S2).
 * The body is emitted as a `switch` first and rewritten here, so the checked
 * body, its escape facts and the debug profile's `emitTagCheck` are the
 * switch's. The table is indexed by the tag itself, masked to the table's
 * power-of-two size, and every slot no member's tag names holds the switch's
 * `default`, the last member: any `i32` reaches a real member, a forged tag
 * included. On wasm32 the call is a `call_indirect` through the set's own
 * constant segment of table indices. A dispatcher whose arms do anything but
 * forward its arguments to one member keeps its `switch`.
 */
export const lowerWideDispatcher = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  let at = -1
  let b = 0
  while (b < fn.blocks.length) {
    const block = fn.blocks[b]
    const n = block.instructions.length
    if (n > 0 && block.instructions[n - 1].startsWith("switch i32 %$t, label %sw.")) {
      at = b
    }
    b = b + 1
  }
  if (at < 0) {
    return
  }
  const head = fn.blocks[at]
  const switchText = head.instructions[head.instructions.length - 1]
  const dbg = dbgSuffix(switchText)
  const labels: string[] = []
  const tags: i32[] = []
  labels.push(labelAfter(switchText, switchText.indexOf("label %") + 7))
  tags.push(-1)
  let from = switchText.indexOf("[")
  while (from >= 0) {
    const tagAt = switchText.indexOf("i32 ", from)
    if (tagAt < 0) {
      break
    }
    const comma = switchText.indexOf(", label %", tagAt)
    if (comma < 0) {
      return
    }
    tags.push(parseInt(switchText.slice(tagAt + 4, comma)))
    labels.push(labelAfter(switchText, comma + 9))
    from = comma + 9
  }
  // Every parameter but the first, the tag, as the arms pass them on.
  const shown = fn.params.map((param) => `${param.type} ${paramValue(param.name)}`)
  const forwarded = `(${shown.join(", ").slice(shown[0].length + 2)})`
  // Each arm's `tail call i32 @t3`; every one must share the first's call head.
  const callees = labels.map((label) => forwardedCallee(fn, label, forwarded))
  const first = callees[0]
  const headLength = first.indexOf("@")
  if (headLength < 0) {
    return
  }
  const callHead = first.slice(0, headLength)
  for (const callee of callees) {
    if (callee.indexOf("@") !== headLength || !callee.startsWith(callHead)) {
      return
    }
  }
  const symbols = callees.map((callee) => callee.slice(headLength))
  // The `default` member's tag is in no `case`, so the size covers the set's.
  let maxTag = 0
  for (const member of sig.refMembers) {
    if (member.refTag > maxTag) {
      maxTag = member.refTag
    }
  }
  let size = 1
  while (size <= maxTag) {
    size = size * 2
  }
  const types: string[] = []
  let p = 1
  while (p < fn.params.length) {
    types.push(fn.params[p].type)
    p = p + 1
  }
  const pointer = `${fn.returnType} (${types.join(", ")})*`
  const slots: string[] = []
  let slot = 0
  while (slot < size) {
    let symbol = symbols[0]
    let k = 1
    while (k < tags.length && k < symbols.length) {
      if (tags[k] === slot) {
        symbol = symbols[k]
      }
      k = k + 1
    }
    slots.push(`${pointer} ${symbol}`)
    slot = slot + 1
  }
  const tableType = `[${size} x ${pointer}]`
  const global = `@${fn.name}.tab`
  emitter.declareGlobal(`${global} = internal unnamed_addr constant ${tableType} [${slots.join(", ")}]`)
  head.instructions.pop()
  head.instructions.push(`%tab.i = and i32 %$t, ${size - 1}${dbg}`)
  head.instructions.push(`%tab.x = zext i32 %tab.i to i64${dbg}`)
  head.instructions.push(
    `%tab.p = getelementptr inbounds ${tableType}, ${tableType}* ${global}, i64 0, i64 %tab.x${dbg}`
  )
  head.instructions.push(`%tab.f = load ${pointer}, ${pointer}* %tab.p${dbg}`)
  if (fn.returnType === "void") {
    head.instructions.push(`${callHead}%tab.f${forwarded}${dbg}`)
    head.instructions.push(`ret void${dbg}`)
  } else {
    head.instructions.push(`%tab.r = ${callHead}%tab.f${forwarded}${dbg}`)
    head.instructions.push(`ret ${fn.returnType} %tab.r${dbg}`)
  }
  const kept: IRBlock[] = []
  for (const block of fn.blocks) {
    if (labels.indexOf(block.label) < 0) {
      kept.push(block)
    }
  }
  fn.blocks = kept
  fn.current = head
}

/** The `, !dbg !N` an instruction ends with under `-g`, or the empty string. */
const dbgSuffix = (instr: string): string => {
  const at = instr.indexOf(", !dbg ")
  return at < 0 ? "" : instr.slice(at)
}

/** The block label that starts at `from` in a `switch`, up to the space, comma or newline after it. */
const labelAfter = (text: string, from: i32): string => {
  let end = from
  while (end >= 0 && end < text.length) {
    const c = text.charCodeAt(end)
    if (c === 32 || c === 44 || c === 10) {
      break
    }
    end = end + 1
  }
  return text.slice(from, end)
}

/**
 * The call head and callee (`tail call i32 @t3`) of the block `label` when
 * all it does is pass `forwarded`, the dispatcher's own arguments, to one
 * function and return what it answers; otherwise the empty string.
 */
const forwardedCallee = (fn: IRFunction, label: string, forwarded: string): string => {
  for (const block of fn.blocks) {
    if (block.label !== label) {
      continue
    }
    if (block.instructions.length !== 2) {
      return ""
    }
    const call = withoutDbg(block.instructions[0])
    const ret = withoutDbg(block.instructions[1])
    let body = call
    if (fn.returnType === "void") {
      if (ret !== "ret void") {
        return ""
      }
    } else {
      const eq = call.indexOf(" = ")
      if (eq < 0 || ret !== `ret ${fn.returnType} ${call.slice(0, eq)}`) {
        return ""
      }
      body = call.slice(eq + 3)
    }
    const at = body.indexOf("@")
    if (at < 0 || !(body.startsWith("tail call ") || body.startsWith("call "))) {
      return ""
    }
    if (!body.slice(0, at).endsWith(`${fn.returnType} `)) {
      return ""
    }
    const open = body.indexOf("(", at)
    if (open < 0 || body.slice(open) !== forwarded) {
      return ""
    }
    return body.slice(0, open)
  }
  return ""
}

/** `instr` without the `, !dbg !N` it ends with under `-g`. */
const withoutDbg = (instr: string): string => {
  const at = instr.indexOf(", !dbg ")
  return at < 0 ? instr : instr.slice(0, at)
}

/**
 * The function a `declare function`'s callback argument names (WP66 S6), as
 * the checker recorded it (`checkCallbackArgument`), or null for any other
 * argument. An instantiation's body shares its nodes with every other
 * instantiation of its template, so the record is the one made over the side
 * tables this body is emitted from.
 */
export const callbackOf = (emitter: Emitter, arg: Node): FunctionSig | null => {
  const bare = unwrapParens(arg)
  const { callbackArgs: args, callbackFns: fns, callbackTables: tables } = emitter.program
  for (let i = 0; i < args.length && i < fns.length && i < tables.length; i = i + 1) {
    if (args[i].id === bare.id && tables[i] === emitter.program.nodeCallees) {
      return fns[i]
    }
  }
  return null
}

/** The message a callback panics with when C calls it on another thread. */
const otherThreadMessage = (sig: FunctionSig): string =>
  `C called the callback \`${sig.decl.children[0].text}\` on a thread other than the one that registered it`

/** The message a callback panics with when C calls it after its registering call returned. */
const afterReturnMessage = (sig: FunctionSig): string =>
  `C called the callback \`${sig.decl.children[0].text}\` after the call that registered it returned`

/**
 * The address C is given for `sig` (WP66 S6, docs/wp66-c-headers.md §S6): a
 * C-ABI entry that checks the two rules a callback keeps and then makes the
 * direct call. `@<name>.cb.depth`, one per thread, counts the registering
 * calls this thread is inside; a call with it zero is refused, and
 * `@<name>.cb.live`, one per process, tells which rule it broke: non-zero
 * means another thread is inside one, so this call came from the wrong
 * thread; zero means none is, so it came after the call returned. A panic
 * in the callback is `nish_panic`, which exits and never unwinds into C. The
 * entry and both counters are `linkonce_odr`, so every module that registers
 * the same function shares one of each.
 */
export const callbackEntry = (emitter: Emitter, sig: FunctionSig): string => {
  const name = sig.name
  const tls = isWasmBuild(emitter.opts) ? "" : "thread_local(initialexec) "
  emitter.module.addGlobal(`@${name}.cb.depth = linkonce_odr hidden ${tls}global i32 0, align 4`)
  emitter.module.addGlobal(`@${name}.cb.live = linkonce_odr hidden global i32 0, align 4`)
  const abi = sig.resultAbi(emitter.table)
  const params: string[] = []
  const args: string[] = []
  for (let i = 0; i < sig.paramTypes.length; i = i + 1) {
    const inner = emitter.llvmAbi(sig.paramTypes[i], abi)
    // Not `foreignExtended`: a call to it leaves its string behind on every
    // pass of this loop, and `abiExtension` answers a literal.
    const host = emitter.llvmAbi(sig.paramTypes[i], CallAbi.Host)
    const extension = emitter.cExtends ? abiExtension(host, sig.paramTypes[i]) : ""
    params.push(`${host}${extension} %p${i}`)
    args.push(`${inner} %p${i}`)
  }
  const result = emitter.llvmAbi(sig.returnType, abi)
  const panic = emitter.useRuntime("nish_panic")
  const thread = emitter.stringConstant(otherThreadMessage(sig))
  const after = emitter.stringConstant(afterReturnMessage(sig))
  const call = `tail call ${result} @${name}(${args.join(", ")})`
  const answer = sig.returnType === T_VOID ? `  ${call}\n  ret void` : `  %r = ${call}\n  ret ${result} %r`
  const lines: string[] = [
    `define linkonce_odr hidden ${foreignExtended(emitter.llvmAbi(sig.returnType, CallAbi.Host), sig.returnType, true)} @${name}.cb.entry(${params.join(", ")}) {`,
    "entry:",
    `  %depth = load i32, i32* @${name}.cb.depth, align 4`,
    "  %inside = icmp ne i32 %depth, 0",
    "  br i1 %inside, label %call, label %refuse",
    "call:",
    answer,
    "refuse:",
    `  %live = load atomic i32, i32* @${name}.cb.live monotonic, align 4`,
    "  %elsewhere = icmp ne i32 %live, 0",
    "  br i1 %elsewhere, label %thread, label %after",
    "thread:",
    `  call void ${panic}(i8* ${thread})`,
    "  unreachable",
    "after:",
    `  call void ${panic}(i8* ${after})`,
    "  unreachable",
    "}",
  ]
  emitter.module.addRawDefinition(lines.join("\n"))
  return `@${name}.cb.entry`
}

/**
 * Moves the counters `callbackEntry` reads by `delta` for each of `sigs`, the
 * callbacks one call registers: +1 before the call, -1 after it returns.
 */
export const countCallbacks = (emitter: Emitter, sigs: FunctionSig[], delta: i32): void => {
  const fn = emitter.fn
  for (const sig of sigs) {
    const depth = `@${sig.name}.cb.depth`
    const was = fn.emitValue(`load i32, i32* ${depth}, align 4`)
    const now = fn.emitValue(`add i32 ${was}, ${delta}`)
    fn.emit(`store i32 ${now}, i32* ${depth}, align 4`)
    fn.emitValue(`atomicrmw add i32* @${sig.name}.cb.live, i32 ${delta} monotonic`)
  }
}

// ---- Closures (WP93 S4) ----------------------------------------------------------------------
//
// A reference type that some capturing arrow is stored as has a width, the
// most captures any of them reads (`TypeTable.fnRefWidth`), and its value is
// `{ i32 tag, [W x i64] slots }` rather than the bare tag. Each capture takes
// one slot, widened to `i64` on the way in and narrowed back on the way out:
// the checker admits only captures whose LLVM type is an integer of 64 bits or
// fewer, a `float`, a `double` or a pointer (`closureSlotFits` in `fnrefs.ts`).

/** The name of a closure dispatcher's first parameter, its tag and environment together. */
export const DISPATCH_ENV: string = "$env"

/** `value` of LLVM type `llvm`, widened to the `i64` a slot holds. */
const intoSlot = (emitter: Emitter, value: string, llvm: string): string => {
  const fn = emitter.fn
  if (llvm === "i64") {
    return value
  }
  if (llvm === "double") {
    return fn.emitValue(`bitcast double ${value} to i64`)
  }
  if (llvm === "float") {
    const bits = fn.emitValue(`bitcast float ${value} to i32`)
    return fn.emitValue(`zext i32 ${bits} to i64`)
  }
  if (llvm.endsWith("*")) {
    return fn.emitValue(`ptrtoint ${llvm} ${value} to i64`)
  }
  return fn.emitValue(`zext ${llvm} ${value} to i64`)
}

/** A slot's `i64` `raw`, narrowed back to the LLVM type `llvm` it was stored from. */
const outOfSlot = (emitter: Emitter, raw: string, llvm: string): string => {
  const fn = emitter.fn
  if (llvm === "i64") {
    return raw
  }
  if (llvm === "double") {
    return fn.emitValue(`bitcast i64 ${raw} to double`)
  }
  if (llvm === "float") {
    const bits = fn.emitValue(`trunc i64 ${raw} to i32`)
    return fn.emitValue(`bitcast i32 ${bits} to float`)
  }
  if (llvm.endsWith("*")) {
    return fn.emitValue(`inttoptr i64 ${raw} to ${llvm}`)
  }
  return fn.emitValue(`trunc i64 ${raw} to ${llvm}`)
}

/** Capture `slot.index` of a closure `env` of reference type `type`, as its own type. */
export const closureSlotValue = (emitter: Emitter, type: i32, env: string, slot: CaptureSlot): string => {
  const raw = emitter.fn.emitValue(`extractvalue ${emitter.llvm(type)} ${env}, 1, ${slot.index}`)
  return outOfSlot(emitter, raw, emitter.llvm(slot.type()))
}

/** The constant value of reference type `type` that holds tag `tag` and no captures. */
export const closureConstant = (emitter: Emitter, type: i32, tag: i32): string => {
  const width = emitter.table.fnRefWidth(type)
  return `{ i32 ${tag}, [${width} x i64] zeroinitializer }`
}

/**
 * The value of reference type `type` for `member`, written in the function
 * being emitted: its tag and each capture's current value (`captureValue`).
 * A member without captures is a constant.
 */
export const closureValue = (emitter: Emitter, type: i32, member: FunctionSig): string => {
  if (member.captures.length === 0) {
    return closureConstant(emitter, type, member.refTag)
  }
  const ty = emitter.llvm(type)
  let value = emitter.fn.emitValue(`insertvalue ${ty} zeroinitializer, i32 ${member.refTag}, 0`)
  for (const slot of capturesOf(member)) {
    const raw = intoSlot(emitter, emitter.captureValue(slot), emitter.llvm(slot.type()))
    value = emitter.fn.emitValue(`insertvalue ${ty} ${value}, i64 ${raw}, 1, ${slot.index}`)
  }
  return value
}

/** The tag of `value`, of reference type `type`: the value itself unless the type holds closures. */
export const referenceTag = (emitter: Emitter, type: i32, value: string): string =>
  emitter.table.fnRefWidth(type) > 0
    ? emitter.fn.emitValue(`extractvalue ${emitter.llvm(type)} ${value}, 0`)
    : value
