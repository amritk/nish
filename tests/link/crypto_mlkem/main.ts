// `nish/crypto/mlkem` against the NIST ACVP ML-KEM-768 vectors and the
// accumulated vector, in the default number mode. The checks are in
// `checks.ts`, so that `tests/link/crypto_mlkem_f64` runs the same ones under
// `--number-mode f64`.
import { mlkemChecks } from "./checks";

export const main = (): i32 => mlkemChecks();
