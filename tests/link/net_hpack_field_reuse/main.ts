// `nish/net/hpack`'s decoded fields across blocks, in the default number mode; the checks are in
// `checks.ts`, so that `tests/link/net_hpack_field_reuse_f64` runs the same ones under
// `--number-mode f64`.
import { fieldReuseChecks } from "./checks";

export const main = (): i32 => fieldReuseChecks();
