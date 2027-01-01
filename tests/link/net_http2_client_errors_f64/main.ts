// The refusals of `nish/net/http2-client` under `--number-mode f64` (see
// `args`): every check of `tests/link/net_http2_client_errors` again, in the
// mode where a bare literal is an `f64`.
import { http2ClientErrorChecks } from "../net_http2_client_errors/checks";

export const main = (): i32 => http2ClientErrorChecks();
