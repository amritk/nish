// `nish/net/hpack`'s decoded fields across blocks under `--number-mode f64` (see `args`): every check of
// `tests/link/net_hpack_field_reuse` again, in the mode where a bare literal is an `f64`.
import { fieldReuseChecks } from "../net_hpack_field_reuse/checks";

export const main = (): i32 => fieldReuseChecks();
