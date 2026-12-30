// `Http1TlsServer` makes a slot's `Http1Connection` when a client is accepted
// into it. Under a cap no connection could work with, `whyRefused` names the
// cap as soon as the server is made, and a client that connects is told
// `close_notify` and closed, `accept` answering `TLS_TCP_POOL_FULL`.
import { netAddress, netClose, netLocalPort, netRead, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net";
import { Http1Config, Http1TlsServer } from "nish/net/http1-server";
import { TLS_TCP_POOL_FULL } from "nish/net/tls-tcp";
import { tcpConfig } from "../net_tls_common/server";

export const main = (): i32 => {
  const loop = pollCreate();
  const listener = tcpListen("127.0.0.1", 0, 8);
  const good = new Http1TlsServer(tcpConfig(["http/1.1"]), new Http1Config(), listener, toI32(4));
  console.log(`the defaults make a server of ${good.size()} slots: [${good.whyRefused()}]`);

  const config = new Http1Config();
  config.chunkSize = 0;
  const bad = new Http1TlsServer(tcpConfig(["http/1.1"]), config, listener, toI32(4));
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
