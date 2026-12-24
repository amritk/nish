// `nish/crypto/mldsa` under `--number-mode f64` (see `args`). A `std/` module
// has to compute the same thing in both modes (docs/wp26-stdlib.md §4), and
// ML-DSA's mod-q arithmetic is where a width that silently became an `f64`
// would show: every check in `tests/link/crypto_mldsa` is run again here,
// unchanged.
import { mldsaChecks } from "../crypto_mldsa/checks";

export const main = (): i32 => mldsaChecks();
