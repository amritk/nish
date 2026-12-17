// The pieces of a WP51 dispatcher (`src/fnref-places.ts`) that its body, a
// `switch` of direct calls built as source, cannot say itself
// (docs/wp51-function-references.md §2.3, §6), and the table a wide set is
// lowered to (WP93 S2).

import { Emitter } from "./emit"
import { emitPanicTail } from "./emit-builtins"
import { IRBlock, IRFunction, paramValue } from "./ir"
import { FunctionSig } from "./program"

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
