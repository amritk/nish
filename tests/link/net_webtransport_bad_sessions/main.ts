// `Http3Config.webtransportSessions` is advertised in
// SETTINGS_WEBTRANSPORT_MAX_SESSIONS and sizes the session table, so one past
// `H3_MAX_SESSIONS` is the program's mistake: the connection starts closing
// with H3_INTERNAL_ERROR, and its `fault` reads
//
//     Http3Connection: webtransportSessions of 257, outside 0 to 256
//
// which the program prints.
import { QuicConnection } from "nish/net/quic";
import { Http3Connection } from "nish/net/http3";
import { fixedEntropy } from "../net_quic_conn_replay/server";
import { WtLimits, wtH3Config, wtQuicConfig } from "../net_webtransport/peer";

export const main = (): i32 => {
  const limits = new WtLimits();
  const quic = new QuicConnection(wtQuicConfig(limits), fixedEntropy());
  const config = wtH3Config(limits);
  console.log(`the defaults make a connection: ${new Http3Connection(config, quic).webtransport}`);
  config.webtransportSessions = 257;
  const refused = new Http3Connection(config, quic);
  console.log(`refused, closing: ${refused.state === 0 ? "no" : "yes"}`);
  console.log(refused.fault);
  return 0;
};
