// `Http2CleartextServer` refuses a `prefaceTimeout` below one millisecond
// when it is made: with none, `expire` would close every client before its
// first byte, and a negative one would never close a slow preface at all.
// `whyRefused` names it, and the server it was to have four slots has none.
import { Http2Config } from "nish/net/http2";
import { Http2CleartextServer } from "nish/net/http2-cleartext";
import { refusedChecks } from "../net_http2_cleartext/refused";

export const main = (): i32 => {
  const good = new Http2CleartextServer(new Http2Config(), toI32(-1), toI32(4), toI32(1));
  console.log(`a one-millisecond timeout makes a server of ${good.size()} slots: [${good.whyRefused()}]`);
  refusedChecks(4, 0);
  return 0;
};
