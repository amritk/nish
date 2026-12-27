// The NUL test of a `string` argument to C, done once per loop
// (docs/wp27-ffi.md §8c).
//
// `for (...) { cFunction(s) }` hands C the same string on every pass, and a
// string's bytes never change, so one passed test answers for the rest of the
// loop. Each such string gets an `i1` slot, cleared before the loop and set
// when a test passes; a pass that finds it set skips the test. The
// first pass that reaches the call still tests, so a string with a NUL panics
// where it did, and a loop that never reaches the call never tests.

import { hostFunction } from "../analysis/attributes"
import { unwrapBoundsParens } from "../analysis/bounds"
import { Local, sourceLocal } from "../checker/symbols"
import { T_STRING } from "../checker/types"
import { Node, NodeKind } from "../syntax/nodes"
import { Emitter } from "./emit"
import { foreignStringIsNulFree } from "./strings"
import { isAssignmentOperator } from "./util"

/** A string local an open loop never assigns, and the slot that says its NUL test passed in this run of the loop. */
export class CheckedString {
  local: Local
  slot: string

  constructor(local: Local, slot: string) {
    this.local = local
    this.slot = slot
  }
}

/** The slot of `arg` when it names a local an open loop keeps one for, and `""` otherwise. */
export const checkedStringSlot = (emitter: Emitter, arg: Node): string => {
  const local = emitter.program.nodeLocals[unwrapBoundsParens(arg).id]
  if (local === null) {
    return ""
  }
  for (const checked of emitter.checkedStrings) {
    if (checked.local === local) {
      return checked.slot
    }
  }
  return ""
}

/**
 * The string locals `node` hands to a `declare function` with a NUL test,
 * passing over what is emitted as a function of its own. A `string | null`
 * argument is left out: `null` takes no test, so its slot would say nothing.
 */
const testedStrings = (emitter: Emitter, node: Node, out: Local[]): void => {
  if (node.kind === NodeKind.Arrow || node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Class) {
    return
  }
  if (node.kind === NodeKind.Call) {
    const callee = emitter.program.nodeCallees[node.id]
    if (callee !== null && callee.foreign() && !hostFunction(callee)) {
      for (const arg of node.children[1].children) {
        const inner = unwrapBoundsParens(arg)
        const local = emitter.program.nodeLocals[inner.id]
        if (
          inner.kind === NodeKind.Ident &&
          local !== null &&
          out.indexOf(local) < 0 &&
          emitter.typeOf(inner) === T_STRING &&
          !foreignStringIsNulFree(emitter.program, inner)
        ) {
          out.push(local)
        }
      }
    }
  }
  for (const child of node.children) {
    testedStrings(emitter, child, out)
  }
}

/** Whether `node` names `local`, itself or as an arrow's capture of it. */
const mentionsStringLocal = (emitter: Emitter, node: Node, local: Local): boolean => {
  const named = sourceLocal(emitter.program.nodeLocals[node.id])
  if (named !== null && named === local) {
    return true
  }
  return node.children.some((child) => mentionsStringLocal(emitter, child, local))
}

/**
 * Whether `node` declares `local` or may assign it, so that two passes of the
 * loop can see two strings. A declaration's local sits on the declaration, or
 * on each name of its pattern.
 */
const rebinds = (emitter: Emitter, node: Node, local: Local): boolean => {
  const declared = emitter.program.nodeLocals[node.id]
  if (node.kind === NodeKind.VarDecl && declared !== null && declared === local) {
    return true
  }
  const binds =
    node.kind === NodeKind.VarDecl || (node.kind === NodeKind.Binary && isAssignmentOperator(node.text))
  if (binds && mentionsStringLocal(emitter, node.children[0], local)) {
    return true
  }
  return node.children.some((child) => rebinds(emitter, child, local))
}

/**
 * Open the slots of `loop`, called before anything of it is emitted, and answer
 * how many were open before, which `closeCheckedStrings` takes. A string an
 * enclosing loop has a slot for keeps that one.
 */
export const openCheckedStrings = (emitter: Emitter, loop: Node): i32 => {
  const open = emitter.checkedStrings.length
  if (!emitter.opts.optimizeAttributes) {
    return open
  }
  const tested: Local[] = []
  testedStrings(emitter, loop, tested)
  for (const local of tested) {
    let held = false
    for (const checked of emitter.checkedStrings) {
      held = held || checked.local === local
    }
    if (held || rebinds(emitter, loop, local)) {
      continue
    }
    const slot = emitter.fn.emitAlloca("ffi.checked", "i1", 1)
    emitter.fn.emit(`store i1 false, i1* ${slot}, align 1`)
    emitter.checkedStrings.push(new CheckedString(local, slot))
  }
  return open
}

/** Close the slots opened since `open`, the answer of the loop's `openCheckedStrings`. */
export const closeCheckedStrings = (emitter: Emitter, open: i32): void => {
  while (emitter.checkedStrings.length > open) {
    emitter.checkedStrings.pop()
  }
}
