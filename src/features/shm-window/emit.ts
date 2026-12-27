// The bodies of the window intrinsics (`src/features/shm-window/window.ts`), each one call
// into `runtime/runtime-shm.c` or `runtime/sqlite/nish-sqlite.c`. A window
// crosses as the array's header, which the runtime owns: a lend answers it,
// and a give-back (and a region's `close`) empties it in place.

import { Emitter } from "../../codegen/emit"
import { paramValue } from "../../codegen/ir"
import { FunctionSig } from "../../checker/program"
import { WindowCall } from "./window"

/** The body of the intrinsic `sig`, whose role is `role` (`shmWindowRole`). */
export const emitShmWindowBody = (emitter: Emitter, sig: FunctionSig, role: WindowCall): void => {
  const fn = emitter.fn
  const h = paramValue(sig.paramNames[0])
  if (role === WindowCall.ShmLend) {
    const at = paramValue(sig.paramNames[1])
    const len = paramValue(sig.paramNames[2])
    const reuse = paramValue(sig.paramNames[3])
    const window = fn.emitValue(
      `call %struct.nish_array* ${emitter.useRuntime("nishshm_lend")}(i32 ${h}, i32 ${at}, i32 ${len}, %struct.nish_array* ${reuse})`
    )
    fn.emit(`ret %struct.nish_array* ${window}`)
    return
  }
  if (role === WindowCall.SqliteLend) {
    const window = fn.emitValue(
      `call %struct.nish_array* ${emitter.useRuntime("nishsqlite_cursor_lend")}(i32 ${h})`
    )
    fn.emit(`ret %struct.nish_array* ${window}`)
    return
  }
  if (role !== WindowCall.ShmGiveBack) {
    const done = fn.emitValue(
      `call i32 ${emitter.useRuntime("nishsqlite_cursor_give_back")}(%struct.nish_array* ${h})`
    )
    fn.emit(`ret i32 ${done}`)
    return
  }
  const window = paramValue(sig.paramNames[1])
  const n = fn.emitValue(
    `call i32 ${emitter.useRuntime("nishshm_give_back")}(i32 ${h}, %struct.nish_array* ${window})`
  )
  fn.emit(`ret i32 ${n}`)
}
