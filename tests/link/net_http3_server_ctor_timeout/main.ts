// `new Http3Server` refuses an `idleTimeout` below one millisecond when the
// server is made, before any peer's Initial reaches a slot, so a remote peer
// cannot choose when the process stops. A server of one-millisecond timeouts
// is made, and one of `idleTimeout` 0 panics in its constructor, on stderr,
// with
//
//     Http3Server: idleTimeout of 0, outside 1 to 2147483647
//
// and exits 1, with no datagram read. `expected.stderr` pins the message.
import { udpBind } from "nish:net";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { Http3Server } from "nish/net/http3-server";
import { h3Config, H3Limits, h3QuicConfig } from "../net_http3/peer";

export const main = (): i32 => {
  const fd: i32 = udpBind("127.0.0.1", 0, 0);
  const config = h3Config();
  config.idleTimeout = 1;
  config.headTimeout = 1;
  const good = new Http3Server(h3QuicConfig(new H3Limits()), config, fd, 4, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE));
  console.log(`one-millisecond timeouts make a server of ${good.size()} slots`);
  config.idleTimeout = 0;
  const bad = new Http3Server(h3QuicConfig(new H3Limits()), config, fd, 4, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE));
  console.log(`unreachable: ${bad.size()}`);
  return 0;
};
