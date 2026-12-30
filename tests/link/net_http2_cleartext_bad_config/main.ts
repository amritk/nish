// A cap RFC 9113 does not allow refuses the whole cleartext server when it is
// made, not each client's connection later: `whyRefused` answers the
// connection's own words. A handover (`adopt`) whose preface is short of the
// 24 bytes the caller must have read is the caller's mistake on a server that
// is not refused: the descriptor is closed, and no slot is spent.
import { netAddress, netClose, netLocalPort, tcpConnect, tcpListen } from "nish:net";
import { H2_INVALID, Http2Config } from "nish/net/http2";
import { H2C_POOL_FULL, Http2CleartextServer } from "nish/net/http2-cleartext";
import { httpFieldBytes } from "nish/net/http-fields";

export const main = (): i32 => {
  const listener = tcpListen("127.0.0.1", 0, 8);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  const preface = httpFieldBytes("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");

  const good = new Http2CleartextServer(new Http2Config(), listener, 2, 1000);
  console.log(`a short preface answers H2_INVALID: ${good.adopt(tcpConnect(addr), preface.slice(0, 23)) === H2_INVALID}, ${good.busy()} busy`);
  console.log(`a whole one takes slot ${good.adopt(tcpConnect(addr), preface)}, ${good.busy()} busy`);

  const config = new Http2Config();
  config.maxFrameSize = 1024;
  const bad = new Http2CleartextServer(config, listener, 2, 1000);
  console.log(`refused: ${bad.whyRefused()}`);
  console.log(`it has ${bad.size()} slots, and adopt answers H2C_POOL_FULL: ${bad.adopt(tcpConnect(addr), preface) === H2C_POOL_FULL}`);
  netClose(listener);
  return 0;
};
