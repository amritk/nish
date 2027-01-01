// Wycheproof's JWS and JWK vectors through `nish/net/oidc` and
// `nish/crypto/jwt`, in the default number mode. The checks are in `checks.ts`,
// so that `tests/link/crypto_jwt_wycheproof_f64` runs the same ones under
// `--number-mode f64`.
import { jwtWycheproofChecks } from "./checks";

export const main = (): i32 => jwtWycheproofChecks();
