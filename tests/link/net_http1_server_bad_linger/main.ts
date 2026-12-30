// A lingering close of zero milliseconds would close a refused slot on the
// next `expire` before its client could read the refusal, so
// `Http1Config.lingerTimeout` below 1 refuses the connection when it is made.
import { Http1Config } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.lingerTimeout = 0;
  console.log("making a connection with a linger timeout of 0");
  refusedChecks(config);
  return 0;
};
