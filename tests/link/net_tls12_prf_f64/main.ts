// `tests/link/net_tls12_prf` under `--number-mode f64`: a constant or a length
// in `nish/net/tls/prf12` that lost its type would become an `f64` here.
import { prfSuite } from "../net_tls12_prf/checks";

export const main = (): i32 => prfSuite();
