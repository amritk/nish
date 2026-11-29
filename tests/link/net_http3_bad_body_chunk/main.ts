// An `Http3Connection`'s body chunk sizes its `data` buffer, and a chunk of
// no bytes could hand the program nothing: the program's mistake, refused
// when the connection is made: the connection starts closing with
// H3_INTERNAL_ERROR, and its `fault` reads
//
//     Http3Connection: bodyChunk of 0, outside 1 to 1048576
//
// which the program prints. The failure is the connection's own: it carries
// H3_INTERNAL_ERROR in `errorCode`, the QUIC connection under it is closing,
// and a `restart` for the slot's next peer (after `quic.reset`) fails it again
// the same way rather than opening it.
import { H3_INTERNAL_ERROR } from "nish/net/http3-frame";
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
  console.log(`H3_INTERNAL_ERROR: ${refused.errorCode === H3_INTERNAL_ERROR}, QUIC closed: ${refused.quic.closed()}`);
  refused.quic.reset(fixedEntropy());
  console.log(`after quic.reset, QUIC closed: ${refused.quic.closed()}`);
  refused.restart();
  console.log(`after restart, closing: ${refused.state === 0 ? "no" : "yes"}, H3_INTERNAL_ERROR: ${refused.errorCode === H3_INTERNAL_ERROR}, QUIC closed: ${refused.quic.closed()}`);
  return 0;
};
