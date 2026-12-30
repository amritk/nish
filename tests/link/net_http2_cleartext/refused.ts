// What a refused `Http2CleartextServer` does with a client that connects: the
// connection is taken and closed, `accept` answers `H2C_POOL_FULL`, and the
// client reads the end with nothing before it.
import { netAddress, netClose, netLocalPort, netRead, pollAdd, pollCreate, pollWait, tcpConnect, tcpListen } from "nish:net";
import { Http2Config } from "nish/net/http2";
import { H2C_POOL_FULL, Http2CleartextServer } from "nish/net/http2-cleartext";
import { httpFieldBytes } from "nish/net/http-fields";

/** Prints what a server of `slots` and `prefaceTimeout` says for itself, and what one client gets from it. */
export const refusedChecks = (slots: i32, prefaceTimeout: i32): void => {
  const loop = pollCreate();
  const listener = tcpListen("127.0.0.1", 0, 8);
  const server = new Http2CleartextServer(new Http2Config(), listener, slots, prefaceTimeout);
  console.log(`refused: ${server.whyRefused()}`);
  console.log(`it has ${server.size()} slots, ${server.busy()} busy`);

  const ready: i32[] = new Array<i32>(8);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(listener));
  pollAdd(loop, listener, 1, 1);
  const client = tcpConnect(addr);
  if (client < 0 || pollWait(loop, ready, 5000) < 1) {
    console.log("no client connected");
    return;
  }
  console.log(`accept answers H2C_POOL_FULL: ${server.accept() === H2C_POOL_FULL}, ${server.busy()} busy`);
  pollAdd(loop, client, 1, 2);
  pollWait(loop, ready, 5000);
  const buf: u8[] = new Array<u8>(64);
  console.log(`the client reads ${netRead(client, buf, 0, 64)} bytes`);

  // A descriptor handed over with its preface read is closed the same way.
  const second = tcpConnect(addr);
  const preface = httpFieldBytes("PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n");
  console.log(`adopt answers H2C_POOL_FULL: ${server.adopt(second, preface) === H2C_POOL_FULL}`);
  netClose(client);
  netClose(listener);
};
