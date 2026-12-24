// The refusals of `nish/net/http2-client`: every error of RFC 9113 a client
// can see from a server, with its code, and every bound of
// `Http2ClientConfig` a hostile server runs into. The checks are in
// `checks.ts`, so that `tests/link/net_http2_client_errors_f64` runs the same
// ones under `--number-mode f64`.
import { http2ClientErrorChecks } from "./checks";

export const main = (): i32 => http2ClientErrorChecks();
