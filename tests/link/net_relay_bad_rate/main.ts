// `RelayConfig.maxDatagramsPerSecond` of 0 would refuse every session's first datagram: the relay is refused when it is opened, before any slot is made, with
//
//     Relay: maxDatagramsPerSecond of 0, outside 1 to 1000000
//
// on stderr (expected.stderr), and the program exits 1.
import { udpBind } from "nish:net";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { RelayConfig } from "../../../examples/relay/relay";
import { n32 } from "../net_quic_frame/typed";
import { rigOpen } from "../net_relay/rig";

export const main = (): i32 => {
  const fd: i32 = udpBind("127.0.0.1", n32(0), n32(0));
  const config = new RelayConfig();
  config.verbose = false;
  config.maxDatagramsPerSecond = 0;
  console.log("a relay with maxDatagramsPerSecond out of range");
  const opened = rigOpen(config, fd, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE), false);
  if (!opened.ok) {
    console.error(opened.error);
    return 1;
  }
  console.log(`unreachable: ${opened.value.size()}`);
  return 0;
};
