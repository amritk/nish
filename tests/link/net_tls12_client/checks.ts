// The opt-in TLS 1.2 client, `nish/net/tls/client12` under
// `nish/net/tls/client` and `nish/net/tls/record-client`, against `Server12`:
// every suite, group and signature of the profile, what the client sends and
// when, ChangeCipherSpec and HelloRequest, the record limit, and what is left
// of its secrets. What it refuses in a ServerHello and in the messages after
// it is in `tests/link/net_tls_client_refusals`.
import { Suite } from "nish/testing";
import {
  TLS_ALERT_BAD_CERTIFICATE,
  TLS_ALERT_DECRYPT_ERROR,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_GROUP_SECP256R1,
  TLS_GROUP_X25519,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA384,
  TLS_SIGNATURE_RSA_PKCS1_SHA512,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
} from "nish/net/tls/codec";
import { TLS_ALERT_BAD_RECORD_MAC } from "nish/net/tls/record";
import { TlsClientConfig } from "nish/net/tls/client";
import { Tls12ClientHandshake } from "nish/net/tls/client12";
import {
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
} from "nish/net/tls/prf12";
import {
  TLS_RECORD_AGAIN,
  TLS_RECORD_INVALID,
  TLS_RECORD_STATE_CLOSED,
  TLS_RECORD_STATE_OPEN,
} from "nish/net/tls/record-server";
import { toHex } from "../crypto_x509/hex";
import { cat, extAlpn } from "../net_tls_common/client";
import { ZERO, ascii, range } from "../net_tls_record_common/bytes";
import {
  FINISHED,
  HELLO_REQUEST,
  RECORD_ALERT,
  RECORD_CCS,
  RECORD_DATA,
  RECORD_HANDSHAKE,
  Server12,
  changeCipherSpec,
  message,
  record,
} from "./server";
import { Session, optedIn } from "./session";

const none = (): u8[] => [];

const helloRequest = (): u8[] => message(HELLO_REQUEST, none());

const isRsaSuite = (suite: i32): boolean =>
  suite === TLS12_ECDHE_RSA_AES_128_GCM_SHA256 ||
  suite === TLS12_ECDHE_RSA_AES_256_GCM_SHA384 ||
  suite === TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256;

const serverFor = (suite: i32): Server12 => {
  const server: Server12 = new Server12();
  server.suite = suite;
  if (isRsaSuite(suite)) {
    server.rsaLeaf = true;
    server.scheme = TLS_SIGNATURE_RSA_PSS_RSAE_SHA256;
  }
  return server;
};

/** A connection that has finished its handshake. */
const opened = (): Session => {
  const s: Session = new Session(optedIn(), new Server12());
  s.run();
  return s;
};

const masterWiped = (s: Session): boolean => {
  const handshake: Tls12ClientHandshake | null = s.client.tls.tls12;
  return handshake !== null && handshake.masterIsWiped();
};

/** One handshake, then a message each way and a close from each side. */
const checkConnection = (t: Suite, name: string, server: Server12): void => {
  const s: Session = new Session(optedIn(), server);
  t.eqI32(`${name}: the handshake completes`, s.run(), 0);
  t.eqStr(`${name}: the server agrees`, server.problem, "");
  t.eqI32(`${name}: the version`, s.client.tls.version(), 0x0303);
  const asked: u8[] = ascii("GET / over TLS 1.2");
  t.eqI32(`${name}: a write`, s.client.write(asked, ZERO, toI32(asked.length)), toI32(asked.length));
  t.eqStr(`${name}: the server reads it`, toHex(server.openRecord(s.take())), toHex(asked));
  s.feed(server.seal(RECORD_DATA, ascii("an answer")));
  t.eqStr(`${name}: the client reads the answer`, toHex(s.read()), toHex(ascii("an answer")));
  s.client.close();
  t.eqStr(`${name}: its close_notify`, toHex(server.openRecord(s.take())), "0100");
  s.feed(server.seal(RECORD_ALERT, [toU8(1), toU8(0)]));
  t.ok(`${name}: the server's`, s.client.peerClosed);
  s.wipe();
};

const checkSuites = (t: Suite): void => {
  const suites: i32[] = [
    TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
    TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
    TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
    TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
    TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
    TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
  ];
  for (const suite of suites) {
    checkConnection(t, `suite ${suite}, x25519`, serverFor(suite));
    const p256: Server12 = serverFor(suite);
    p256.group = TLS_GROUP_SECP256R1;
    checkConnection(t, `suite ${suite}, secp256r1`, p256);
  }
  const schemes: i32[] = [TLS_SIGNATURE_RSA_PKCS1_SHA256, TLS_SIGNATURE_RSA_PKCS1_SHA384, TLS_SIGNATURE_RSA_PKCS1_SHA512];
  for (const scheme of schemes) {
    const server: Server12 = serverFor(TLS12_ECDHE_RSA_AES_128_GCM_SHA256);
    server.scheme = scheme;
    checkConnection(t, `signature ${scheme}`, server);
  }
};

/** What the client sends at each step, and that nothing leaves before the verdict. */
const checkFlights = (t: Suite): void => {
  const waits: Session = new Session(optedIn(), new Server12());
  t.eqI32("the server's flight is taken", waits.flight(), 0);
  t.ok("and the verdict asked for", waits.asksVerdict());
  t.eqI32("with nothing sent before it", toI32(waits.take().length), 0);
  waits.client.authenticate(false);
  t.eqI32("a verdict of no", waits.client.alert, TLS_ALERT_BAD_CERTIFICATE);
  t.eqStr("sends the alert in the clear, and no key exchange", toHex(waits.take()), "1503030002022a");
  t.ok("and leaves no master secret", masterWiped(waits));

  const spoiled: Server12 = new Server12();
  spoiled.spoilsSignature = true;
  const forged: Session = new Session(optedIn(), spoiled);
  t.eqI32("a ServerKeyExchange with a bad signature still asks for the verdict", forged.flight(), 0);
  forged.client.authenticate(true);
  t.eqI32("and is refused whatever the verdict", forged.client.alert, TLS_ALERT_DECRYPT_ERROR);
  t.eqStr("before any key exchange", toHex(forged.take()), "15030300020233");

  const asks: Server12 = new Server12();
  asks.asksCertificate = true;
  const asked: Session = new Session(optedIn(), asks);
  t.eqI32("a server that asks for a certificate", asked.run(), 0);
  t.eqStr("is answered with an empty one, and no CertificateVerify", asks.clientCertificateHex, "000000");
  t.eqStr("and both sides agree", asks.problem, "");

  // The whole flight in one record, then a byte at a time.
  const joined: Session = new Session(optedIn(), new Server12());
  const flight: u8[] = cat(joined.server.flight(joined.hello));
  joined.server.transcript = cat([joined.server.transcript, flight]);
  t.eqI32("a flight in one record", joined.feed(record(RECORD_HANDSHAKE, flight)), 0);
  joined.accept();
  joined.feed(cat([changeCipherSpec(), joined.server.finished()]));
  t.eqI32("opens too", joined.client.state, TLS_RECORD_STATE_OPEN);
  const slow: Session = new Session(optedIn(), new Server12());
  const bytes: u8[] = slow.server.send(slow.server.flight(slow.hello));
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    slow.feed(range(bytes, k, k + 1));
  }
  slow.accept();
  const last: u8[] = cat([changeCipherSpec(), slow.server.finished()]);
  for (let k: i32 = 0; k < toI32(last.length); k++) {
    slow.feed(range(last, k, k + 1));
  }
  t.eqI32("and a byte at a time", slow.client.state, TLS_RECORD_STATE_OPEN);

  const h2: TlsClientConfig = optedIn();
  h2.alpn = ["h2", "http/1.1"];
  const named: Server12 = new Server12();
  named.extensions.push(extAlpn(["http/1.1"]));
  const alpn: Session = new Session(h2, named);
  t.eqI32("a server that picks a protocol", alpn.run(), 0);
  t.eqStr("has it named", alpn.client.tls.alpn(), "http/1.1");
};

/** The one ChangeCipherSpec, and the key change it stands for. */
const checkKeyChange = (t: Suite): void => {
  const early: Session = new Session(optedIn(), new Server12());
  early.flight();
  t.eqI32("a ChangeCipherSpec before the verdict waits for it", early.feed(changeCipherSpec()), 0);
  t.eqI32("and is read once the client's own Finished is sealed", early.accept(), 0);
  t.eqStr("under the keys both sides hold", early.server.problem, "");
  t.eqI32("so the server's Finished opens the connection", early.feed(early.server.finished()), 0);
  t.eqI32("as it would have", early.client.state, TLS_RECORD_STATE_OPEN);

  const first: Session = new Session(optedIn(), new Server12());
  first.feed(changeCipherSpec());
  t.eqI32("a ChangeCipherSpec before a TLS 1.2 ServerHello", first.flight(), TLS_ALERT_UNEXPECTED_MESSAGE);

  const inside: Session = new Session(optedIn(), new Server12());
  const messages: u8[][] = inside.server.flight(inside.hello);
  inside.feed(record(RECORD_HANDSHAKE, messages[0]));
  t.eqI32("a ChangeCipherSpec inside the server's flight", inside.feed(changeCipherSpec()), TLS_ALERT_UNEXPECTED_MESSAGE);

  const twice: Session = new Session(optedIn(), new Server12());
  twice.untilFinished();
  t.eqI32("the ChangeCipherSpec", twice.feed(changeCipherSpec()), 0);
  t.eqI32("a second one", twice.feed(changeCipherSpec()), TLS_ALERT_UNEXPECTED_MESSAGE);

  const empty: Session = new Session(optedIn(), new Server12());
  empty.untilFinished();
  t.eqI32("an empty ChangeCipherSpec", empty.feed(record(RECORD_CCS, none())), TLS_ALERT_UNEXPECTED_MESSAGE);
  const other: Session = new Session(optedIn(), new Server12());
  other.untilFinished();
  t.eqI32("a ChangeCipherSpec of 2", other.feed(record(RECORD_CCS, [toU8(2)])), TLS_ALERT_UNEXPECTED_MESSAGE);
  const long: Session = new Session(optedIn(), new Server12());
  long.untilFinished();
  t.eqI32("a ChangeCipherSpec of two bytes", long.feed(record(RECORD_CCS, [toU8(1), toU8(1)])), TLS_ALERT_UNEXPECTED_MESSAGE);

  const missing: Session = new Session(optedIn(), new Server12());
  missing.untilFinished();
  const finished: u8[] = message(FINISHED, missing.server.verifyData);
  t.eqI32("a Finished in the clear, with no ChangeCipherSpec", missing.feed(record(RECORD_HANDSHAKE, finished)), TLS_ALERT_UNEXPECTED_MESSAGE);
  const clear: Session = new Session(optedIn(), new Server12());
  clear.untilFinished();
  clear.feed(changeCipherSpec());
  const open: u8[] = message(FINISHED, clear.server.verifyData);
  t.eqI32("a Finished in the clear after it", clear.feed(record(RECORD_HANDSHAKE, open)), TLS_ALERT_BAD_RECORD_MAC);

  const partial: Session = new Session(optedIn(), new Server12());
  partial.untilFinished();
  partial.feed(record(RECORD_HANDSHAKE, range(message(FINISHED, partial.server.verifyData), ZERO, 3)));
  t.eqI32("part of a message before the ChangeCipherSpec", partial.feed(changeCipherSpec()), TLS_ALERT_UNEXPECTED_MESSAGE);
  const leftover: Session = new Session(optedIn(), new Server12());
  const whole: u8[] = cat([cat(leftover.server.flight(leftover.hello)), [toU8(FINISHED)]]);
  t.eqI32("bytes left behind the ServerHelloDone", leftover.feed(record(RECORD_HANDSHAKE, whole)), TLS_ALERT_UNEXPECTED_MESSAGE);

  const wrong: Session = new Session(optedIn(), new Server12());
  wrong.untilFinished();
  wrong.feed(changeCipherSpec());
  wrong.server.verifyData[0] = toU8(toI32(wrong.server.verifyData[0]) ^ 1);
  t.eqI32("a Finished that does not verify", wrong.feed(wrong.server.finished()), TLS_ALERT_DECRYPT_ERROR);
  t.ok("leaves no master secret", masterWiped(wrong));
  const trailing: Session = new Session(optedIn(), new Server12());
  trailing.untilFinished();
  trailing.feed(changeCipherSpec());
  const more: u8[] = cat([message(FINISHED, trailing.server.verifyData), [toU8(0)]]);
  t.eqI32("bytes left behind the Finished", trailing.feed(trailing.server.seal(RECORD_HANDSHAKE, more)), TLS_ALERT_UNEXPECTED_MESSAGE);
};

/**
 * The alert that ends a server's flight which stops at its ServerHello and goes
 * on with records of `piece` alone: 0 when 100 of them have not ended it.
 */
const floodedFlight = (piece: u8[]): i32 => {
  const s: Session = new Session(optedIn(), new Server12());
  let alert: i32 = s.feed(record(RECORD_HANDSHAKE, s.server.flight(s.hello)[0]));
  for (let k: i32 = 0; k < 100 && alert === 0; k++) {
    alert = s.feed(record(RECORD_HANDSHAKE, piece));
  }
  return alert;
};

/** A server may ask for a new handshake, and is not answered. */
const checkRenegotiation = (t: Suite): void => {
  const during: Session = new Session(optedIn(), new Server12());
  const messages: u8[][] = during.server.flight(during.hello);
  const asked: u8[][] = [];
  for (const one of messages) {
    asked.push(one);
    if (toI32(asked.length) < 6) {
      asked.push(helloRequest());
    }
  }
  t.eqI32("a HelloRequest behind each message before the ServerHelloDone is ignored", during.feed(during.server.send(asked)), 0);
  during.accept();
  during.feed(changeCipherSpec());
  during.feed(during.server.finished());
  t.eqI32("and is in no transcript", during.client.state, TLS_RECORD_STATE_OPEN);
  t.eqI32("one after the handshake is ignored", during.feed(during.server.seal(RECORD_HANDSHAKE, helloRequest())), 0);
  t.eqI32("two in a record are too", during.feed(during.server.seal(RECORD_HANDSHAKE, cat([helloRequest(), helloRequest()]))), 0);
  t.eqI32("and answered with nothing", toI32(during.take().length), 0);
  during.feed(during.server.seal(RECORD_DATA, ascii("still open")));
  t.eqStr("and the connection goes on", toHex(during.read()), toHex(ascii("still open")));

  const late: Session = new Session(optedIn(), new Server12());
  late.untilFinished();
  t.eqI32("one where the server owes its Finished", late.feed(record(RECORD_HANDSHAKE, helloRequest())), TLS_ALERT_UNEXPECTED_MESSAGE);

  const flood: Session = opened();
  let taken: i32 = 0;
  while (taken < 1000 && flood.feed(flood.server.seal(RECORD_HANDSHAKE, helloRequest())) === 0) {
    taken = taken + 1;
  }
  t.eqI32("a flood of them ends the connection", flood.client.alert, TLS_ALERT_UNEXPECTED_MESSAGE);
  t.ok("after a bounded number", taken > 0 && taken < 100);

  t.eqI32("a flood in the server's flight, one a record", floodedFlight(helloRequest()), TLS_ALERT_UNEXPECTED_MESSAGE);
  t.eqI32("each over two records", floodedFlight([toU8(0), toU8(0)]), TLS_ALERT_UNEXPECTED_MESSAGE);
  const many: Session = new Session(optedIn(), new Server12());
  many.feed(record(RECORD_HANDSHAKE, many.server.flight(many.hello)[0]));
  const packed: u8[][] = [];
  for (let k: i32 = 0; k < 100; k++) {
    packed.push(helloRequest());
  }
  t.eqI32("a hundred in one record", many.feed(record(RECORD_HANDSHAKE, cat(packed))), TLS_ALERT_UNEXPECTED_MESSAGE);

  const again: Session = opened();
  const hello: u8[] = again.server.flight(again.hello)[0];
  t.eqI32("a second ServerHello", again.feed(again.server.seal(RECORD_HANDSHAKE, hello)), TLS_ALERT_UNEXPECTED_MESSAGE);
  const ticket: Session = opened();
  t.eqI32("a NewSessionTicket", ticket.feed(ticket.server.seal(RECORD_HANDSHAKE, message(4, none()))), TLS_ALERT_UNEXPECTED_MESSAGE);
  const split: Session = opened();
  const half: u8[] = [toU8(0), toU8(0)];
  split.feed(split.server.seal(RECORD_HANDSHAKE, half));
  t.eqI32("a HelloRequest over two records", split.feed(split.server.seal(RECORD_HANDSHAKE, half)), 0);
  t.eqI32("leaves nothing held", split.client.tls.inputLength, 0);
  const early: Session = new Session(optedIn(), new Server12());
  t.eqI32("one before the ServerHello, where no version is known", early.feed(record(RECORD_HANDSHAKE, helloRequest())), TLS_ALERT_UNEXPECTED_MESSAGE);
  const cipher: Session = opened();
  t.eqI32("a ChangeCipherSpec in the clear", cipher.feed(changeCipherSpec()), TLS_ALERT_UNEXPECTED_MESSAGE);
};

/** A sealed record of 2^14 bytes, and the two records 20,000 bytes make. */
const FULL_RECORD: i32 = 16413;
const TWO_RECORDS: i32 = 20058;

/** What the record layer does with the keys once it has them. */
const checkRecords = (t: Suite): void => {
  const s: Session = opened();
  t.eqI32("TLS 1.2 has no KeyUpdate", s.client.keyUpdate(true), TLS_RECORD_INVALID);
  const big: u8[] = [];
  for (let k: i32 = 0; k < 20000; k++) {
    big.push(toU8(k & 255));
  }
  t.eqI32("a write past one record", s.client.write(big, ZERO, toI32(big.length)), 20000);
  const sent: u8[] = s.take();
  t.eqI32("is sealed as two", toI32(sent.length), TWO_RECORDS);
  const head: u8[] = s.server.openRecord(range(sent, ZERO, FULL_RECORD));
  const tail: u8[] = s.server.openRecord(range(sent, FULL_RECORD, toI32(sent.length)));
  t.eqStr("of the same bytes", toHex(cat([head, tail])), toHex(big));

  // The last record of a direction is the close_notify, which is why the data stops one short of the limit.
  s.client.writeProtection12.recordLimit = s.client.writeProtection12.sequence + 2;
  const one: u8[] = [toU8(7)];
  t.eqI32("the last write under the limit", s.client.write(one, ZERO, 1), 1);
  t.eqStr("is sent", toHex(s.server.openRecord(s.take())), "07");
  t.ok("the next one is not", s.client.write(one, ZERO, 1) <= 0);
  t.eqStr("a close_notify is", toHex(s.server.openRecord(s.take())), "0100");
  t.eqStr("which the server can open", s.server.problem, "");

  const altered: Session = opened();
  const data: u8[] = altered.server.seal(RECORD_DATA, ascii("altered"));
  data[14] = toU8(toI32(data[14]) ^ 1);
  t.eqI32("a record with a flipped bit", altered.feed(data), TLS_ALERT_BAD_RECORD_MAC);
  t.eqI32("gives no byte", toI32(altered.read().length), 0);
  const replayed: Session = opened();
  const kept: u8[] = replayed.server.seal(RECORD_DATA, ascii("once"));
  replayed.feed(kept);
  t.eqI32("a replayed record", replayed.feed(kept), TLS_ALERT_BAD_RECORD_MAC);

  const gone: Session = opened();
  gone.feed(gone.server.seal(RECORD_ALERT, [toU8(2), toU8(40)]));
  t.eqI32("a fatal alert from the server", gone.client.peerAlert, 40);

  const closed: Session = opened();
  closed.feed(closed.server.seal(RECORD_ALERT, [toU8(1), toU8(0)]));
  const buf: u8[] = new Array<u8>(8);
  t.eqI32("a close_notify ends the reads", closed.client.read(buf, ZERO, 8), 0);
  closed.client.close();
  t.eqI32("and the client's own the connection", closed.client.state, TLS_RECORD_STATE_CLOSED);
  const idle: Session = opened();
  t.eqI32("an open connection with nothing to read", idle.client.read(buf, ZERO, 8), TLS_RECORD_AGAIN);
};

/** What is left of a connection's TLS 1.2 secrets. */
const checkWipes = (t: Suite): void => {
  const s: Session = new Session(optedIn(), new Server12());
  s.untilFinished();
  t.ok("the master secret is held until the server's Finished", !masterWiped(s));
  s.feed(changeCipherSpec());
  s.feed(s.server.finished());
  t.ok("and is gone once it verified", masterWiped(s));
  t.ok("the traffic keys are held", s.client.readProtection12.isProtected() && s.client.writeProtection12.isProtected());
  s.client.wipe();
  t.ok("until the connection is wiped", !s.client.readProtection12.isProtected() && !s.client.writeProtection12.isProtected());
  const left: Session = new Session(optedIn(), new Server12());
  left.untilFinished();
  left.client.wipe();
  t.ok("a connection wiped inside its handshake has none either", masterWiped(left));
};

export const clientSuite = (): i32 => {
  const t: Suite = new Suite("net/tls/client12");
  checkSuites(t);
  checkFlights(t);
  checkKeyChange(t);
  checkRenegotiation(t);
  checkRecords(t);
  checkWipes(t);
  return t.done();
};
