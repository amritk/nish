// Where `nish/net/http2` puts END_STREAM under `--number-mode f64` (see
// `args`): the connection's checks of `tests/link/net_http2_end_stream` again,
// in the mode where a bare literal is an `f64`.
import { Suite } from "nish/testing";
import { connectionChecks } from "../net_http2_end_stream/checks";

export const main = (): i32 => {
  const t = new Suite("http2 end stream");
  connectionChecks(t);
  return t.done();
};
