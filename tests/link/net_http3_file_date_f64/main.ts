// The date's QPACK table under `--number-mode f64` (see `args`): every count,
// place and stream number must stay an integer, so every check of
// `tests/link/net_http3_file_date` is run again, unchanged.
import { http3DateTableChecks } from "../net_http3_file_date/checks";

export const main = (): i32 => http3DateTableChecks();
