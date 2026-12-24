// `new Http3Server` takes an `idleTimeout` or `headTimeout` below one
// millisecond as it takes every other value `Http3Connection` refuses: the
// server is made, and each connection fails with H3_INTERNAL_ERROR (0x102)
// at its slot's first Initial, with no panic (H3-12). `openHttp3Server`
// answers both as an `Err` before it builds the server
// (`net_http3_server_bad_idle_timeout`, `net_http3_server_bad_head_timeout`).
import { netLocalPort, udpBind } from "nish:net";
import { Http3Server } from "nish/net/http3-server";
import { H3Limits, H3Peer, h3Config, h3Hex, h3QuicConfig, h3WireConnect } from "../net_http3/peer";
import { listenerEntropy } from "../net_http3_server/loopback";
import { n32, n64 } from "../net_quic_frame/typed";

/** What one client sees of a server made with these two timeouts. */
const report = (idle: i32, head: i32): void => {
  const limits = new H3Limits();
  const fd: i32 = udpBind("127.0.0.1", 0, 0);
  const config = h3Config();
  config.idleTimeout = idle;
  config.headTimeout = head;
  const server = new Http3Server(h3QuicConfig(limits), config, fd, n32(4), listenerEntropy());
  const p: H3Peer = h3WireConnect(server, netLocalPort(fd), limits);
  p.settle();
  const failed: string = p.h3.errorCode === n64(0) ? "none" : `0x${h3Hex(p.h3.errorCode)}`;
  console.log(`idle ${idle}, head ${head}: ${server.size()} slots, connection error ${failed}`);
};

export const main = (): i32 => {
  report(n32(60000), n32(10000));
  report(n32(0), n32(10000));
  report(n32(60000), n32(0));
  return 0;
};
