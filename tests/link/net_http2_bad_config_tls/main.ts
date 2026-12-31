// `Http2TlsServer` builds every slot's `Http2Connection` on the first accept
// into it but slot 0's, which its constructor still builds so that a cap
// RFC 9113 does not allow is known when the server is made, not at a client's
// first accept: a SETTINGS_MAX_FRAME_SIZE below the 16,384 every endpoint must
// accept (§6.5.2) is named by `whyRefused`, and a client that connects is
// told `close_notify` and closed, `accept` answering `TLS_TCP_POOL_FULL`.
import { netAddress, netClose, netLocalPort, netRead, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net";
import { Http2Config } from "nish/net/http2";
import { H2_ALPN, Http2TlsServer } from "nish/net/http2-tls";
import { TLS_TCP_POOL_FULL } from "nish/net/tls-tcp";
import { tcpConfig } from "../net_tls_common/server";

export const main = (): i32 => {
  const loop = pollCreate();
  const listener = tcpListen("127.0.0.1", 0, 8);
  const good = new Http2TlsServer(tcpConfig([H2_ALPN]), new Http2Config(), listener, toI32(4));
  console.log(`the defaults make a server of ${good.size()} slots: [${good.whyRefused()}]`);

  const config = new Http2Config();
  config.maxFrameSize = 1024;
  const bad = new Http2TlsServer(tcpConfig([H2_ALPN]), config, listener, toI32(4));
  console.log(`refused: ${bad.whyRefused()}`);

  const ready: i32[] = new Array<i32>(8);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  pollAdd(loop, listener, 1, 1);
  const client = tcpConnect(addr);
  if (client < 0 || pollWait(loop, ready, 5000) < 1) {
    console.log("no client connected");
    return 1;
  }
  const accepted = bad.accept(new Array<u8>(32), new Array<u8>(64));
  console.log(`accept answers TLS_TCP_POOL_FULL: ${accepted === TLS_TCP_POOL_FULL}, ${bad.busy()} busy`);
  pollAdd(loop, client, 1, 2);
  pollWait(loop, ready, 5000);
  const buf: u8[] = new Array<u8>(64);
  const got = netRead(client, buf, 0, 64);
  console.log(`the client reads ${got} bytes: record type ${buf[0]}, alert ${buf[5]} ${buf[6]}`);
  netClose(client);
  netClose(listener);
  return 0;
};
