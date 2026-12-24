// `nish/net/http2-client` under `--number-mode f64` (see `args`): every check
// of `tests/link/net_http2_client` again, in the mode where a bare literal is
// an `f64`.
import { http2ClientChecks } from "../net_http2_client/checks";

export const main = (): i32 => http2ClientChecks();
