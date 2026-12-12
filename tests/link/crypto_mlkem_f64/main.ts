// `nish/crypto/mlkem` under `--number-mode f64` (see `args`). A `std/` module
// has to compute the same thing in both modes (docs/wp26-stdlib.md §4), and
// ML-KEM's mod-q arithmetic is where a width that silently became an `f64`
// would show: every check in `tests/link/crypto_mlkem` is run again here,
// unchanged.
import { mlkemChecks } from "../crypto_mlkem/checks";

export const main = (): i32 => mlkemChecks();
