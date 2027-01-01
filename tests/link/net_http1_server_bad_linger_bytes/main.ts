// `Http1Config.lingerBytes` of 0 closes a refused slot at once, as before the
// lingering close; below 0 it is the program's mistake and refuses the
// connection when it is made.
import { Http1Config, Http1Connection } from "nish/net/http1-server";
import { refusedChecks } from "../net_http1_server/refused";

export const main = (): i32 => {
  const config = new Http1Config();
  config.lingerBytes = 0;
  const closing = new Http1Connection(config);
  console.log(`a linger of 0 bytes is accepted: ${closing.inputLimit() > 0} [${closing.whyRefused()}]`);
  config.lingerBytes = -1;
  console.log("making a connection with a linger of -1 bytes");
  refusedChecks(config);
  return 0;
};
