// `builder_reject_crossing_error`'s rule over a pair: `a.ts` and `b.ts` each
// send a private `Note` to another thread, and only the second holds a
// `Builder`, so only it is refused (WP57 S3d).
import { runA } from "./a"
import { runB } from "./b"

export const main = (): i32 => runA() + runB()
