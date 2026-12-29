// `nish/net/hpack`'s `HpackRepeat`, alone and as `nish/net/http2` answers with
// it, in the default number mode; the checks are in `checks.ts`, so that
// `tests/link/net_hpack_repeat_f64` runs the same ones under
// `--number-mode f64`.
import { repeatChecks } from "./checks";

export const main = (): i32 => repeatChecks();
