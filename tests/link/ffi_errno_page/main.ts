// `--emit-dts` with no `--target` compiles a page's module, whose IR is this
// machine's but whose C has no errno a page could read.
import { cErrno } from "nish:unsafe"

declare function probe(n: i32): i32

export const run = (n: i32): i32 => (probe(n) < 0 ? cErrno() : 0)
