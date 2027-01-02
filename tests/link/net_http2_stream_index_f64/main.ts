// `nish/net/http2-stream-index` under `--number-mode f64` (see `args`): every
// check of `tests/link/net_http2_stream_index` again, in the mode where a bare
// literal is an `f64`, since a `std/` module computes the same thing in both
// (docs/wp26-stdlib.md §4).
import { indexChecks } from "../net_http2_stream_index/checks"

export const main = (): i32 => indexChecks()
