// The ring of streams with something to send in `nish/net/quic-stream`: turns
// go to the streams that were written, in the order they became ready, however
// many others are open and idle. Driven on `QuicStreams` directly, as
// `nish/net/quic` drives it: `beginPacket`, then `putNextChunk` until nothing
// fits. The ring is a fixed array with one entry per slot, so the cases also
// cover what would lose an entry or leave a stale one: a reset, a slot used
// again, a stream waiting for credit, and the table put back for a new peer.
import { Suite } from "nish/testing";
import { QuicStreams } from "nish/net/quic-stream";
import { n32, n64 } from "../net_quic_frame/typed";

/** The peer's limits in every case but the credit ones: more than any of them sends. */
const WIDE: i64 = 65536;

/** A table of 100 client streams, every one of them open and idle. */
const openTable = (streamCredit: i64, connectionCredit: i64): QuicStreams => {
  const s = new QuicStreams(n64(100), n64(0), n64(0), n32(4096), n64(65536));
  openAll(s, streamCredit, connectionCredit);
  return s;
};

/** Opens all 100 streams: a frame for the last one opens every lower one (RFC 9000 §3.2). */
const openAll = (s: QuicStreams, streamCredit: i64, connectionCredit: i64): void => {
  const none: u8[] = [];
  s.setPeerLimits(connectionCredit, streamCredit, streamCredit, streamCredit, n64(100), n64(0));
  s.prime(n32(1200));
  s.onStream(n64(396), n64(0), none, n32(0), n32(0), false);
};

/** The streams of one packet of `room` bytes, as `id:length`, with `+` after a FIN. */
const packet = (s: QuicStreams, room: i32): string => {
  const buf: u8[] = new Array<u8>(4096);
  const said: string[] = [];
  let at: i32 = 0;
  s.beginPacket();
  while (true) {
    const next: i32 = s.putNextChunk(buf, at, room);
    if (next <= at) {
      break;
    }
    said.push(`${s.lastId}:${s.lastLength}${s.lastFin ? "+" : ""}`);
    at = next;
  }
  return said.join(" ");
};

/** How many frames `packet` listed. */
const frames = (said: string): i32 => {
  let count: i32 = 0;
  for (let k: i32 = 0; k < toI32(said.length); k += 1) {
    if (said.charCodeAt(k) === 58) {
      count += 1;
    }
  }
  return count;
};

const write = (s: QuicStreams, id: i64, length: i32, fin: boolean): void => {
  const bytes: u8[] = new Array<u8>(length);
  s.write(id, bytes, n32(0), length, fin);
};

/** Acknowledges the last chunk, which stream `id` sent, and writes as many bytes again: a stream that never runs out. */
const refill = (s: QuicStreams, id: i64): void => {
  const length: i32 = s.lastLength;
  s.chunkAcked(id, s.lastOffset, length, false);
  write(s, id, length, false);
};

/** Every check of this directory. */
export const quicStreamReadyChecks = (): i32 => {
  const t = new Suite("quic streams ready to send");

  const one: QuicStreams = openTable(WIDE, WIDE);
  t.eqStr("100 idle streams send nothing", packet(one, n32(1200)), "");
  write(one, n64(200), n32(10), false);
  t.eqStr("one stream written among 99 idle ones is the packet", packet(one, n32(1200)), "200:10");
  t.eqStr("and leaves nothing for the next", packet(one, n32(1200)), "");

  const turns: QuicStreams = openTable(WIDE, WIDE);
  write(turns, n64(240), n32(10), false);
  write(turns, n64(8), n32(10), false);
  write(turns, n64(120), n32(10), true);
  write(turns, n64(240), n32(5), false);
  t.eqStr(
    "streams go in the order they became ready, each once, not in the order of their slots",
    packet(turns, n32(1200)),
    "240:15 8:10 120:10+"
  );

  // A response goes out whole before the next one starts, in full packets.
  const whole: QuicStreams = openTable(WIDE, WIDE);
  write(whole, n64(40), n32(1500), true);
  write(whole, n64(4), n32(1500), true);
  const first: string = packet(whole, n32(1000));
  t.ok("a stream with more than a packet fills the first one alone", first.startsWith("40:") && frames(first) === 1);
  const second: string = packet(whole, n32(1000));
  t.ok("it goes on in the next packet, before the stream behind it", second.startsWith("40:") && frames(second) === 2);
  const third: string = packet(whole, n32(1000));
  t.ok("the stream behind it then sends the rest", third.startsWith("4:") && frames(third) === 1);

  // A stream refilled as fast as it sends gives way after a buffer's worth: four
  // packets carry a little less than 4096 bytes, so the fifth ends the turn.
  const greedy: QuicStreams = openTable(WIDE, WIDE);
  write(greedy, n64(40), n32(4096), false);
  write(greedy, n64(4), n32(10), true);
  let acked: i64 = n64(0);
  let alone: i32 = n32(0);
  for (let i: i32 = n32(0); i < 20; i += 1) {
    const text: string = packet(greedy, n32(1000));
    if (!text.startsWith("40:") || frames(text) !== 1) {
      break;
    }
    const length: i32 = greedy.lastLength;
    greedy.chunkAcked(n64(40), acked, length, false);
    write(greedy, n64(40), length, false);
    acked += toI64(length);
    alone += 1;
  }
  t.eqI32("a stream that is refilled as it sends gives way after a buffer's worth", alone, n32(5));

  const lost: QuicStreams = openTable(WIDE, WIDE);
  write(lost, n64(80), n32(100), true);
  packet(lost, n32(1200));
  t.eqStr("a stream with all of it in flight is not looked for", packet(lost, n32(1200)), "");
  lost.chunkLost(n64(80), n64(0), n32(100), true);
  lost.chunkLost(n64(80), n64(0), n32(100), true);
  t.eqStr("a lost chunk makes its stream ready again, once", packet(lost, n32(1200)), "80:100+");
  t.eqStr("and then it is idle", packet(lost, n32(1200)), "");
  lost.chunkAcked(n64(80), n64(0), n32(100), true);
  lost.chunkLost(n64(80), n64(0), n32(100), true);
  t.eqStr("a chunk acknowledged and then declared lost sends nothing", packet(lost, n32(1200)), "");

  // A stream sent whole has left the ring. What it lost goes before the new
  // bytes of the others, which could take a buffer's worth each first.
  const behind: QuicStreams = openTable(WIDE, WIDE);
  write(behind, n64(80), n32(100), true);
  packet(behind, n32(1200));
  write(behind, n64(4), n32(4000), true);
  write(behind, n64(8), n32(4000), true);
  packet(behind, n32(1000));
  behind.chunkLost(n64(80), n64(0), n32(100), true);
  const again: string = packet(behind, n32(1000));
  t.ok("a lost chunk goes before the new bytes of the streams that were waiting", again.startsWith("80:100+ 4:") && frames(again) === 2);

  // The same for a stream that still has new bytes, and so waits in the ring
  // behind nine others: what it lost does not wait for a turn of each.
  const midway: QuicStreams = openTable(WIDE, WIDE);
  for (let id: i64 = 0; id < 40; id += 4) {
    write(midway, id, n32(4000), false);
  }
  packet(midway, n32(1200));
  const lostAt: i64 = toI64(midway.lastLength);
  refill(midway, n64(0));
  let turn: i32 = n32(1);
  while (turn < 10 && frames(packet(midway, n32(1200))) === 1 && midway.lastId === 0) {
    turn += 1;
  }
  t.ok("a stream with new bytes left gave way to the next", turn < 10 && midway.lastId === 4);
  midway.chunkLost(n64(0), lostAt, n32(500), false);
  const resent: string = packet(midway, n32(1200));
  t.ok("what it lost goes in the next packet, not after a turn of all the others", resent.startsWith("0:500 4:"));
  let rounds: i32 = 0;
  while (rounds < 60 && (rounds === 0 || midway.lastId !== 0)) {
    packet(midway, n32(1200));
    rounds += 1;
  }
  t.ok("and its new bytes still wait for their turn", rounds > 25 && rounds < 60);

  const order: QuicStreams = openTable(WIDE, WIDE);
  write(order, n64(4), n32(100), true);
  write(order, n64(8), n32(100), true);
  write(order, n64(12), n32(100), true);
  packet(order, n32(1200));
  order.chunkLost(n64(4), n64(0), n32(100), true);
  order.chunkLost(n64(8), n64(0), n32(100), true);
  order.chunkLost(n64(12), n64(0), n32(100), true);
  t.eqStr("streams that lost a chunk are resent in the order they lost it", packet(order, n32(1200)), "4:100+ 8:100+ 12:100+");

  // Stream 80 loses the same bytes again and again. That must not start the
  // turn of stream 40 over, which is refilled as it sends, or 4 never gets one.
  const again80: QuicStreams = openTable(WIDE, WIDE);
  write(again80, n64(80), n32(10), true);
  packet(again80, n32(1200));
  write(again80, n64(40), n32(4096), false);
  write(again80, n64(4), n32(10), true);
  let given: i64 = n64(0);
  let waited: i32 = n32(0);
  for (let i: i32 = n32(0); i < 20; i += 1) {
    const text: string = packet(again80, n32(1000));
    if (text.startsWith("4:") || text.indexOf(" 4:") >= 0) {
      break;
    }
    if (again80.lastId === 40) {
      const length: i32 = again80.lastLength;
      again80.chunkAcked(n64(40), given, length, false);
      write(again80, n64(40), length, false);
      given += toI64(length);
    }
    again80.chunkLost(n64(80), n64(0), n32(10), true);
    waited += 1;
  }
  t.eqI32("a stream that keeps losing its bytes does not renew the turn of the one it goes before", waited, n32(5));

  // All that was lost is acknowledged before it is resent: the packet takes the new bytes.
  const late: QuicStreams = openTable(WIDE, WIDE);
  write(late, n64(80), n32(100), false);
  packet(late, n32(1200));
  late.chunkLost(n64(80), n64(0), n32(100), false);
  late.chunkAcked(n64(80), n64(0), n32(100), false);
  write(late, n64(80), n32(30), true);
  t.eqStr("a chunk acknowledged before its resend leaves the packet to the stream's new bytes", packet(late, n32(1200)), "80:30+");

  // A stream out of credit steps aside for the one behind it, in the same packet.
  const aside: QuicStreams = openTable(n64(20), WIDE);
  aside.onMaxStreamData(n64(8), n64(200));
  write(aside, n64(12), n32(50), true);
  write(aside, n64(8), n32(50), true);
  t.eqStr("a stream out of its own credit lets the next one send", packet(aside, n32(1200)), "12:20 8:50+");
  // The connection's credit runs out under stream 16. Stream 12 waits behind it
  // for credit too, and what it then loses needs none.
  const spent: QuicStreams = openTable(WIDE, n64(30));
  write(spent, n64(12), n32(20), false);
  packet(spent, n32(1200));
  write(spent, n64(16), n32(30), false);
  t.eqStr("a stream takes what is left of the connection's credit", packet(spent, n32(1200)), "16:10");
  write(spent, n64(12), n32(5), false);
  spent.chunkLost(n64(12), n64(0), n32(20), false);
  t.eqStr("and lets lost bytes behind it go, which need none", packet(spent, n32(1200)), "12:20");

  // The client gives the connection 500 bytes a packet, and the first stream
  // spends them all each time. That does not renew its turn: after a buffer's
  // worth, nine packets, the credit goes to the next stream.
  const thin: QuicStreams = openTable(WIDE, n64(0));
  for (let id: i64 = 0; id < 12; id += 4) {
    write(thin, id, n32(4096), false);
  }
  let whose: string = "";
  for (let i: i32 = n32(1); i <= 36; i += 1) {
    thin.onMaxData(toI64(i) * 500);
    packet(thin, n32(1200));
    if (i % 9 === 1) {
      whose = `${whose} ${thin.lastId}`;
    }
    refill(thin, thin.lastId);
  }
  t.eqStr("a stream that spends the connection's credit each time does not hold back the others", whose, " 0 4 8 0");

  // A FIN with no bytes needs no credit, so a stream that waits for some does not hold it back.
  const ending: QuicStreams = openTable(WIDE, n64(30));
  write(ending, n64(8), n32(10), false);
  packet(ending, n32(1200));
  write(ending, n64(4), n32(50), false);
  t.eqStr("a stream spends the rest of the connection's credit", packet(ending, n32(1200)), "4:20");
  write(ending, n64(8), n32(0), true);
  t.eqStr("a FIN alone goes past it, with no credit", packet(ending, n32(1200)), "8:0+");
  t.eqStr("once", packet(ending, n32(1200)), "");
  write(ending, n64(12), n32(0), true);
  t.eqStr("but not into a packet with no room for it", packet(ending, n32(2)), "");
  t.eqStr("and it goes in the next", packet(ending, n32(1200)), "12:0+");

  // Out of credit for new bytes, a stream keeps its turn while it has lost ones to send.
  const owing: QuicStreams = openTable(n64(600), WIDE);
  write(owing, n64(40), n32(700), false);
  packet(owing, n32(1200));
  write(owing, n64(4), n32(50), true);
  owing.chunkLost(n64(40), n64(0), n32(600), false);
  packet(owing, n32(400));
  const rest: string = packet(owing, n32(400));
  t.ok("a stream out of credit sends all it lost before the next one", rest.startsWith("40:") && frames(rest) === 2);

  // A credit in the way must not lose the stream's turn: nothing else would put it back.
  const credit: QuicStreams = openTable(n64(20), WIDE);
  write(credit, n64(12), n32(50), true);
  t.eqStr("a stream sends up to its credit", packet(credit, n32(1200)), "12:20");
  t.eqStr("and nothing past it", packet(credit, n32(1200)), "");
  credit.onMaxStreamData(n64(12), n64(200));
  t.eqStr("a MAX_STREAM_DATA resumes it", packet(credit, n32(1200)), "12:30+");
  const shared: QuicStreams = openTable(WIDE, n64(30));
  write(shared, n64(16), n32(30), false);
  write(shared, n64(0), n32(10), false);
  t.eqStr("streams share the connection's credit", packet(shared, n32(1200)), "16:30");
  t.eqStr("and wait when it is spent", packet(shared, n32(1200)), "");
  shared.onMaxData(n64(100));
  t.eqStr("a MAX_DATA resumes them", packet(shared, n32(1200)), "0:10");

  // A reset leaves a stale entry behind: it says nothing, and the slot's next stream still sends.
  const reused = new QuicStreams(n64(0), n64(0), n64(1), n32(4096), n64(65536));
  reused.setPeerLimits(WIDE, WIDE, WIDE, WIDE, n64(0), n64(8));
  reused.prime(n32(1200));
  const before: i64 = reused.open(false);
  write(reused, before, n32(10), false);
  reused.resetStream(before, n64(7));
  const buf: u8[] = new Array<u8>(64);
  const control: i32 = reused.putNextControl(buf, n32(0), n32(64));
  reused.controlAcked(reused.lastKind, reused.lastValue);
  const after: i64 = reused.open(false);
  t.ok("a reset stream's slot goes to the next one", control > 0 && before === n64(3) && after === n64(7));
  t.eqStr("whose first packet has nothing of the old one", packet(reused, n32(1200)), "");
  write(reused, after, n32(9), false);
  t.eqStr("and which sends what it is given", packet(reused, n32(1200)), "7:9");
  write(reused, after, n32(1), false);
  reused.resetStream(after, n64(7));
  t.eqStr("a stream reset while it waits sends no STREAM frame", packet(reused, n32(1200)), "");

  // Every slot ready at once fills the ring, and it goes round as it empties.
  const full: QuicStreams = openTable(WIDE, WIDE);
  let sent: i32 = 0;
  for (let round: i32 = 0; round < 3; round += 1) {
    for (let id: i64 = 396; id >= 0; id -= 4) {
      write(full, id, n32(1), false);
    }
    for (let k: i32 = 0; k < 10; k += 1) {
      sent += frames(packet(full, n32(100)));
    }
  }
  t.eqI32("100 streams ready at once each send once a round", sent, n32(300));

  write(full, n64(4), n32(10), false);
  full.reset();
  openAll(full, WIDE, WIDE);
  t.eqStr("a table put back for another peer has nothing to send", packet(full, n32(1200)), "");
  write(full, n64(4), n32(3), false);
  t.eqStr("and the same slot sends for the new one", packet(full, n32(1200)), "4:3");

  // What the old peer left in either ring, or of a turn, is not there for the new one.
  const spare: QuicStreams = openTable(WIDE, WIDE);
  write(spare, n64(396), n32(10), false);
  spare.reset();
  openAll(spare, WIDE, WIDE);
  write(spare, n64(4), n32(3), false);
  write(spare, n64(396), n32(5), false);
  t.eqStr("a stream that waited at the reset has no place kept in the turns", packet(spare, n32(1200)), "4:3 396:5");
  spare.chunkLost(n64(396), n64(0), n32(5), false);
  spare.reset();
  openAll(spare, WIDE, WIDE);
  write(spare, n64(4), n32(0), true);
  write(spare, n64(396), n32(0), true);
  t.eqStr("nor one among the resends", packet(spare, n32(1200)), "4:0+ 396:0+");
  write(spare, n64(8), n32(4096), false);
  packet(spare, n32(4090));
  spare.reset();
  openAll(spare, WIDE, WIDE);
  write(spare, n64(8), n32(4000), false);
  write(spare, n64(4), n32(10), false);
  packet(spare, n32(1000));
  t.ok("and the first stream has a whole turn, not what the last peer's left", packet(spare, n32(1000)).startsWith("8:"));

  // However often a stream is written or loses, it takes one place in each ring, which holds one for every stream.
  const often: QuicStreams = openTable(WIDE, WIDE);
  for (let i: i32 = 0; i < 150; i += 1) {
    write(often, n64(4), n32(1), false);
  }
  write(often, n64(396), n32(5), false);
  t.eqStr("150 writes to a stream take one place in the turns", packet(often, n32(1200)), "4:150 396:5");
  for (let i: i32 = 0; i < 150; i += 1) {
    often.chunkLost(n64(4), toI64(i), n32(1), false);
  }
  often.chunkLost(n64(396), n64(4), n32(1), false);
  t.eqStr("and 150 losses one among the resends", packet(often, n32(1200)), "4:150 396:1");
  often.chunkLost(n64(396), n64(4), n32(1), false);
  write(often, n64(0), n32(5), false);
  t.eqStr("new bytes do not go ahead of a resend that does not fit", packet(often, n32(5)), "");
  t.eqStr("which starts the next packet", packet(often, n32(1200)), "396:1 0:5");

  return t.done();
};
