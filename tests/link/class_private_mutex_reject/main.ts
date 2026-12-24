// The thread rules walk the classes a task reaches. `a.ts` and `b.ts` each keep
// a private `Outer` and `Inner`, and only the second `Inner` holds a `Mutex`: a
// walk that took one class for the other by name would let it cross (WP57 S3d).
import { runA } from "./a"
import { runB } from "./b"

export const main = (): i32 => runA() + runB()
