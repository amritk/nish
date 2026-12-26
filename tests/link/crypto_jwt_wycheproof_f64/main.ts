// Wycheproof's JWS and JWK vectors under `--number-mode f64` (see `args`). A
// `std/` module has to compute the same thing in both modes
// (docs/wp26-stdlib.md §4), so every check in `tests/link/crypto_jwt_wycheproof`
// is run again here, unchanged.
import { jwtWycheproofChecks } from "../crypto_jwt_wycheproof/checks";

export const main = (): i32 => jwtWycheproofChecks();
