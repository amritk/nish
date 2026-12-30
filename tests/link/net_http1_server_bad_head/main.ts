// A `maxTarget` and `maxHeaderBytes` whose head would outgrow the parser's
// buffers refuse the connection when it is made: the head holds the request
// line beside the header section, and stops growing at 2^30, so a peer could
// otherwise send a head these caps allow and that buffer cannot hold.
import { Http1Config } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.maxTarget = 1073741717;
  config.maxHeaderBytes = 64;
  console.log("making a connection whose head could need 2^30 - 43 bytes");
  refusedChecks(config);
  return 0;
};
