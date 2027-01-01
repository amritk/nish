// `Http2CleartextServer` refuses a pool of no slots when it is made, rather
// than clamping it to one as `Http2TlsServer` does: a server that could
// accept nobody is a mistake in its program. `whyRefused` names it, and every
// connection the refused server is given is closed.
import { Http2Config } from "nish/net/http2";
import { Http2CleartextServer } from "nish/net/http2-cleartext";
import { refusedChecks } from "../net_http2_cleartext/refused";

export const main = (): i32 => {
  const good = new Http2CleartextServer(new Http2Config(), toI32(-1), toI32(1), toI32(10000));
  console.log(`one slot makes a server of ${good.size()} slot, ${good.busy()} busy: [${good.whyRefused()}]`);
  refusedChecks(0, 10000);
  return 0;
};
