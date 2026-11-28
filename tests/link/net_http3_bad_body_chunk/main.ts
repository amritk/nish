// An `Http3Connection`'s body chunk sizes its `data` buffer, and a chunk of
// no bytes could hand the program nothing: the program's mistake, refused
// when the connection is made: the connection starts closing with
// H3_INTERNAL_ERROR, and its `fault` reads
//
//     Http3Connection: bodyChunk of 0, outside 1 to 1048576
//
// which the program prints.
import { QuicConnection } from "nish/net/quic";
import { Http3Connection } from "nish/net/http3";
import { fixedEntropy } from "../net_quic_conn_replay/server";
import { H3Limits, h3Config, h3QuicConfig } from "../net_http3/peer";

export const main = (): i32 => {
  const limits = new H3Limits();
  const config = h3Config();
  config.bodyChunk = 0;
  console.log("an out-of-range cap, everything else valid: the connection refuses it");
  const refused = new Http3Connection(config, new QuicConnection(h3QuicConfig(limits), fixedEntropy()));
  console.log(`refused, closing: ${refused.state === 0 ? "no" : "yes"}`);
  console.log(refused.fault);
  return 0;
};
