// When `Http2CleartextServer.next` reads its socket. A read shorter than its
// room took all there was, so the calls that follow answer from what is held
// and leave the socket alone until one answers `H2_NEED_MORE`. The requests
// carry END_STREAM, and a peer that ends its stream right after one is still
// seen to.
import { pollWait } from "nish:net";
import { H2_ERROR, H2_NEED_MORE, H2_REQUEST, Http2Config } from "nish/net/http2";
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame";
import { Suite } from "nish/testing";
import { Wire, getOf } from "../net_http2/peer";
import { H2cLoop } from "../net_http2_cleartext/harness";

/** Waits until the socket of `slot` holds bytes to read, reading none. */
const arrived = (loop: H2cLoop, slot: i32): boolean => {
  for (let turn: i32 = 0; turn < 100; turn++) {
    const n: i32 = pollWait(loop.loop, loop.ready, 5000);
    for (let k: i32 = 0; k < n; k++) {
      if (loop.ready[2 * k] === slot) {
        return true;
      }
    }
  }
  return false;
};

/** Calls `next` until it answers a request, which it gets a response to, or has none: whether there was one. */
const request = (loop: H2cLoop, slot: i32): boolean => {
  for (let turn: i32 = 0; turn < 100; turn++) {
    const event: i32 = loop.server.next(slot);
    if (event === H2_REQUEST) {
      loop.answer(loop.server.connection(slot), event);
      return true;
    }
    if (event === H2_NEED_MORE || event === H2_ERROR) {
      return false;
    }
  }
  return false;
};

export const main = (): number => {
  const t = new Suite("http2 end stream h2c");
  const loop = new H2cLoop(new Http2Config(), 2, 10000);
  const client: i32 = loop.connect();
  const accepted: boolean = loop.awaitAccepted(1);
  t.ok("a client is accepted", accepted && loop.failure === "");
  const slot: i32 = loop.lastSlot;
  const wire = new Wire();
  const ids: i32[] = [];
  const values: i64[] = [];
  wire.preface();
  wire.settings(ids, values);
  wire.settingsAck();
  wire.headers(1, getOf("/first"), H2_FLAG_END_STREAM);
  loop.send(client, wire.take());
  t.ok("the first request arrives", arrived(loop, slot));
  loop.server.readable(slot);
  t.ok("and is read", request(loop, slot));

  wire.headers(3, getOf("/second"), H2_FLAG_END_STREAM);
  loop.send(client, wire.take());
  t.ok("a second arrives in the same round of calls", arrived(loop, slot));
  t.ok("the round ends without reading it", !request(loop, slot));
  t.ok("the socket still reports it", arrived(loop, slot));
  t.ok("the next round reads it", request(loop, slot));

  wire.headers(5, getOf("/third"), H2_FLAG_END_STREAM);
  loop.send(client, wire.take());
  t.ok("a third arrives before the round has ended", arrived(loop, slot));
  loop.server.readable(slot);
  t.ok("a round begun with readable reads it", request(loop, slot));

  // The end comes behind a request and the short read that took it.
  wire.headers(7, getOf("/last"), H2_FLAG_END_STREAM);
  loop.send(client, wire.take());
  t.ok("a last request arrives", arrived(loop, slot));
  loop.server.readable(slot);
  t.ok("and is read too", request(loop, slot));
  loop.hangUp(client);
  t.ok("the peer's end arrives", arrived(loop, slot));
  t.ok("the round ends without seeing it", !request(loop, slot) && loop.server.holds(slot));
  t.ok("the loop then closes the slot", loop.awaitClosed(1) && loop.failure === "");
  t.eqI32("four requests", loop.requests, 4);
  loop.shutdown();
  return t.done();
};
