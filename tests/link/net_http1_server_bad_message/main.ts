// A `maxMessage` one past the largest the connection accepts refuses the
// connection when it is made: `WsDecoder` buffers a whole frame, header
// included, and its input stops growing at 2^30, so a peer could otherwise
// send a frame that this cap allows and that buffer cannot hold.
import { Http1Config } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.maxMessage = 1073741811;
  console.log("making a connection with a maxMessage of 2^30 - 13");
  refusedChecks(config);
  return 0;
};
