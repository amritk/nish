// `nish/net/http3-server`'s `flush` when several connections have something to
// send: it hands the flights of all of them to the kernel in one batch, and
// these checks hold what that must not change. Each client gets its own
// datagrams, readable under its own keys, with their ECN marks; one the kernel
// refuses costs no other client a byte; one with a lot to send leaves the next
// its whole flight; and a slot closing in the same flush keeps its own close.
import { udpRecvFrom, udpSendTo } from "nish:net";
import { Secret, secret, wipe } from "nish:secret";
import { Suite } from "nish/testing";
import { H3_STREAM_CONTROL, H3_STREAM_QPACK_DECODER, H3_STREAM_QPACK_ENCODER } from "nish/net/http3-frame";
import { H3_END, H3_ERROR, H3_NEED_MORE, Http3Connection } from "nish/net/http3";
import { Http3Server } from "nish/net/http3-server";
import { QUIC_ERROR_STREAM_LIMIT, QUIC_FRAME_ACK_ECN, QUIC_FRAME_CONNECTION_CLOSE, QUIC_FRAME_CONNECTION_CLOSE_APP, quicPushStream } from "nish/net/quic-frame";
import { QUIC_RECOVERY_ECN_CAPABLE } from "nish/net/quic-recovery";
import { n32, n64 } from "../net_quic_frame/typed";
import { QcFound, qcFind } from "../net_quic_conn/common";
import { qcReceive, qcShort } from "../net_quic_conn/client";
import { leafPrivate } from "../net_tls_common/server";
import { qmPlain } from "../net_quic_memory/meter";
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientSettings, h3Pattern, h3QuicConfig, h3Varint } from "../net_http3/peer";
import { Lean, LoopServer, leanHandshake, leanPacket } from "./loopback";

/** What one client read from its socket after a flush. */
class Read {
  /** Datagrams that arrived, and how many of them opened under this client's keys. */
  datagrams: i32 = 0;
  opened: i32 = 0;
  bytes: i32 = 0;
  /** Datagrams marked ECT(0), and datagrams from another port than the server's. */
  marked: i32 = 0;
  strange: i32 = 0;
}

/** `count` clients with a finished handshake and their control streams open, in slots 0 on, or none if one failed. */
const connected = (loop: LoopServer, limits: H3Limits, count: i32): Lean[] => {
  const all: Lean[] = [];
  for (let k: i32 = 0; k < count; k++) {
    const l = new Lean(loop);
    l.c.now = n64(1000) + toI64(k) * n64(500);
    if (!leanHandshake(l, limits, qmPlain())) {
      return [];
    }
    const control: u8[] = h3Cat([h3Varint(H3_STREAM_CONTROL), h3ClientSettings(n64(-1))]);
    const open: u8[] = [];
    quicPushStream(open, CLIENT_CONTROL, n64(0), control, n32(0), toI32(control.length), false);
    quicPushStream(open, CLIENT_ENCODER, n64(0), h3Varint(H3_STREAM_QPACK_ENCODER), n32(0), n32(1), false);
    quicPushStream(open, CLIENT_DECODER, n64(0), h3Varint(H3_STREAM_QPACK_DECODER), n32(0), n32(1), false);
    leanPacket(l, open, qmPlain());
    all.push(l);
  }
  return all;
};

/** Sends every client's request on stream 0, marked `ecn` where the platform marks; whether it did. */
const asked = (all: Lean[], ecn: i32): boolean => {
  let marks: boolean = true;
  for (const l of all) {
    const payload: u8[] = [];
    quicPushStream(payload, n64(0), n64(0), l.request, n32(0), toI32(l.request.length), true);
    const d: u8[] = qcShort(l.c, payload);
    if (udpSendTo(l.fd, d, n32(0), toI32(d.length), l.to, n32(0), ecn) < 0) {
      marks = false;
      udpSendTo(l.fd, d, n32(0), toI32(d.length), l.to, n32(0), n32(0));
    }
  }
  return marks;
};

/** Reads requests, and responds with `body`, until `count` were answered; flushes nothing. Answers how many were. */
const answer = (loop: LoopServer, now: i64, count: i32, body: u8[], names: u8[][], values: u8[][]): i32 => {
  const server: Http3Server = loop.server;
  let answered: i32 = 0;
  for (let round: i32 = 0; round < 64 && answered < count; round++) {
    loop.arrival.arrived();
    const key: Secret<u8[]> = secret(leafPrivate());
    server.receive(now, key);
    wipe(key);
    let slot: i32 = server.ready();
    while (slot >= 0) {
      const h3: Http3Connection = server.connection(slot);
      let event: i32 = h3.next();
      while (event !== H3_NEED_MORE && event !== H3_ERROR) {
        if (event === H3_END) {
          h3.respond(h3.stream, n32(200), names, values, false);
          h3.writeData(h3.stream, body, n32(0), toI32(body.length), true);
          answered++;
        }
        event = h3.next();
      }
      slot = server.ready();
    }
  }
  return answered;
};

/** Everything waiting on the client's socket, opened with its keys; waits for the first unless `quiet`. */
const readAll = (l: Lean, quiet: boolean): Read => {
  const r = new Read();
  if (!quiet) {
    l.wait.arrived();
  }
  let n: i32 = udpRecvFrom(l.fd, l.rx, n32(0), n32(65536), l.from, l.meta);
  while (n >= 0) {
    const datagram: u8[] = [];
    for (let k: i32 = 0; k < n; k++) {
      datagram.push(l.rx[k]);
    }
    r.datagrams += n32(1);
    r.bytes += n;
    r.opened += qcReceive(l.c, datagram) > 0 ? n32(1) : n32(0);
    r.marked += l.meta[1] === 2 ? n32(1) : n32(0);
    r.strange += toI32(l.from[16]) * 256 + toI32(l.from[17]) === l.loop.port ? n32(0) : n32(1);
    n = udpRecvFrom(l.fd, l.rx, n32(0), n32(65536), l.from, l.meta);
  }
  return r;
};

/** One flush for three clients, the clients' requests and the server's datagrams both marked ECT(0). */
const shared = (t: Suite): void => {
  const limits = new H3Limits();
  const loop = new LoopServer(h3QuicConfig(limits), n32(4), n32(0));
  const all: Lean[] = connected(loop, limits, n32(3));
  if (!t.eqI32("three clients connected to one server", toI32(all.length), n32(3))) {
    return;
  }
  const marks: boolean = asked(all, n32(2));
  const now: i64 = n64(3000);
  const answered: i32 = answer(loop, now, n32(3), h3Pattern(n32(3000)), all[0].names, all[0].values);
  t.eqI32("each asks before the server flushes", answered, n32(3));
  for (let k: i32 = 0; k < 3; k++) {
    // The clients' ACKs so far carried no counts, which ends marking
    // (§13.4.2.1); a client that reports them keeps the path capable.
    loop.server.quic(k).recovery.ecnState = QUIC_RECOVERY_ECN_CAPABLE;
  }
  loop.server.flush(now);
  let own: i32 = 0;
  let marked: i32 = 0;
  let counted: i32 = 0;
  for (let k: i32 = 0; k < 3; k++) {
    const l: Lean = all[k];
    const before: i32 = toI32(l.c.appPayloads.length);
    const r: Read = readAll(l, false);
    if (r.bytes > 3000 && r.opened === r.datagrams && r.strange === 0) {
      own++;
    }
    if (loop.server.quic(k).ecnMarking ? r.marked === r.datagrams : r.marked === 0) {
      marked++;
    }
    const since: u8[][] = [];
    for (let p: i32 = before; p < toI32(l.c.appPayloads.length); p++) {
      since.push(l.c.appPayloads[p]);
    }
    const ack: QcFound = qcFind(since, QUIC_FRAME_ACK_ECN);
    if (ack.found === marks) {
      counted++;
    }
  }
  t.eqI32("one flush: each client reads its own response, whole, from the server's port", own, n32(3));
  t.eqI32("every datagram of it with its ECT(0) mark, where the platform marks", marked, n32(3));
  t.eqI32("and an ACK that counts the mark its own request came with", counted, n32(3));
  loop.server.stop();
};

/** The middle one of three clients at an address the kernel refuses: the batch stops there, and the other two are still sent their own. */
const refused = (t: Suite): void => {
  const limits = new H3Limits();
  const loop = new LoopServer(h3QuicConfig(limits), n32(4), n32(0));
  const all: Lean[] = connected(loop, limits, n32(3));
  if (toI32(all.length) !== 3) {
    t.fail("three clients before a refused send", "a handshake failed");
    return;
  }
  asked(all, n32(0));
  const now: i64 = n64(3000);
  answer(loop, now, n32(3), h3Pattern(n32(3000)), all[0].names, all[0].values);
  // 255.255.255.255, which a socket without SO_BROADCAST may not send to.
  const to: u8[] = loop.server.quic(n32(1)).sendAddress();
  for (let k: i32 = 12; k < 16; k++) {
    to[k] = toU8(255);
  }
  loop.server.flush(now);
  const first: Read = readAll(all[0], false);
  const third: Read = readAll(all[2], false);
  const middle: Read = readAll(all[1], true);
  t.ok("a client the kernel refuses to send to costs the one in the slot below it nothing", first.bytes > 3000 && first.opened === first.datagrams);
  t.ok("nor the one in the slot above: both responses still go in that flush", third.bytes > 3000 && third.opened === third.datagrams);
  t.eqI32("and its own datagrams reach nobody", middle.datagrams, n32(0));
  loop.server.stop();
};

/** Eight clients with `size` bytes each, more in all than the send buffer holds: each gets as much as the first. */
const crowded = (t: Suite, size: i32): void => {
  const limits = new H3Limits();
  const loop = new LoopServer(h3QuicConfig(limits), n32(8), n32(0));
  const all: Lean[] = connected(loop, limits, n32(8));
  if (toI32(all.length) !== 8) {
    t.fail("eight clients for a crowded flush", "a handshake failed");
    return;
  }
  asked(all, n32(0));
  const now: i64 = n64(6000);
  answer(loop, now, n32(8), h3Pattern(size), all[0].names, all[0].values);
  loop.server.flush(now);
  let bytes: string = "";
  let least: i32 = n32(1000000);
  let most: i32 = 0;
  let total: i32 = 0;
  for (const l of all) {
    const r: Read = readAll(l, false);
    least = r.bytes < least ? r.bytes : least;
    most = r.bytes > most ? r.bytes : most;
    total += r.bytes;
    bytes = `${bytes} ${r.datagrams}:${r.bytes}`;
  }
  t.eqStr(`eight clients with ${size} bytes each, more than one batch holds, and each gets as much as the others in one flush`, least === most && total > n32(76800) ? "even" : bytes, "even");
  loop.server.stop();
};

/** A slot that closes in the flush that answers another: each client gets its own. */
const closing = (t: Suite): void => {
  const limits = new H3Limits();
  const loop = new LoopServer(h3QuicConfig(limits), n32(4), n32(0));
  const all: Lean[] = connected(loop, limits, n32(2));
  if (toI32(all.length) !== 2) {
    t.fail("two clients before a close", "a handshake failed");
    return;
  }
  const one: Lean[] = [all[1]];
  asked(one, n32(0));
  const now: i64 = n64(3000);
  answer(loop, now, n32(1), h3Pattern(n32(3000)), all[0].names, all[0].values);
  loop.server.connection(n32(0)).goaway();
  loop.server.touch(n32(0));
  loop.server.flush(now);
  loop.server.flush(now);
  const gone: Read = readAll(all[0], false);
  const kept: Read = readAll(all[1], false);
  t.ok("a slot that closes in the same flush sends its CONNECTION_CLOSE to its own client", gone.opened === gone.datagrams && qcFind(all[0].c.appPayloads, QUIC_FRAME_CONNECTION_CLOSE_APP).found);
  t.ok("while the other reads its response, and no close", kept.bytes > 3000 && kept.opened === kept.datagrams && !qcFind(all[1].c.appPayloads, QUIC_FRAME_CONNECTION_CLOSE_APP).found);
  t.eqI32("the closed slot is free, the other busy", loop.server.busy(), n32(1));
  loop.server.stop();
};

/** Buffers for one request stream, and a client that opens a second: it loses its own connection and nobody else's. */
const flooding = (t: Suite): void => {
  const limits = new H3Limits();
  limits.maxStreamsBidi = n64(1);
  limits.maxStreamsUni = n64(3);
  const loop = new LoopServer(h3QuicConfig(limits), n32(4), n32(0));
  const all: Lean[] = connected(loop, limits, n32(2));
  if (toI32(all.length) !== 2) {
    t.fail("two clients with one request stream each", "a handshake failed");
    return;
  }
  const more: u8[] = [];
  quicPushStream(more, n64(4), n64(0), all[0].request, n32(0), toI32(all[0].request.length), true);
  leanPacket(all[0], more, qmPlain());
  const one: Lean[] = [all[1]];
  asked(one, n32(0));
  const now: i64 = n64(3000);
  answer(loop, now, n32(1), h3Pattern(n32(3000)), all[1].names, all[1].values);
  loop.server.flush(now);
  const gone: Read = readAll(all[0], false);
  const kept: Read = readAll(all[1], false);
  const close: QcFound = qcFind(all[0].c.appPayloads, QUIC_FRAME_CONNECTION_CLOSE);
  t.ok("a client that opens a stream past the one it may have is closed with STREAM_LIMIT_ERROR", gone.opened === gone.datagrams && close.found && close.frame.errorCode === QUIC_ERROR_STREAM_LIMIT);
  t.ok("while the other client's request is answered", kept.bytes > 3000 && kept.opened === kept.datagrams);
  t.eqI32("and only the slot of the first is free again", loop.server.busy(), n32(1));
  loop.server.stop();
};

/** Every check of this file. */
export const batchChecks = (t: Suite): void => {
  shared(t);
  refused(t);
  // A window's worth each, then less: a slot late in the batch finds room for a part of its flight.
  crowded(t, n32(14000));
  crowded(t, n32(10600));
  closing(t);
  flooding(t);
};
