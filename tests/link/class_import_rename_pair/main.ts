// WP57 S3e: `a.ts` calls `./shapes`'s `Point` `From`, `b.ts` calls it `To`, and
// this module holds one without naming it. It is one type, so a value passes
// between all three.
import { start, total } from "./a"
import { moved } from "./b"

export const main = (): i32 => total(moved(start(30), 7))
