// `copyBytes` behind a forwarder (std/bytes.ts). `put` passes its parameters
// straight to `copyBytes`, so `holdCallerContracts` in `src/analysis/panics.ts`
// counts `copyBytes` as a forward's target (its `targets` set) and keeps it
// all or nothing, not held per call. `copyAny` passes a count nothing tests,
// so every `copyBytes` call reaches the callee's `panic`: the one in `put`,
// `copyAny`'s, and `copy3`'s direct call, though `copy3` proves its range as
// `std_bytes_copy_held_mixed` does (`expected.json`). Without the `targets`
// exclusion `copy3`'s line is held and drops out. The direct call comes
// before `put(dst, ...)`, which takes `dst` mutable and so forgets its
// length. `done.ts` is only the cross-module call every linked case makes.
import { copyBytes } from "nish/bytes"
import { done } from "./done"

const put = (dst: u8[], at: i32, src: readonly u8[], from: i32, count: i32): void => {
  copyBytes(dst, at, src, from, count)
}

const copyAny = (dst: u8[], src: u8[], count: i32): void => {
  copyBytes(dst, 0, src, 0, count)
}

const copy3 = (dst: u8[], src: u8[]): void => {
  if (dst.length < 3 || src.length < 3) {
    return
  }
  copyBytes(dst, 0, src, 0, 3)
  put(dst, 0, src, 0, 3)
}

export const main = (): void => {
  const src: u8[] = [1, 2, 3, 4]
  const dst: u8[] = [0, 0, 0, 0]
  copyAny(dst, src, 1)
  copy3(dst, src)
  console.log(done())
}
