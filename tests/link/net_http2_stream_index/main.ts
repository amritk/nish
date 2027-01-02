// `nish/net/http2-stream-index` in the default number mode. The checks are in
// `checks.ts`, so that `tests/link/net_http2_stream_index_f64` runs the same
// ones under `--number-mode f64`.
import { indexChecks } from "./checks"

export const main = (): i32 => indexChecks()
