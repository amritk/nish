// The server's handshake flight under loss (QUIC-8): a probe timeout sends
// it twice, so one more lost datagram does not cost another doubled probe
// timeout (RFC 9002 §6.2.4); a client that shows it lacks it gets it again
// at once, a bounded number of times (§6.2.3); and the anti-amplification
// limit holds both (RFC 9000 §8.1). The clock starts at an epoch time in
// milliseconds, as a carrier's does, and the network is the test: it drops
// what the check says it drops and nothing else.
import { Suite } from "nish/testing";
import { QUIC_FRAME_CRYPTO, QUIC_FRAME_PING, quicPushTypeOnly } from "nish/net/quic-frame";
import { quicEncodeTransportParameters } from "nish/net/quic-conn-params";
import { QUIC_CONN_EARLY_RESENDS, QUIC_CONN_HANDSHAKE_PROBES, QUIC_STATE_CONNECTED, QuicConnection } from "nish/net/quic";
import { TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule";
import { fromHex } from "../crypto_x509/hex";
import { n32, n64 } from "../net_quic_frame/typed";
import {
  CLIENT_SCID,
  QcClient,
  qcCrypto,
  qcDrain,
  qcExchange,
  qcFinishedPacket,
  qcHandshake,
  qcHello,
  qcInitial,
  qcParams,
  qcReadFlight,
  qcSendHello,
} from "../net_quic_conn/client";
import { qcDefaultConfig, qcServer } from "../net_quic_conn/common";
import { quicPushAck } from "nish/net/quic-frame";
import { qcHybridHello, qcReceive } from "../net_quic_conn/client";
import { cat, clientHello, extAlpn, extKeyShare, extQuic, extSignatureAlgorithms, extSupportedGroups, extSupportedVersions, transcriptHash } from "../net_tls_common/client";
import { TLS_GROUP_X25519, TLS_GROUP_X25519MLKEM768, TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, TLS_VERSION_13 } from "nish/net/tls/codec";
import { rcAck, rcCount, rcLose, rcSign } from "./conn";

/** When every check here starts: 2025-10-09 in milliseconds since the epoch. */
const HS_T0: i64 = 1760000000000;
/** The first probe timeout with no RTT sample: kInitialRtt 333 + 4 × 166 ms (RFC 9002 §6.2.1). */
const HS_PTO: i64 = 997;

/** A client and its ClientHello, the client's clock at `HS_T0`. */
class HsPair {
  conn: QuicConnection;
  c: QcClient;
  hello: u8[];

  constructor() {
    this.conn = qcServer(qcDefaultConfig());
    const scid: u8[] = fromHex(CLIENT_SCID);
    this.c = new QcClient(TLS_AES_128_GCM_SHA256, scid);
    this.c.now = HS_T0;
    this.hello = qcHello(
      [TLS_AES_128_GCM_SHA256],
      "nish-echo",
      quicEncodeTransportParameters(qcParams(scid, n64(65536)))
    );
    this.c.before = this.hello;
  }
}

/** The ClientHello in a 1200-byte Initial, as the client's first or a repeat of it. */
const hsHello = (p: HsPair): u8[] => qcInitial(p.c, qcCrypto(n64(0), p.hello), n32(1200));

/** A payload of one PING. */
const hsPing = (): u8[] => {
  const ping: u8[] = [];
  quicPushTypeOnly(ping, QUIC_FRAME_PING);
  return ping;
};

/** The ClientHello sent, the server signing as asked, and its whole first flight lost. Answers the datagrams lost. */
const hsLoseFlight = (p: HsPair): i32 => {
  p.conn.receive(hsHello(p), p.c.now);
  rcSign(p.conn);
  return rcLose(p.conn, p.c.now);
};

/** The ClientHello sent and the server's first flight read whole. */
const hsReadFlight = (p: HsPair): void => {
  qcReadFlight(p.c, qcSendHello(p.conn, p.c, p.hello, n64(0), p.hello), n32(0));
};

/** How many of the client's long-header payloads from `from` on carry a CRYPTO frame. */
const hsCryptoPayloads = (c: QcClient, from: i32): i32 => {
  let n: i32 = 0;
  for (let k: i32 = from; k < toI32(c.longPayloads.length); k++) {
    if (k >= 0 && rcCount(c.longPayloads[k], QUIC_FRAME_CRYPTO) > n32(0)) {
      n++;
    }
  }
  return n;
};

/** What the server answered a client datagram with: how many datagrams, and how many of their long-header payloads carry CRYPTO data. */
class HsAnswer {
  sent: i32 = 0;
  crypto: i32 = 0;
}

/** The ClientHello repeated at `HS_T0 + at`, and what the server answers. */
const hsRepeatHello = (p: HsPair, at: i64): HsAnswer => {
  const out = new HsAnswer();
  const payloads: i32 = toI32(p.c.longPayloads.length);
  p.c.now = HS_T0 + at;
  out.sent = qcExchange(p.conn, p.c, hsHello(p));
  out.crypto = hsCryptoPayloads(p.c, payloads);
  return out;
};

/** The client's Finished, which completes the handshake once it has read the flight from `c.datagrams[from ..]`. */
const hsFinish = (p: HsPair, from: i32): boolean => {
  if (!qcReadFlight(p.c, from, n32(0))) {
    return false;
  }
  qcExchange(p.conn, p.c, qcFinishedPacket(p.c));
  return p.conn.state === QUIC_STATE_CONNECTED;
};

/**
 * Defect 3 of the interop runner's `handshakeloss` case against quic-go: the
 * first flight lost, and of the first probe timeout's datagrams every one
 * but the last. With one probe a probe timeout, that one was lost here and
 * the next came a doubled probe timeout later, 997 × 3 ms after the flight;
 * now the handshake completes at the first, 997 ms after it.
 */
const hsSecondProbeArrives = (t: Suite): void => {
  const p = new HsPair();
  t.eqI32("the first flight is one datagram, and the network loses it", hsLoseFlight(p), n32(1));
  t.eqI64("the probe timeout is 997 ms after it", p.conn.deadline(), HS_T0 + HS_PTO);
  p.c.now = p.conn.deadline();
  p.conn.handleTimer(p.c.now);
  t.ok("the first probe goes out, and the network loses it too", p.conn.takeDatagram(p.c.now) !== null);
  const from: i32 = toI32(p.c.datagrams.length);
  t.eqI32("a second follows it at the same probe timeout", qcDrain(p.conn, p.c), n32(1));
  t.ok("from the second alone the client completes the handshake", hsFinish(p, from));
};

/** Both datagrams of a handshake probe elicit an acknowledgement, and carry the flight's CRYPTO data (§6.2.4). */
const hsProbePair = (t: Suite): void => {
  const p = new HsPair();
  hsLoseFlight(p);
  p.c.now = HS_T0 + HS_PTO;
  p.conn.handleTimer(p.c.now);
  const from: i32 = toI32(p.c.datagrams.length);
  const initialFrom: i32 = toI32(p.c.longPayloads.length);
  t.eqI32("a probe timeout during the handshake sends two datagrams", qcDrain(p.conn, p.c), QUIC_CONN_HANDSHAKE_PROBES);
  t.eqI32(
    "the Initial of each carries the ServerHello, which elicits an ACK",
    hsCryptoPayloads(p.c, initialFrom),
    QUIC_CONN_HANDSHAKE_PROBES
  );
  // Read with the handshake keys, both datagrams open in full: an Initial and a Handshake packet each.
  t.ok("the client accepts the flight", qcReadFlight(p.c, from, n32(0)));
  t.eqI32("each datagram's Handshake packet carries CRYPTO data too", hsCryptoPayloads(p.c, n32(0)), n32(4));
  qcExchange(p.conn, p.c, qcFinishedPacket(p.c));
  t.eqI32("and the handshake completes", p.conn.state, QUIC_STATE_CONNECTED);
};

/**
 * A client Initial repeating the ClientHello, which the server already read,
 * shows the client did not get the server's Initial flight: the server sends
 * it again at once, before any probe timeout, at most `QUIC_CONN_EARLY_RESENDS`
 * times a connection (§6.2.3).
 */
const hsDuplicateHello = (t: Suite): void => {
  const p = new HsPair();
  hsLoseFlight(p);
  const from: i32 = toI32(p.c.datagrams.length);
  const first: HsAnswer = hsRepeatHello(p, n64(300));
  t.eqI32("a repeated ClientHello brings the flight again at once, in one datagram", first.sent, n32(1));
  t.eqI32("its Initial carries the ServerHello", first.crypto, n32(1));
  t.eqI32("with no probe timeout", p.conn.recovery.ptoCount, n32(0));
  const second: HsAnswer = hsRepeatHello(p, n64(400));
  t.eqI32("a second before any ACK brings one datagram more", second.sent, n32(1));
  t.eqI32("with the ServerHello again", second.crypto, n32(1));
  t.eqI32("which is QUIC_CONN_EARLY_RESENDS of them", p.conn.earlyResends, QUIC_CONN_EARLY_RESENDS);
  const third: HsAnswer = hsRepeatHello(p, n64(500));
  t.eqI32("a third is answered with one datagram", third.sent, n32(1));
  t.eqI32("an ACK alone: the cap is reached", third.crypto, n32(0));
  t.ok("the client completes the handshake from an early copy", hsFinish(p, from));
};

/** What does not ask for the flight early: a PING, and a repeat once the flight is acknowledged. */
const hsNoEarlyResend = (t: Suite): void => {
  const p = new HsPair();
  hsLoseFlight(p);
  const payloads: i32 = toI32(p.c.longPayloads.length);
  p.c.now = HS_T0 + n64(300);
  t.eqI32("a PING in an Initial is acknowledged", qcExchange(p.conn, p.c, qcInitial(p.c, hsPing(), n32(1200))), n32(1));
  t.eqI32("but repeats nothing the server read, so the flight waits for the probe timeout", hsCryptoPayloads(p.c, payloads), n32(0));
  t.eqI32("and no early resend is spent", p.conn.earlyResends, n32(0));

  const q = new HsPair();
  hsReadFlight(q);
  q.conn.receive(qcInitial(q.c, rcAck(n64(0), q.c.largestInitial, n64(0)), n32(1200)), q.c.now);
  const repeat: HsAnswer = hsRepeatHello(q, n64(0));
  t.eqI32("a repeated ClientHello once the server's Initial is acknowledged brings no CRYPTO data", repeat.crypto, n32(0));
  t.eqI32("nor spends an early resend", q.conn.earlyResends, n32(0));
};

/**
 * An ack-eliciting Handshake packet while the server's Handshake data is in
 * flight: the client has the Handshake keys but may not have the rest, so
 * the server's Handshake data goes again at once. One that acknowledges it
 * all asks for nothing.
 */
const hsHandshakePing = (t: Suite): void => {
  const p = new HsPair();
  hsReadFlight(p);
  let payloads: i32 = toI32(p.c.longPayloads.length);
  p.c.now = HS_T0 + n64(50);
  t.eqI32(
    "a Handshake PING with the server's Handshake data unacknowledged brings one datagram",
    qcExchange(p.conn, p.c, qcHandshake(p.c, hsPing())),
    n32(1)
  );
  t.eqI32("with that data again", hsCryptoPayloads(p.c, payloads), n32(1));
  const acked: u8[] = rcAck(n64(0), p.c.largestHandshake, n64(0));
  quicPushTypeOnly(acked, QUIC_FRAME_PING);
  payloads = toI32(p.c.longPayloads.length);
  qcExchange(p.conn, p.c, qcHandshake(p.c, acked));
  t.eqI32("one that acknowledges it all brings no CRYPTO data", hsCryptoPayloads(p.c, payloads), n32(0));
  t.eqI32("and spends no early resend", p.conn.earlyResends, n32(1));
  qcExchange(p.conn, p.c, qcFinishedPacket(p.c));
  t.eqI32("the handshake completes", p.conn.state, QUIC_STATE_CONNECTED);
};

/**
 * Before the client's address is validated the server sends at most three
 * times what it received (RFC 9000 §8.1), probes included: a probe the limit
 * forbids waits, owed, until the client sends more.
 */
const hsAmplification = (t: Suite): void => {
  const p = new HsPair();
  hsLoseFlight(p);
  t.eqI64("1200 bytes in allow 3600 out, and the flight took 1200", p.conn.bytesSent, n64(1200));
  p.c.now = HS_T0 + HS_PTO;
  p.conn.handleTimer(p.c.now);
  t.eqI32("the first probe timeout's two datagrams fit what is left", rcLose(p.conn, p.c.now), QUIC_CONN_HANDSHAKE_PROBES);
  t.eqI64("exactly", p.conn.bytesSent, n64(3600));
  t.ok("so the server is blocked", p.conn.amplificationBlocked());
  // Past where the second probe timeout would be, 997 + 2 × 997 ms after the flight.
  p.c.now = HS_T0 + n64(4000);
  p.conn.handleTimer(p.c.now);
  t.eqI32("and arms no probe timeout while it is (RFC 9002 §6.2.2.1)", p.conn.recovery.ptoCount, n32(1));
  t.ok("so it has still sent nothing", p.conn.takeDatagram(p.c.now) === null);
  const none: u8[] = [];
  p.conn.receive(qcInitial(p.c, none, n32(500)), p.c.now);
  t.ok("500 bytes of PADDING from the client unblock it", !p.conn.amplificationBlocked());
  t.eqI32("and the second probe timeout, already past, fires", p.conn.recovery.ptoCount, n32(2));
  t.eqI32("and of its two datagrams the limit lets one go", rcLose(p.conn, p.c.now), n32(1));
  t.ok("the server never sends more than three times what it received", p.conn.bytesSent <= p.conn.bytesReceived * n64(3));
  t.ok("the other is still owed", p.conn.handshake.probes === n32(1) && p.conn.initial.probes === n32(1));
  p.conn.receive(qcInitial(p.c, none, n32(500)), p.c.now);
  t.eqI32("and goes once the client sends more", rcLose(p.conn, p.c.now), n32(1));
  t.ok("still inside the limit", p.conn.bytesSent <= p.conn.bytesReceived * n64(3));
};


/** `bytes[from .. to)`. */
const hsPart = (bytes: u8[], from: i32, to: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = from; k < to && k < toI32(bytes.length); k++) {
    if (k >= 0) {
      out.push(bytes[k]);
    }
  }
  return out;
};

/** The server's datagrams taken, the `k`th lost for each `k` in `lost` and the rest read by the client. */
const hsDeliver = (conn: QuicConnection, c: QcClient, lost: i32[]): void => {
  let k: i32 = 0;
  let out: u8[] | null = conn.takeDatagram(c.now);
  while (out !== null) {
    if (lost.indexOf(k) < 0) {
      c.datagrams.push(out);
      qcReceive(c, out);
    }
    k++;
    out = conn.takeDatagram(c.now);
  }
};

/** How many packets the server's Initial space has in flight, or -1 when it has none to count. */
const hsInitialInFlight = (conn: QuicConnection): i32 => {
  const sent = conn.recovery.space(n32(0));
  return sent === null ? n32(-1) : sent.inFlight;
};

/**
 * The interop runner's `handshakeloss` case against ngtcp2 after #3082: the
 * server's preference for X25519MLKEM768 costs a HelloRetryRequest, and the
 * hybrid flight that follows is three datagrams. With the HelloRetryRequest
 * lost once, the flight's last datagram lost, and the probe timeout's whole
 * burst lost, the client acknowledges the flight's first two Initials and an
 * early resend: every Initial carrying the flight's tail is then declared
 * lost, so the Initial space has nothing in flight, and the Handshake probes
 * the client cannot acknowledge without that tail keep the congestion window
 * full. The tail waited on the window forever and the server sent only
 * Handshake probes; now a space whose lost CRYPTO data is queued probes too.
 */
const hsHybridTailLost = (t: Suite): void => {
  const scid: u8[] = fromHex(CLIENT_SCID);
  const params: u8[] = quicEncodeTransportParameters(qcParams(scid, n64(65536)));
  const conn = qcServer(qcDefaultConfig());
  const c = new QcClient(TLS_AES_128_GCM_SHA256, scid);
  c.now = HS_T0;
  const none: u8[][] = [];
  const noKeys: i32[] = [];
  const hello1: u8[] = clientHello([TLS_AES_128_GCM_SHA256], [
    extSupportedVersions([TLS_VERSION_13]),
    extSupportedGroups([TLS_GROUP_X25519MLKEM768, TLS_GROUP_X25519]),
    extSignatureAlgorithms([TLS_SIGNATURE_ECDSA_SECP256R1_SHA256]),
    extKeyShare(noKeys, none),
    extAlpn(["nish-echo"]),
    extQuic(params),
  ]);
  conn.receive(qcInitial(c, qcCrypto(n64(0), hello1), n32(1200)), c.now);
  hsDeliver(conn, c, [n32(0)]);
  c.now = conn.deadline();
  conn.handleTimer(c.now);
  const kept: i32[] = [];
  hsDeliver(conn, c, kept);
  const hrr: u8[] = cat([c.cryptoInitial]);
  t.ok("the HelloRetryRequest, lost once, arrives at the probe timeout", toI32(hrr.length) > n32(0));
  // The client's second ClientHello, split over two Initials as a hybrid share needs.
  const hello2: u8[] = qcHybridHello([TLS_AES_128_GCM_SHA256], params);
  c.before = cat([[toU8(254), toU8(0), toU8(0), toU8(32)], transcriptHash(n32(32), hello1), hrr, hello2]);
  const half: i32 = toI32(hello2.length) / 2;
  const base: i64 = toI64(toI32(hello1.length));
  c.now = c.now + n64(30);
  conn.receive(qcInitial(c, cat([rcAck(n64(1), n64(2), n64(0)), qcCrypto(base, hsPart(hello2, n32(0), half))]), n32(1200)), c.now);
  conn.receive(qcInitial(c, qcCrypto(base + toI64(half), hsPart(hello2, half, toI32(hello2.length))), n32(1200)), c.now);
  rcSign(conn);
  // The flight is packets 3, 4 and 5; the network loses the third datagram.
  const flight: i32 = toI32(c.datagrams.length);
  hsDeliver(conn, c, [n32(2)]);
  const read: i32 = toI32(c.cryptoInitial.length);
  c.now = conn.deadline();
  conn.handleTimer(c.now);
  t.ok("the probe timeout sends, and the network loses all of it", rcLose(conn, c.now) > n32(0));
  // The client repeats its first half 40 ms on, and is answered by an early resend, packet 8.
  c.now = c.now + n64(40);
  conn.receive(qcInitial(c, qcCrypto(base, hsPart(hello2, n32(0), half)), n32(1200)), c.now);
  hsDeliver(conn, c, kept);
  // It acknowledges 3, 4 and 8, which declares every Initial with the tail lost.
  c.now = c.now + n64(30);
  const ack: u8[] = [];
  quicPushAck(ack, [n64(8), n64(8), n64(3), n64(4)], n32(2), n64(0));
  conn.receive(qcInitial(c, ack, n32(1200)), c.now);
  hsDeliver(conn, c, kept);
  t.eqI32("the Initial space has nothing in flight", hsInitialInFlight(conn), n32(0));
  t.ok("while the flight's tail waits to be sent again", conn.initial.cryptoResendLow >= n64(0));
  t.ok("and the client still lacks it", toI32(c.cryptoInitial.length) === read);
  c.now = conn.deadline();
  conn.handleTimer(c.now);
  hsDeliver(conn, c, kept);
  t.ok("the next probe timeout sends the tail, and the client has it", toI32(c.cryptoInitial.length) > read);
  t.eqI32("so it has the whole flight", toI32(c.cryptoInitial.length), toI32(hrr.length) + n32(1178));
  t.ok("and reads it", qcReadFlight(c, flight, toI32(hrr.length)));
  qcExchange(conn, c, qcFinishedPacket(c));
  t.ok("and its Finished completes the handshake", conn.state === QUIC_STATE_CONNECTED);
};

/** Every check of the handshake flight under loss. */
export const recoveryHandshakeChecks = (t: Suite): void => {
  hsSecondProbeArrives(t);
  hsProbePair(t);
  hsDuplicateHello(t);
  hsNoEarlyResend(t);
  hsHandshakePing(t);
  hsAmplification(t);
  hsHybridTailLost(t);
};
