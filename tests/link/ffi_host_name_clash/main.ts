// NL3074: a C function and a host module's function of one name, in one module
// (`mix`, though the import renames it) and across two (`tone`, in helper.ts).
// `quiet` is the host's and `loud` is C's, so neither is reported.
import { tuned } from "./helper"
import { mix as hostMix, quiet, tone } from "./host"

declare function mix(n: i32): i32
declare function loud(n: i32): i32

export const run = (n: i32): i32 => mix(n) + hostMix(n) + quiet(n) + tone(n) + tuned(n) + loud(n)
