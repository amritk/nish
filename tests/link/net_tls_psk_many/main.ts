// How many identities of one ClientHello a server tries: the first four, in
// the client's order. A good ticket in the fourth place resumes; in the fifth
// it is not tried, so the handshake is a full one and no strike is recorded.
import { Suite } from "nish/testing";
import { TlsServer } from "nish/net/tls";
import { TlsRecordServer } from "nish/net/tls/record-server";
import { filled } from "../net_tls_record_common/bytes";
import { serverEphemeral, serverRandom, tcpConfig } from "../net_tls_common/server";
import { Offer, Ring, Run, START, craftedPsk, offerOf, runOn, sealTicket, ticketState } from "../net_tls_resume/client";

/** One handshake whose offer holds `before` identities that do not open, then a good ticket. */
const runWith = (ring: Ring, before: i32): Run => {
  const good: u8[] = sealTicket(ring.key, ring.info, ticketState(craftedPsk(), "", START), START);
  const offer: Offer = offerOf(good, craftedPsk());
  offer.tickets = [];
  for (let k: i32 = 0; k < before; k++) {
    offer.tickets.push(filled(40, 3));
  }
  offer.tickets.push(good);
  offer.bindIndex = before;
  const conn = new TlsRecordServer(new TlsServer(tcpConfig([]), serverRandom(), serverEphemeral()));
  conn.tls.enableTickets();
  return runOn(conn, ring, offer, START, true, false);
};

export const main = (): i32 => {
  const t = new Suite("nish/net/tls identities");
  const ring = new Ring(64);
  const fourth: Run = runWith(ring, 3);
  t.ok("a good ticket in the fourth place resumes", fourth.open && fourth.resumed && !fourth.signed);
  t.eqI32("and identity 3 is selected", fourth.selected, toI32(3));
  t.eqI32("and one strike is live", ring.strikes.live(START), toI32(1));
  const fifth: Run = runWith(ring, 4);
  t.ok("a good ticket in the fifth place is a full handshake", fifth.open && fifth.signed && !fifth.resumed);
  t.eqI32("and no identity is selected", fifth.selected, toI32(-1));
  t.eqI32("and it records no strike", ring.strikes.live(START), toI32(1));
  ring.wipe();
  return t.done();
};
