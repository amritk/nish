// `w.key("id")` on a `JsonWriter` of `nish/json`, when the key is a string
// literal: the compiler calls `JsonWriter.keyQuoted` instead, and hands it the
// key already quoted and escaped, with its colon, as one constant.
//
// `key` scans its argument for bytes that need an escape and then copies it. A
// literal's answer is known at compile time, so the scan is `jsonQuote`'s and
// what is left at run time is one copy. `jsonEncode` writes a class's keys the
// same way (`emitJsonFieldKey`). `keyQuoted` leaves the bytes and the error
// `key` leaves in every state of the writer, so no program can tell the two
// apart, and the source keeps its one spelling of a key.
//
// The attribute pass asks `quotedKeyOf` too and counts `keyQuoted` as a callee
// beside `key`, so the facts of a function that writes a key cover both.

import { CheckedProgram, FunctionSig } from "../../checker/program"
import { isJsonModule } from "../../checker/std-modules"
import { CLI } from "../../driver/branding"
import { packageSymbolPrefix } from "../../driver/packages"
import { unwrapParens } from "../../codegen/util"
import { Node, NodeKind } from "../../syntax/nodes"

/**
 * `JsonWriter.keyQuoted` when `call` is `JsonWriter.key` of `nish/json` with a
 * string literal for the key, and `null` for every other call.
 *
 * The library's class is known by its module and by its symbol, which carries
 * the package: a root-package file that happens to sit at `std/json.ts` has a
 * `JsonWriter` of its own, whose `key` runs as written.
 */
export const quotedKeyOf = (program: CheckedProgram, call: Node): FunctionSig | null => {
  const sig = program.nodeCallees[call.id]
  if (sig === null || sig.sourceName !== "JsonWriter.key") {
    return null
  }
  const { owner, origin } = sig
  if (owner === null || origin === null || !isJsonModule(CLI, origin.path)) {
    return null
  }
  const args = call.children[1].children
  if (
    sig.name !== `${packageSymbolPrefix(CLI)}JsonWriter.key` ||
    args.length !== 1 ||
    unwrapParens(args[0]).kind !== NodeKind.String
  ) {
    return null
  }
  return owner.method("keyQuoted")
}
