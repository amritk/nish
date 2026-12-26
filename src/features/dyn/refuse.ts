// Where a `Dyn<I>` may not go (WP60 S2, `docs/wp60-dyn-dispatch.md` §2.6,
// D6). Stage 2 lowers a call through one by the places that feed it, which it
// can name only while the value sits in a local, a parameter or a return: a
// field, an element, a type argument or a `Result` arm would join the places of
// every write, which stage 3 builds. And its tag is an index this program's dispatchers
// read, so no signature C or the host reads can carry one.

import { CheckContext } from "../../checker/context"
import { Node } from "../../syntax/nodes"
import { rejectStoredMask } from "../simd/simd"
import { dynAcrossAbi, dynStored } from "./messages"

/**
 * Refuse `type` when it holds a value that may not be stored, a `simd` mask or
 * a `Dyn<I>`, and stands where it would be. `place` reads as the rest of
 * "storing one in ...". Answers true when it refused.
 */
export const rejectStored = (ctx: CheckContext, type: i32, place: string, node: Node): boolean => {
  if (rejectStoredMask(ctx, type, place, node)) {
    return true
  }
  const dyn = ctx.table.findDyn(type)
  if (dyn < 0) {
    return false
  }
  ctx.error(node, dynStored(ctx.table.typeName(dyn), place))
  return true
}

/**
 * Refuse `type` when it holds a `Dyn<I>` and names a parameter or the return
 * of a signature C or the host reads. `what` names it, as "Parameter `s` of
 * `area`".
 */
export const rejectDynAcrossAbi = (ctx: CheckContext, type: i32, what: string, node: Node): boolean => {
  const dyn = ctx.table.findDyn(type)
  if (dyn < 0) {
    return false
  }
  ctx.error(node, dynAcrossAbi(what, ctx.table.typeName(dyn)))
  return true
}
