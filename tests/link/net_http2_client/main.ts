// `nish/net/http2-client` in the default number mode: a client connection
// driven by a scripted server with no socket, then against the
// `nish/net/http2` server connection in memory. The checks are in `checks.ts`,
// so that `tests/link/net_http2_client_f64` runs the same ones under
// `--number-mode f64`; the refusals are `tests/link/net_http2_client_errors`.
import { http2ClientChecks } from "./checks";

export const main = (): i32 => http2ClientChecks();
