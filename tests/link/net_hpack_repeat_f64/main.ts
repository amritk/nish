// `nish/net/hpack`'s `HpackRepeat` under `--number-mode f64` (see `args`):
// every check of `tests/link/net_hpack_repeat` again, in the mode where a bare
// literal is an `f64`.
import { repeatChecks } from "../net_hpack_repeat/checks";

export const main = (): i32 => repeatChecks();
