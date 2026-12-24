// A relay whose readiness loop the system refuses: `ulimit` leaves the program one descriptor past the standard three, the
// relay's socket takes it, and `openRelay` answers what `pollCreate` gave as its error, with
//
//     Relay: pollCreate failed as the descriptors ran out
//
// on stdout (the errno itself differs between systems), and the program exits 1.
import { udpBind } from "nish:net";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { RelayConfig } from "../../../examples/relay/relay";
import { n32 } from "../net_quic_frame/typed";
import { rigOpen } from "../net_relay/rig";

export const main = (): i32 => {
  const fd: i32 = udpBind("127.0.0.1", n32(0), n32(0));
  const config = new RelayConfig();
  config.verbose = false;
  config.maxSessions = 2;
  config.maxPerPeer = 2;
  config.spareSlots = 0;
  console.log(fd >= 0 ? "the relay's socket is bound" : "no socket");
  const opened = rigOpen(config, fd, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE), false);
  if (!opened.ok) {
    const refused: boolean = opened.error.startsWith("Relay: pollCreate answered -");
    console.log(refused ? "Relay: pollCreate failed as the descriptors ran out" : opened.error);
    return 1;
  }
  console.log(`unreachable: ${opened.value.size()}`);
  return 0;
};
