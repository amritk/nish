/**
 * The bodies of `nish/crypto/ct`'s `ditEnter` and `ditLeave`: one call each to
 * the runtime pair that turns AArch64's data-independent timing on and puts
 * back what was there (`runtime/runtime-chacha20.c`). `isDitToggle` in
 * `./kernels` says which signatures these are, and `markDit` in
 * `src/analysis/attributes.ts` what a caller is told of them.
 */

import { isWasmBuild } from "../../checker/visibility"
import { FunctionSig } from "../../checker/program"
import { Emitter } from "../../codegen/emit"
import { paramValue } from "../../codegen/ir"
import { DIT_ENTER, DIT_LEAVE } from "./kernels"

/** Write `sig`'s body. A wasm build has no such bit and no unit to link, so there the pair is empty. */
export const emitDitBody = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  const wasm = isWasmBuild(emitter.opts)
  if (sig.sourceName === "ditEnter") {
    if (wasm) {
      fn.emit("ret i1 false")
      return
    }
    const answer = fn.emitValue(`call i32 ${emitter.useRuntime(DIT_ENTER)}()`)
    fn.emit(`ret i1 ${fn.emitValue(`icmp ne i32 ${answer}, 0`)}`)
    return
  }
  if (!wasm) {
    const entered = fn.emitValue(`zext i1 ${paramValue(sig.paramNames[0])} to i32`)
    fn.emit(`call void ${emitter.useRuntime(DIT_LEAVE)}(i32 ${entered})`)
  }
}
