// The server opens three unidirectional streams of its own (§6.2), so a QUIC
// configuration that lets it open two is refused when the connection is made:
// the connection starts closing with H3_INTERNAL_ERROR, and its `fault` reads
//
//     Http3Connection: the QUIC local stream limit of 2, outside 3 to 1024
//
// which the program prints.
import { QuicConnection } from "nish/net/quic";
import { Http3Connection } from "nish/net/http3";
import { fixedEntropy } from "../net_quic_conn_replay/server";
import { H3Limits, h3Config, h3QuicConfig } from "../net_http3/peer";

export const main = (): i32 => {
  const limits = new H3Limits();
  const config = h3Config();
  limits.localStreams = toI64(2);
  console.log("an out-of-range cap, everything else valid: the connection refuses it");
  const refused = new Http3Connection(config, new QuicConnection(h3QuicConfig(limits), fixedEntropy()));
  console.log(`refused, closing: ${refused.state === 0 ? "no" : "yes"}`);
  console.log(refused.fault);
  return 0;
};
