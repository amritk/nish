// An `Http1Config` cap no connection could work with refuses the connection
// when it is made: a chunk size of zero would never read a byte, and the
// program would wait on it forever. `whyRefused` names the cap, and the
// connection takes nothing and sends nothing.
import { Http1Config } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.chunkSize = 0;
  console.log("making a connection with a chunk size of 0");
  refusedChecks(config);
  return 0;
};
