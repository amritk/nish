import { fromNested } from "./lib/util"
import { fromFlat } from "./lib_util"

// `lib/util.ts` and `lib_util.ts` each keep a private class `Node`, and both
// paths qualify to `lib_util`, so the two would share `%struct.lib_util$.Node`.
// The clash check runs over the qualified symbols and refuses it (WP57 S3d).
export const main = (): i32 => fromNested() + fromFlat()
