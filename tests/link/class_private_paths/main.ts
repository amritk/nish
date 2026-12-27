// WP57 S3d: `a.ts` and `b.ts` each put a private interface `Cell` in module
// storage, and a private class `Held` in a `Map` and across a spawn. Each of
// the three reaches the struct by a path of its own, so each must find the
// module's own one.
import { runA } from "./a"
import { runB } from "./b"

export const main = (): i32 => {
  console.log(`${runA()} ${runB()}`)
  return 0
}
