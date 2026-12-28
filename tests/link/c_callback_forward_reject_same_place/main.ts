// A forwarded arrow is refused once, and "once" is told by the module and the
// place of the arrow: `a.ts` and `b.ts` are the same text but for the name
// they export, so their arrows stand at the same offsets, and each module
// passes two. All four are reported.
import { a } from "./a"
import { b } from "./b"

export const main = (): i32 => a() + b()
