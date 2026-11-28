// WebTransport carries HTTP datagrams in QUIC DATAGRAM frames, so turning it
// on over a QUIC connection that does not take them (`maxDatagramFrameSize`
// 0) is the program's mistake: the connection starts closing with
// H3_INTERNAL_ERROR, and its `fault` reads
//
//     Http3Connection: WebTransport needs QUIC datagrams, and the QUIC maxDatagramFrameSize is 0
//
// which the program prints.
import { QuicConnection } from "nish/net/quic";
import { Http3Connection } from "nish/net/http3";
import { fixedEntropy } from "../net_quic_conn_replay/server";
import { WtLimits, wtH3Config, wtQuicConfig } from "../net_webtransport/peer";

export const main = (): i32 => {
  const limits = new WtLimits();
  const config = wtH3Config(limits);
  const quic = new QuicConnection(wtQuicConfig(limits), fixedEntropy());
  console.log(`the defaults make a connection: ${new Http3Connection(config, quic).webtransport}`);
  limits.datagramFrame = toI64(0);
  const without = new QuicConnection(wtQuicConfig(limits), fixedEntropy());
  const refused = new Http3Connection(config, without);
  console.log(`refused, closing: ${refused.state === 0 ? "no" : "yes"}`);
  console.log(refused.fault);
  return 0;
};
