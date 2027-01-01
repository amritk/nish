// What a `Dyn<I>` lowers to that its dispatcher's body, built as source,
// cannot say itself (docs/wp60-dyn-dispatch.md §2.2, §2.3): the value is
// `{ i32 tag, I* object }`, made where a class converts to it and taken apart
// where a dispatcher reads its tag or hands its object to a member.

import { Emitter } from "../../codegen/emit"
import { emitPanicTail } from "../../codegen/builtins"
import { paramValue } from "../../codegen/ir"
import { FunctionSig } from "../../checker/program"

/** Bits of address below a stored tag on a 64-bit target: no user address of x86_64 or aarch64 reaches bit 48. */
const TAG_SHIFT: i32 = 48
/** The mask `llvm.ptrmask` keeps the address with: 2^48 - 1. */
const ADDRESS_MASK: string = "281474976710655"
/** wasm32 has no address bits to spare above, so its tag sits in the three that an 8-byte aligned object leaves 0. */
const WASM_TAG_MASK: i32 = 7

const MISPLACED_MESSAGE: string = "an object stored as a `Dyn` has an address its tag would overlap"

/** The message a debug build panics with when a tag is outside its dispatcher's set. */
const outsideSetMessage = (shown: string): string => `a \`${shown}\` holds a class outside its place's set`

/**
 * The conversion the checker recorded at a node, `from` to `to`, of the value
 * `value`. A class entering `Dyn<I>` is tagged with its place in `I`'s member
 * list; a `Dyn<I>` read as `I`, or as one member inside its dispatcher's arm,
 * is its object.
 */
export const emitDynConversion = (emitter: Emitter, value: string, from: i32, to: i32): string => {
  const { table, fn } = emitter
  const iface = table.dynInterface(table.isDyn(to) ? to : from)
  const sole = table.dynSole(iface)
  if (table.isDyn(to)) {
    if (sole >= 0) {
      return value
    }
    const ty = emitter.llvm(to)
    const tag = table.dynMembersOf(iface).indexOf(from) + 1
    const object = fn.emitValue(`bitcast ${emitter.llvm(from)} ${value} to ${emitter.llvm(iface)}`)
    const tagged = fn.emitValue(`insertvalue ${ty} undef, i32 ${tag}, 0`)
    return fn.emitValue(`insertvalue ${ty} ${tagged}, ${emitter.llvm(iface)} ${object}, 1`)
  }
  if (sole >= 0) {
    // The member's own pointer: read as `I` or as the member itself.
    return to === sole ? value : fn.emitValue(`bitcast ${emitter.llvm(from)} ${value} to ${emitter.llvm(to)}`)
  }
  const object = fn.emitValue(`extractvalue ${emitter.llvm(from)} ${value}, 1`)
  if (iface === to) {
    return object
  }
  return fn.emitValue(`bitcast ${emitter.llvm(iface)} ${object} to ${emitter.llvm(to)}`)
}

/** The tag of the `Dyn<I>` value `value` of type `type`, which a dispatcher and `===` read. */
export const emitDynTag = (emitter: Emitter, value: string, type: i32): string =>
  emitter.fn.emitValue(`extractvalue ${emitter.llvm(type)} ${value}, 0`)

/** The debug profile's check before a tag is joined to `raw`: the bits it takes are 0 in the address. */
const emitAddressCheck = (emitter: Emitter, raw: string): void => {
  const fn = emitter.fn
  const wasm = emitter.pointerBytes() === 4
  const word = wasm ? "i32" : "i64"
  const address = fn.emitValue(`ptrtoint i8* ${raw} to ${word}`)
  const taken = wasm
    ? fn.emitValue(`and i32 ${address}, ${WASM_TAG_MASK}`)
    : fn.emitValue(`lshr i64 ${address}, ${TAG_SHIFT}`)
  const clear = fn.emitValue(`icmp eq ${word} ${taken}, 0`)
  const fail = fn.newBlock("dyn.misplaced")
  const ok = fn.newBlock("dyn.placed")
  fn.emit(`br i1 ${clear}, label %${ok.label}, label %${fail.label}`)
  fn.placeBlock(fail)
  emitPanicTail(emitter, emitter.stringConstant(MISPLACED_MESSAGE))
  fn.placeBlock(ok)
}

/**
 * The one word a `Dyn<I>` is in memory (docs/wp60-dyn-dispatch.md §2.3), made
 * from its register form `value`: the object's address with the tag above it
 * (below it on wasm32). A `getelementptr` without `inbounds` adds the tag, so
 * the word keeps the object's provenance. A set of one is tagged 1 like any
 * other, so the word reads the same whatever the program's set is.
 */
export const emitDynWord = (emitter: Emitter, value: string, type: i32): string => {
  const { table, fn } = emitter
  const iface = table.dynInterface(type)
  const sole = table.dynSole(iface)
  const object = sole >= 0 ? value : fn.emitValue(`extractvalue ${emitter.llvm(type)} ${value}, 1`)
  const raw = fn.emitValue(`bitcast ${emitter.llvm(sole >= 0 ? sole : iface)} ${object} to i8*`)
  if (emitter.opts.profile === "debug") {
    emitAddressCheck(emitter, raw)
  }
  const tag = sole >= 0 ? "1" : emitDynTag(emitter, value, type)
  if (emitter.pointerBytes() === 4) {
    return fn.emitValue(`getelementptr i8, i8* ${raw}, i32 ${tag}`)
  }
  const wide = fn.emitValue(`zext i32 ${tag} to i64`)
  const high = fn.emitValue(`shl i64 ${wide}, ${TAG_SHIFT}`)
  return fn.emitValue(`getelementptr i8, i8* ${raw}, i64 ${high}`)
}

/**
 * The register form of the stored word `word`. `llvm.ptrmask` takes the tag
 * off and keeps the provenance, which an `and` between `ptrtoint` and
 * `inttoptr` would lose.
 */
export const emitDynUnword = (emitter: Emitter, word: string, type: i32): string => {
  const { table, fn } = emitter
  const iface = table.dynInterface(type)
  const sole = table.dynSole(iface)
  const wasm = emitter.pointerBytes() === 4
  const int = wasm ? "i32" : "i64"
  emitter.declare(`declare i8* @llvm.ptrmask.p0i8.${int}(i8*, ${int})`)
  const raw = fn.emitValue(
    `call i8* @llvm.ptrmask.p0i8.${int}(i8* ${word}, ${int} ${wasm ? `${-1 - WASM_TAG_MASK}` : ADDRESS_MASK})`
  )
  const object = fn.emitValue(`bitcast i8* ${raw} to ${emitter.llvm(sole >= 0 ? sole : iface)}`)
  if (sole >= 0) {
    return object
  }
  const bits = fn.emitValue(`ptrtoint i8* ${word} to ${int}`)
  let tag = ""
  if (wasm) {
    tag = fn.emitValue(`and i32 ${bits}, ${WASM_TAG_MASK}`)
  } else {
    const high = fn.emitValue(`lshr i64 ${bits}, ${TAG_SHIFT}`)
    tag = fn.emitValue(`trunc i64 ${high} to i32`)
  }
  const ty = emitter.llvm(type)
  const tagged = fn.emitValue(`insertvalue ${ty} undef, i32 ${tag}, 0`)
  return fn.emitValue(`insertvalue ${ty} ${tagged}, ${emitter.llvm(iface)} ${object}, 1`)
}

/**
 * `a === b` on two `Dyn<I>`: one object, so the pointers and the tags must
 * both agree. The tag is not implied by the pointer: two instances of classes
 * without fields may share an address, and `a` and `b` would then call
 * different classes' methods. With one member the value is already that
 * member's pointer.
 */
export const emitDynEquality = (
  emitter: Emitter,
  type: i32,
  lhs: string,
  rhs: string,
  negate: boolean
): string => {
  const op = negate ? "ne" : "eq"
  const iface = emitter.table.dynInterface(type)
  if (emitter.table.dynSole(iface) >= 0) {
    return emitter.fn.emitValue(`icmp ${op} ${emitter.llvm(type)} ${lhs}, ${rhs}`)
  }
  const left = emitter.fn.emitValue(`extractvalue ${emitter.llvm(type)} ${lhs}, 1`)
  const right = emitter.fn.emitValue(`extractvalue ${emitter.llvm(type)} ${rhs}, 1`)
  const ptr = emitter.llvm(iface)
  const object = emitter.fn.emitValue(`icmp ${op} ${ptr} ${left}, ${right}`)
  const leftTag = emitDynTag(emitter, lhs, type)
  const tag = emitter.fn.emitValue(`icmp ${op} i32 ${leftTag}, ${emitDynTag(emitter, rhs, type)}`)
  return emitter.fn.emitValue(`${negate ? "or" : "and"} i1 ${object}, ${tag}`)
}

/**
 * The debug profile's check on a `Dyn<I>` dispatcher's entry: its value's
 * tag is one of its members'. The speed profile emits nothing: every tag is
 * made by a conversion the checker recorded into the same member list.
 */
export const emitDynTagCheck = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  const type = sig.paramTypes[0]
  const tag = emitDynTag(emitter, paramValue(sig.paramNames[0]), type)
  const fail = fn.newBlock("dyn.outside")
  const ok = fn.newBlock("dyn.inside")
  const cases = sig.dynTags.map((member) => `i32 ${member}, label %${ok.label}`)
  fn.emit(`switch i32 ${tag}, label %${fail.label} [ ${cases.join(" ")} ]`)
  fn.placeBlock(fail)
  emitPanicTail(emitter, emitter.stringConstant(outsideSetMessage(emitter.table.plainTypeName(type))))
  fn.placeBlock(ok)
}
