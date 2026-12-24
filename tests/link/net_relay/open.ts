// What `openRelay` answers when its server refuses the configuration, and the
// guards `Relay.address` keeps over a grant's host: `GrantVerifier` never
// writes a grant that meets them, so each is met here by hand.
import { netClose } from "nish:net";
import { Suite } from "nish/testing";
import { QUIC_LISTENER_ENTROPY_SIZE } from "nish/net/quic-listener";
import { GrantVerifier, RelayGrant } from "../../../examples/relay/grant";
import { RelayConfig, openRelay, relayQuicConfig } from "../../../examples/relay/relay";
import { bytesOf, toHex } from "../crypto_x509/hex";
import { n32 } from "../net_quic_frame/typed";
import { leafCertificate } from "../net_tls_common/server";
import { rigRelay, rigRelaySocket } from "./rig";

/** The caps of a small relay that logs nothing. */
const small = (): RelayConfig => {
  const config = new RelayConfig();
  config.verbose = false;
  config.maxSessions = 2;
  config.maxPerPeer = 2;
  config.spareSlots = 0;
  return config;
};

/** A grant naming `host` at port 7777. */
const granted = (host: string): RelayGrant => {
  const g = new RelayGrant();
  const bytes: u8[] = bytesOf(host);
  for (let k: i32 = 0; k < toI32(bytes.length) && k < toI32(g.host.length); k++) {
    g.host[k] = bytes[k];
  }
  g.hostLength = toI32(bytes.length);
  g.port = 7777;
  return g;
};

/** A worker pair no server runs under is the server's refusal, handed on. */
const refusedServer = (t: Suite, fd: i32): void => {
  const quic = relayQuicConfig([leafCertificate()], new Array<u8>(32), new Array<u8>(32));
  quic.workerIndex = 3;
  quic.workerCount = 2;
  const opened = openRelay(small(), quic, fd, new GrantVerifier(), new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE));
  t.ok("openRelay hands on its server's refusal of a worker pair", !opened.ok && opened.error.indexOf("workerIndex 3 and workerCount 2") >= 0);
};

/** `Relay.address`: a host it cannot read whole names no address, rather than a shorter one. */
const hostGuards = (t: Suite, fd: i32): void => {
  const relay = rigRelay(small(), fd, new Array<u8>(QUIC_LISTENER_ENTROPY_SIZE));
  const to = new Array<u8>(18);
  t.ok("a host literal is an address", relay.address(granted("127.0.0.1"), to) && toHex(to).startsWith("00000000000000000000ffff7f000001"));
  // The buffer holds an address and nothing else, so reading only what it holds would answer one.
  const long = granted("127.0.0.1");
  long.host = bytesOf("127.0.0.1");
  long.hostLength = 10;
  t.ok("a host length one past its buffer is none", !relay.address(long, to));
  // Every byte but the last has its string, so leaving the last out would answer 127.0.0.1.
  while (toI32(relay.verifier.chars.length) > 58) {
    relay.verifier.chars.pop();
  }
  t.ok("a host whose bytes the table holds is still an address", relay.address(granted("127.0.0.1"), to));
  t.ok("a host with a byte past the table is none", !relay.address(granted("127.0.0.1z"), to));
};

/**
 * Every check of opening a relay and of its address guards.
 * @param t the suite the checks report to
 */
export const openChecks = (t: Suite): void => {
  const fd: i32 = rigRelaySocket();
  refusedServer(t, fd);
  hostGuards(t, fd);
  t.ok("the relay's socket closes", netClose(fd) === n32(0));
};
