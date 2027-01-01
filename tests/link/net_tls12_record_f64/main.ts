// `tests/link/net_tls12_record` under `--number-mode f64`: a constant or an
// offset in `nish/net/tls/record12` that lost its type would become an `f64`
// here.
import { recordSuite } from "../net_tls12_record/checks";

export const main = (): i32 => recordSuite();
