// `nish/crypto/mldsa` against the NIST ACVP and Wycheproof ML-DSA-65 vectors, in
// the default number mode. The checks are in `checks.ts`, so that
// `tests/link/crypto_mldsa_f64` runs the same ones under `--number-mode f64`.
import { mldsaChecks } from "./checks";

export const main = (): i32 => mldsaChecks();
