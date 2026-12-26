// `RelayPeers` is sized at start-up, and a table of no rows could hold no address, so `openRelayPeers` refuses it with
//
//     RelayPeers: 0 rows, outside 1 to 1048576
//
// on stderr (expected.stderr), and the program exits 1.
import { openRelayPeers } from "../../../examples/relay/peers";
import { n32 } from "../net_quic_frame/typed";

export const main = (): i32 => {
  console.log("a per-peer table of no rows");
  const opened = openRelayPeers(n32(0), new Array<u8>(8));
  if (!opened.ok) {
    console.error(opened.error);
    return 1;
  }
  console.log(`unreachable: ${opened.value.used}`);
  return 0;
};
