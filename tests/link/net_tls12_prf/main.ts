// The TLS 1.2 key derivation, `nish/net/tls/prf12`, in the default number
// mode. The checks are in `checks.ts`, so that `tests/link/net_tls12_prf_f64`
// runs the same ones under `--number-mode f64`.
import { prfSuite } from "./checks";

export const main = (): i32 => prfSuite();
