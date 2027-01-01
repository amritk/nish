// TLS 1.2 record protection, `nish/net/tls/record12`, in the default number
// mode. The checks are in `checks.ts`, so that
// `tests/link/net_tls12_record_f64` runs the same ones under
// `--number-mode f64`.
import { recordSuite } from "./checks";

export const main = (): i32 => recordSuite();
