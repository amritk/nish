// An `Http3Server` made directly with a slot count outside 1 to 65536 is a
// server of no slots: `size()` says 0, and a client's Initial is refused and
// answered with nothing. `openHttp3Server` answers the same count as an `Err`
// (`net_http3_server_refused_config`), which is how a program learns of it
// before it serves.
import { QuicServerConfig } from "nish/net/quic";
import { H3Limits, H3Peer, h3QuicConfig, h3WireConnect } from "../net_http3/peer";
import { LoopServer } from "../net_http3_server/loopback";
import { n32 } from "../net_quic_frame/typed";

/** What a server asked for `slots` slots does with one client. */
const report = (slots: i32): void => {
  const limits = new H3Limits();
  const quic: QuicServerConfig = h3QuicConfig(limits);
  const loop = new LoopServer(quic, slots, n32(0));
  const p: H3Peer = h3WireConnect(loop.server, loop.port, limits);
  const heard: boolean = toI32(p.c.datagrams.length) > 0;
  console.log(
    `${slots}: size ${loop.server.size()}, accepted ${loop.server.accepted}, refused ${loop.server.refused > 0}, busy ${loop.server.busy()}, answered ${heard || p.conn.handshakeComplete}`,
  );
};

export const main = (): i32 => {
  report(n32(1));
  report(n32(0));
  report(n32(-1));
  report(n32(65537));
  return 0;
};
