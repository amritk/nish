// A head deadline of zero would close every slot whose head has begun on the
// next `expire`, so `Http1Config.headTimeout` below 1 refuses the connection
// when it is made.
import { Http1Config } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.headTimeout = 0;
  console.log("making a connection with a head timeout of 0");
  refusedChecks(config);
  return 0;
};
