// `copyBytes` kept in a field (std/bytes.ts). `Stage.run` calls it through
// `this.op`, a call the `$ref` dispatcher makes and that names no function,
// with a count nothing tests. `holdCallerContracts` in `src/analysis/panics.ts` keeps
// such a contract all or nothing (`refTag`): the dispatcher reaches the
// callee's `panic`, and so does `copy3`'s direct call, though `copy3` proves
// its range as `std_bytes_copy_held_mixed` does. Without that exclusion the
// direct call is held and its line drops out (`expected.json`). `done.ts` is
// only the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

type Copy = (dst: u8[], at: i32, src: readonly u8[], from: i32, count: i32) => void

class Stage {
  op: Copy
  constructor(op: Copy) {
    this.op = op
  }
  run(dst: u8[], src: u8[], count: i32): void {
    this.op(dst, 0, src, 0, count)
  }
}

const copy3 = (dst: u8[], src: u8[]): void => {
  if (dst.length < 3 || src.length < 3) {
    return
  }
  copyBytes(dst, 0, src, 0, 3)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  const s = new Stage(copyBytes)
  s.run(dst, src, 9)
  copy3(dst, src)
  console.log(done())
}
