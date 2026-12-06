// `nish/crypto/sha3` against the NIST CAVP SHA-3 and SHAKE vectors, in the
// default number mode. The checks are in `checks.ts`, so that
// `tests/link/crypto_sha3_f64` runs the same ones under `--number-mode f64`.
import { sha3Checks } from "./checks";

export const main = (): i32 => sha3Checks();
