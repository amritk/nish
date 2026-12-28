// What a client answers a server that has no TLS 1.3: every row of the version
// table in `docs/wp75-tls-client-reach.md` §2 with TLS 1.2 allowed and without,
// then every shape of a TLS 1.2 flight the profile there refuses.
import { Suite } from "nish/testing";
import { TLS_LEVEL_INITIAL } from "nish/net/tls";
import {
  TLS_ALERT_BAD_CERTIFICATE,
  TLS_ALERT_DECODE_ERROR,
  TLS_ALERT_DECRYPT_ERROR,
  TLS_ALERT_HANDSHAKE_FAILURE,
  TLS_ALERT_ILLEGAL_PARAMETER,
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_PROTOCOL_VERSION,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_ALERT_UNSUPPORTED_EXTENSION,
  TLS_GROUP_SECP256R1,
  TLS_GROUP_X25519,
  TLS_GROUP_X25519MLKEM768,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA256,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
} from "nish/net/tls/codec";
import { TlsClient, TlsClientConfig } from "nish/net/tls/client";
import {
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
} from "nish/net/tls/prf12";
import { cat, extension, u16, vec16, vec8 } from "../net_tls_common/client";
import { serverRandom } from "../net_tls_common/server";
import { ZERO, ascii, filled } from "../net_tls_record_common/bytes";
import { fromHex, toHex } from "../crypto_x509/hex";
import { INT } from "../crypto_pki/fixtures";
import { Session, counted, newClient, optedIn } from "../net_tls12_client/session";
import {
  CERTIFICATE,
  CERTIFICATE_REQUEST,
  FINISHED,
  HELLO_DONE,
  HELLO_REQUEST,
  KEY_EXCHANGE,
  RECORD_HANDSHAKE,
  SERVER_HELLO,
  Server12,
  changeCipherSpec,
  message,
  record,
} from "../net_tls12_client/server";

const none = (): u8[] => [];
const SUPPORTED_VERSIONS: i32 = 43;
const RETRY: string = "cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c";

/** The random a TLS 1.3 server that settles for less ends in (RFC 8446 §4.1.3): `last` is 01 for TLS 1.2 and 00 for less. */
const sentinelRandom = (last: string): u8[] => cat([filled(24, 7), fromHex("444f574e475244" + last)]);

const defaults = (): TlsClientConfig => {
  const config: TlsClientConfig = optedIn();
  config.allowTls12 = false;
  return config;
};

/** A ServerHello with this version, random and extensions, whole; the suite is one both versions know how to refuse. */
const serverHello = (version: i32, random: u8[], suite: i32, extensions: u8[]): u8[] =>
  message(SERVER_HELLO, cat([u16(version), random, vec8(none()), u16(suite), [toU8(0)], extensions]));

/** The same with the hello's session id echoed, as every TLS 1.3 answer must (RFC 8446 §4.1.3). */
const echoing = (version: i32, random: u8[], extensions: u8[]): u8[] =>
  message(SERVER_HELLO, cat([u16(version), random, vec8(counted(1, 32)), u16(0x1301), [toU8(0)], extensions]));

const started = (config: TlsClientConfig): TlsClient => {
  const client: TlsClient = newClient(config);
  client.start();
  return client;
};

const offer = (client: TlsClient, data: u8[]): i32 => client.receive(TLS_LEVEL_INITIAL, data, ZERO, toI32(data.length));

/** The two empty extensions the profile wants in the ServerHello. */
const profileExtensions = (): u8[] => cat([extension(23, none()), extension(0xff01, [toU8(0)])]);

/** One row of the version table, for the default client and for the opted-in one. */
const row = (t: Suite, name: string, hello: u8[], byDefault: i32, allowed: i32): void => {
  t.eqI32(name + ": by default", offer(started(defaults()), hello), byDefault);
  t.eqI32(name + ": with TLS 1.2 allowed", offer(started(optedIn()), hello), allowed);
};

const checkVersions = (t: Suite): void => {
  const suite: i32 = TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256;
  const plain: u8[] = vec16(profileExtensions());
  row(t, "a TLS 1.2 ServerHello", serverHello(0x0303, serverRandom(), suite, plain), TLS_ALERT_PROTOCOL_VERSION, 0);
  row(t, "one with no extensions at all", serverHello(0x0303, serverRandom(), suite, none()), TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_HANDSHAKE_FAILURE);
  row(t, "the TLS 1.2 sentinel", serverHello(0x0303, sentinelRandom("01"), suite, plain), TLS_ALERT_ILLEGAL_PARAMETER, TLS_ALERT_ILLEGAL_PARAMETER);
  row(t, "the TLS 1.1 sentinel", serverHello(0x0303, sentinelRandom("00"), suite, plain), TLS_ALERT_ILLEGAL_PARAMETER, TLS_ALERT_ILLEGAL_PARAMETER);
  row(t, "the TLS 1.1 sentinel under legacy_version 0x0302", serverHello(0x0302, sentinelRandom("00"), suite, plain), TLS_ALERT_ILLEGAL_PARAMETER, TLS_ALERT_ILLEGAL_PARAMETER);
  row(t, "legacy_version 0x0302", serverHello(0x0302, serverRandom(), suite, plain), TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_PROTOCOL_VERSION);
  row(t, "legacy_version 0x0300", serverHello(0x0300, serverRandom(), suite, plain), TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_PROTOCOL_VERSION);
  row(t, "legacy_version 0x0304 alone", serverHello(0x0304, serverRandom(), suite, plain), TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_PROTOCOL_VERSION);
  const names12: u8[] = vec16(cat([profileExtensions(), extension(SUPPORTED_VERSIONS, u16(0x0303))]));
  row(t, "supported_versions naming 0x0303", serverHello(0x0303, serverRandom(), suite, names12), TLS_ALERT_ILLEGAL_PARAMETER, TLS_ALERT_ILLEGAL_PARAMETER);
  const names13: u8[] = vec16(extension(SUPPORTED_VERSIONS, u16(0x0304)));
  row(t, "supported_versions naming 0x0304 under legacy_version 0x0302", echoing(0x0302, serverRandom(), names13), TLS_ALERT_ILLEGAL_PARAMETER, TLS_ALERT_ILLEGAL_PARAMETER);
  row(t, "a first HelloRetryRequest without supported_versions", echoing(0x0303, fromHex(RETRY), vec16(extension(51, u16(TLS_GROUP_SECP256R1)))), TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_PROTOCOL_VERSION);
};

/** A client the server has asked for a P-256 share, which it has sent. */
const retried = (t: Suite, config: TlsClientConfig): TlsClient => {
  const client: TlsClient = started(config);
  const extensions: u8[] = vec16(cat([extension(SUPPORTED_VERSIONS, u16(0x0304)), extension(51, u16(TLS_GROUP_SECP256R1))]));
  t.eqI32("a HelloRetryRequest", offer(client, echoing(0x0303, fromHex(RETRY), extensions)), 0);
  return client;
};

const checkRetries = (t: Suite): void => {
  const plain: u8[] = serverHello(0x0303, serverRandom(), TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256, vec16(profileExtensions()));
  t.eqI32("then a TLS 1.2 ServerHello: by default", offer(retried(t, defaults()), plain), TLS_ALERT_PROTOCOL_VERSION);
  t.eqI32("then a TLS 1.2 ServerHello: with TLS 1.2 allowed", offer(retried(t, optedIn()), plain), TLS_ALERT_ILLEGAL_PARAMETER);
  // Whatever it carries, a second one is out of its place (RFC 8446 §4.1.4).
  const bare: u8[] = echoing(0x0303, fromHex(RETRY), vec16(extension(51, u16(TLS_GROUP_X25519))));
  const whole: u8[] = echoing(0x0303, fromHex(RETRY), vec16(cat([extension(SUPPORTED_VERSIONS, u16(0x0304)), extension(51, u16(TLS_GROUP_X25519))])));
  t.eqI32("then a second one: by default", offer(retried(t, defaults()), whole), TLS_ALERT_UNEXPECTED_MESSAGE);
  t.eqI32("then a second one: with TLS 1.2 allowed", offer(retried(t, optedIn()), whole), TLS_ALERT_UNEXPECTED_MESSAGE);
  t.eqI32("then a second one without supported_versions: by default", offer(retried(t, defaults()), bare), TLS_ALERT_UNEXPECTED_MESSAGE);
  t.eqI32("then a second one without supported_versions: with TLS 1.2 allowed", offer(retried(t, optedIn()), bare), TLS_ALERT_UNEXPECTED_MESSAGE);
};

/** The body of extension `wanted` of a ClientHello, in hex; "absent" when it is not there. */
const helloExtension = (hello: u8[], wanted: i32): string => {
  let at: i32 = 4 + 2 + 32;
  at = at + 1 + toI32(hello[at]);
  at = at + 2 + ((toI32(hello[at]) << 8) | toI32(hello[at + 1]));
  at = at + 1 + toI32(hello[at]) + 2;
  while (at + 4 <= toI32(hello.length)) {
    const type: i32 = (toI32(hello[at]) << 8) | toI32(hello[at + 1]);
    const length: i32 = (toI32(hello[at + 2]) << 8) | toI32(hello[at + 3]);
    if (type === wanted) {
      return toHex(hello.slice(at + 4, at + 4 + length));
    }
    at = at + 4 + length;
  }
  return "absent";
};

const helloSuites = (hello: u8[]): string => {
  const at: i32 = 39 + toI32(hello[38]);
  const length: i32 = (toI32(hello[at]) << 8) | toI32(hello[at + 1]);
  return toHex(hello.slice(at + 2, at + 2 + length));
};

const checkOffer = (t: Suite): void => {
  const plain: Session = new Session(defaults(), new Server12());
  t.eqStr("by default the hello offers TLS 1.3 alone", helloExtension(plain.hello, SUPPORTED_VERSIONS), "020304");
  t.eqStr("no extended_master_secret", helloExtension(plain.hello, 23), "absent");
  t.eqStr("no renegotiation_info", helloExtension(plain.hello, 0xff01), "absent");
  t.eqStr("and the TLS 1.3 suites", helloSuites(plain.hello), "130113021303");
  t.eqStr("and no PKCS#1 v1.5 signature", helloExtension(plain.hello, 13), "000a04030503080408050806");
  const allowed: Session = new Session(optedIn(), new Server12());
  t.eqStr("allowed, it offers TLS 1.3 and then TLS 1.2", helloExtension(allowed.hello, SUPPORTED_VERSIONS), "0403040303");
  t.eqStr("an empty extended_master_secret", helloExtension(allowed.hello, 23), "");
  t.eqStr("an empty renegotiated_connection", helloExtension(allowed.hello, 0xff01), "00");
  t.eqStr("the six suites after the TLS 1.3 ones, and no SCSV", helloSuites(allowed.hello), "130113021303c02bc02fc02cc030cca9cca8");
  t.eqStr("PKCS#1 v1.5 signatures after the others", helloExtension(allowed.hello, 13), "001004030503080408050806040105010601");
  t.eqStr("no ec_point_formats", helloExtension(allowed.hello, 11), "absent");

  const only: TlsClientConfig = optedIn();
  only.groups = [TLS_GROUP_X25519MLKEM768];
  only.shareGroup = TLS_GROUP_X25519MLKEM768;
  t.eqI32("groups with none TLS 1.2 can use", newClient(only).start(), TLS_ALERT_INTERNAL_ERROR);
  only.allowTls12 = false;
  t.eqI32("are enough for TLS 1.3", newClient(only).start(), 0);
};

/** Runs the whole handshake with `server`, and expects it to end in `alert`. */
const refuses = (t: Suite, name: string, server: Server12, alert: i32): void => {
  const s: Session = new Session(optedIn(), server);
  t.eqI32(name, s.run(), alert);
  t.ok(name + ": nothing more is taken", s.client.write(ascii("late"), ZERO, 4) <= 0);
  s.wipe();
};

const withExtensions = (extensions: u8[][]): Server12 => {
  const server: Server12 = new Server12();
  server.extensions = extensions;
  return server;
};

const checkServerHello = (t: Suite): void => {
  const ems: u8[] = extension(23, none());
  const info: u8[] = extension(0xff01, [toU8(0)]);
  refuses(t, "no extended_master_secret", withExtensions([info]), TLS_ALERT_HANDSHAKE_FAILURE);
  refuses(t, "no renegotiation_info", withExtensions([ems]), TLS_ALERT_HANDSHAKE_FAILURE);
  refuses(t, "a renegotiated_connection that is not empty", withExtensions([ems, extension(0xff01, vec8(filled(12, 1)))]), TLS_ALERT_HANDSHAKE_FAILURE);
  refuses(t, "a renegotiation_info with no length", withExtensions([ems, extension(0xff01, none())]), TLS_ALERT_DECODE_ERROR);
  refuses(t, "an extended_master_secret with a body", withExtensions([extension(23, [toU8(0)]), info]), TLS_ALERT_DECODE_ERROR);
  refuses(t, "extended_master_secret twice", withExtensions([ems, info, ems]), TLS_ALERT_ILLEGAL_PARAMETER);
  refuses(t, "a session ticket", withExtensions([ems, info, extension(35, none())]), TLS_ALERT_UNSUPPORTED_EXTENSION);
  refuses(t, "ec_point_formats", withExtensions([ems, info, extension(11, vec8([toU8(0)]))]), TLS_ALERT_UNSUPPORTED_EXTENSION);
  refuses(t, "encrypt_then_mac", withExtensions([ems, info, extension(22, none())]), TLS_ALERT_UNSUPPORTED_EXTENSION);
  refuses(t, "ALPN that was not offered", withExtensions([ems, info, extension(16, vec16(vec8(ascii("h2"))))]), TLS_ALERT_UNSUPPORTED_EXTENSION);

  const alpn: string[] = ["http/1.1"];
  const asks: TlsClientConfig = new TlsClientConfig("localhost", alpn);
  asks.allowTls12 = true;
  const other: Session = new Session(asks, withExtensions([ems, info, extension(16, vec16(vec8(ascii("h2"))))]));
  t.eqI32("an ALPN protocol that was not offered", other.run(), TLS_ALERT_ILLEGAL_PARAMETER);

  const literal: TlsClientConfig = new TlsClientConfig("127.0.0.1", []);
  literal.allowTls12 = true;
  const named: Session = new Session(literal, withExtensions([ems, info, extension(0, none())]));
  t.eqI32("a server_name the client did not send", named.flight(), TLS_ALERT_UNSUPPORTED_EXTENSION);
  const acknowledged: Session = new Session(optedIn(), withExtensions([ems, info, extension(0, none())]));
  t.eqI32("one it did send", acknowledged.run(), 0);

  const compressed: Server12 = new Server12();
  compressed.compression = 1;
  refuses(t, "DEFLATE", compressed, TLS_ALERT_ILLEGAL_PARAMETER);
  const suites: i32[] = [0x1301, 0x1303, 0xc023, 0xc009, 0x009c, 0xc0ac, 0x00ff];
  for (const suite of suites) {
    const server: Server12 = new Server12();
    const s: Session = new Session(optedIn(), server);
    const flight: u8[][] = server.flight(s.hello);
    const picked: u8[] = flight[0];
    picked[39] = toU8(suite >> 8);
    picked[40] = toU8(suite & 255);
    t.eqI32(`the suite ${toHex(u16(suite))}`, s.feed(server.send([picked])), TLS_ALERT_ILLEGAL_PARAMETER);
  }

  const echo: Server12 = new Server12();
  const resumed: Session = new Session(optedIn(), echo);
  const idLength: i32 = toI32(resumed.hello[38]);
  t.eqI32("the ClientHello carries a session id", idLength, 32);
  echo.sessionId = resumed.hello.slice(39, 39 + idLength);
  t.eqI32("a ServerHello that echoes it", resumed.flight(), TLS_ALERT_ILLEGAL_PARAMETER);
  const fresh: Server12 = new Server12();
  fresh.sessionId = filled(32, 0xee);
  t.eqI32("one with an id of the server's own", new Session(optedIn(), fresh).run(), 0);
};

const checkKeyExchange = (t: Suite): void => {
  const zero: Server12 = new Server12();
  zero.share = filled(32, 0);
  refuses(t, "an x25519 share that gives zero", zero, TLS_ALERT_ILLEGAL_PARAMETER);
  const off: Server12 = new Server12();
  off.group = TLS_GROUP_SECP256R1;
  off.share = cat([[toU8(4)], filled(64, 5)]);
  refuses(t, "a P-256 share that is on no curve", off, TLS_ALERT_ILLEGAL_PARAMETER);
  const compressed: Server12 = new Server12();
  compressed.group = TLS_GROUP_SECP256R1;
  compressed.share = cat([[toU8(2)], filled(32, 5)]);
  refuses(t, "a compressed P-256 share", compressed, TLS_ALERT_ILLEGAL_PARAMETER);
  const hybrid: Server12 = new Server12();
  hybrid.group = TLS_GROUP_X25519MLKEM768;
  hybrid.share = filled(32, 9);
  refuses(t, "X25519MLKEM768", hybrid, TLS_ALERT_ILLEGAL_PARAMETER);
  const p384: Server12 = new Server12();
  p384.group = 24;
  p384.share = filled(97, 4);
  refuses(t, "secp384r1", p384, TLS_ALERT_ILLEGAL_PARAMETER);
  const explicit: Server12 = new Server12();
  explicit.curveType = 1;
  refuses(t, "explicit curve parameters", explicit, TLS_ALERT_ILLEGAL_PARAMETER);

  const config: TlsClientConfig = optedIn();
  config.groups = [TLS_GROUP_X25519];
  config.shareGroup = TLS_GROUP_X25519;
  const unoffered: Server12 = new Server12();
  unoffered.group = TLS_GROUP_SECP256R1;
  t.eqI32("a group the client did not offer", new Session(config, unoffered).run(), TLS_ALERT_ILLEGAL_PARAMETER);

  // SHA-1, SHA-224, P-384, Ed25519, and a PSS scheme for a PSS key.
  const schemes: i32[] = [0x0201, 0x0203, 0x0301, 0x0503, 0x0807, 0x0809];
  for (const scheme of schemes) {
    const server: Server12 = new Server12();
    server.scheme = scheme;
    refuses(t, `the signature scheme ${toHex(u16(scheme))}`, server, TLS_ALERT_ILLEGAL_PARAMETER);
  }
  const spoiled: Server12 = new Server12();
  spoiled.spoilsSignature = true;
  refuses(t, "a signature that does not verify", spoiled, TLS_ALERT_DECRYPT_ERROR);

  const rsa: Server12 = new Server12();
  rsa.rsaLeaf = true;
  rsa.scheme = TLS_SIGNATURE_RSA_PSS_RSAE_SHA256;
  refuses(t, "an RSA certificate under an ECDSA suite", rsa, TLS_ALERT_BAD_CERTIFICATE);
  const p384Leaf: Server12 = new Server12();
  p384Leaf.otherLeaf = fromHex(INT);
  refuses(t, "a P-384 certificate under an ECDSA suite", p384Leaf, TLS_ALERT_BAD_CERTIFICATE);
  const ecdsa: Server12 = new Server12();
  ecdsa.suite = TLS12_ECDHE_RSA_AES_128_GCM_SHA256;
  refuses(t, "an ECDSA certificate under an RSA suite", ecdsa, TLS_ALERT_BAD_CERTIFICATE);
  const mixed: Server12 = new Server12();
  mixed.scheme = TLS_SIGNATURE_RSA_PKCS1_SHA256;
  refuses(t, "an RSA signature under an ECDSA key", mixed, TLS_ALERT_DECRYPT_ERROR);
  const crossed: Server12 = new Server12();
  crossed.suite = TLS12_ECDHE_RSA_AES_128_GCM_SHA256;
  crossed.rsaLeaf = true;
  crossed.scheme = TLS_SIGNATURE_ECDSA_SECP256R1_SHA256;
  refuses(t, "an ECDSA signature under an RSA key", crossed, TLS_ALERT_DECRYPT_ERROR);
};

/** The client's alert for the flight `messages` makes of the server's good one. */
const reordered = (t: Suite, name: string, order: i32[], alert: i32): void => {
  const server: Server12 = new Server12();
  server.asksCertificate = true;
  const s: Session = new Session(optedIn(), server);
  const good: u8[][] = server.flight(s.hello);
  const sent: u8[][] = [];
  for (const type of order) {
    let found: boolean = false;
    for (const one of good) {
      if (!found && toI32(one[0]) === type) {
        sent.push(one);
        found = true;
      }
    }
    if (!found) {
      sent.push(message(type, none()));
    }
  }
  s.feed(server.send(sent));
  // What follows a ServerHelloDone waits for the verdict on the certificate.
  t.eqI32(name, s.asksVerdict() ? s.accept() : s.client.alert, alert);
};

const checkOrder = (t: Suite): void => {
  const out: i32 = TLS_ALERT_UNEXPECTED_MESSAGE;
  reordered(t, "no Certificate", [SERVER_HELLO, KEY_EXCHANGE], out);
  reordered(t, "no ServerKeyExchange", [SERVER_HELLO, CERTIFICATE, HELLO_DONE], out);
  reordered(t, "a CertificateRequest before the ServerKeyExchange", [SERVER_HELLO, CERTIFICATE, CERTIFICATE_REQUEST], out);
  reordered(t, "a second CertificateRequest", [SERVER_HELLO, CERTIFICATE, KEY_EXCHANGE, CERTIFICATE_REQUEST, CERTIFICATE_REQUEST], out);
  reordered(t, "a second Certificate", [SERVER_HELLO, CERTIFICATE, CERTIFICATE], out);
  reordered(t, "a second ServerHello", [SERVER_HELLO, SERVER_HELLO], out);
  reordered(t, "a CertificateStatus", [SERVER_HELLO, CERTIFICATE, 22], out);
  reordered(t, "a NewSessionTicket", [SERVER_HELLO, CERTIFICATE, KEY_EXCHANGE, 4], out);
  reordered(t, "a Finished in the clear", [SERVER_HELLO, CERTIFICATE, KEY_EXCHANGE, CERTIFICATE_REQUEST, HELLO_DONE, FINISHED], out);
  reordered(t, "a HelloRequest after the ServerHelloDone", [SERVER_HELLO, CERTIFICATE, KEY_EXCHANGE, HELLO_DONE, HELLO_REQUEST], out);
  reordered(t, "one before it", [SERVER_HELLO, HELLO_REQUEST, CERTIFICATE, HELLO_REQUEST, KEY_EXCHANGE, HELLO_REQUEST, HELLO_DONE], 0);

  const server: Server12 = new Server12();
  const s: Session = new Session(optedIn(), server);
  const flight: u8[][] = server.flight(s.hello);
  t.eqI32("a ServerHelloDone with a body", s.feed(server.send([flight[0], flight[1], flight[2], message(HELLO_DONE, [toU8(0)])])), TLS_ALERT_DECODE_ERROR);
  const request: Session = new Session(optedIn(), new Server12());
  t.eqI32("a HelloRequest with a body", request.feed(request.server.send([request.server.flight(request.hello)[0], message(HELLO_REQUEST, [toU8(0)])])), TLS_ALERT_DECODE_ERROR);
  const bare: Session = new Session(optedIn(), new Server12());
  t.eqI32("a Certificate with no certificate", bare.feed(bare.server.send([bare.server.flight(bare.hello)[0], message(CERTIFICATE, fromHex("000000"))])), TLS_ALERT_DECODE_ERROR);
  const garbage: Session = new Session(optedIn(), new Server12());
  const junk: u8[][] = garbage.server.flight(garbage.hello);
  junk[1] = message(CERTIFICATE, fromHex("000006000003010203"));
  garbage.feed(garbage.server.send(junk));
  t.eqI32("a certificate that does not parse", garbage.accept(), TLS_ALERT_BAD_CERTIFICATE);
};

/** Messages a byte too long or too short for what they hold, and good ones cut across records. */
const checkFraming = (t: Suite): void => {
  const names: string[] = ["ServerHello", "Certificate", "ServerKeyExchange"];
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    for (let change: i32 = 0; change < 2; change++) {
      const s: Session = new Session(optedIn(), new Server12());
      const flight: u8[][] = s.server.flight(s.hello);
      const good: u8[] = flight[k];
      const body: u8[] = change === 0 ? cat([good.slice(4), [toU8(0)]]) : good.slice(4, toI32(good.length) - 1);
      const name: string = change === 0 ? "a byte more" : "a byte less";
      flight[k] = message(toI32(good[0]), body);
      const alert: i32 = s.feed(s.server.send(flight));
      t.eqI32(`a ${names[k]} with ${name}`, s.asksVerdict() ? s.accept() : alert, TLS_ALERT_DECODE_ERROR);
    }
  }

  const split: Session = new Session(optedIn(), new Server12());
  let alert: i32 = 0;
  for (const one of split.server.flight(split.hello)) {
    // Inside the header, then inside the body; a ServerHelloDone has none, and is cut once.
    const inBody: i32 = 4 + ((toI32(one.length) - 4) >> 1);
    const pieces: u8[][] = [one.slice(0, 2), one.slice(2, inBody), one.slice(inBody)];
    for (const piece of pieces) {
      if (alert === 0 && toI32(piece.length) > 0) {
        alert = split.feed(record(RECORD_HANDSHAKE, piece));
      }
    }
  }
  t.eqI32("a flight whose every message is cut across records", alert, 0);
  t.ok("asks for its verdict", split.asksVerdict());
  t.eqI32("and is accepted", split.accept(), 0);
};

/** What a CertificateRequest may hold (RFC 5246 §7.4.4). */
const checkCertificateRequest = (t: Suite): void => {
  const bodies: string[] = ["0140000204030000", "014000020403000400023000", "00000204030000", "014000000000", "014000030403080000", "01400002040300020000", "014000020403000000"];
  const names: string[] = ["a good one", "one that names an authority", "one with no certificate type", "one with no scheme", "an odd list of schemes", "an empty authority", "a byte too many"];
  const alerts: i32[] = [0, 0, TLS_ALERT_DECODE_ERROR, TLS_ALERT_DECODE_ERROR, TLS_ALERT_DECODE_ERROR, TLS_ALERT_DECODE_ERROR, TLS_ALERT_DECODE_ERROR];
  for (let k: i32 = 0; k < toI32(bodies.length) && k < toI32(names.length) && k < toI32(alerts.length); k++) {
    const s: Session = new Session(optedIn(), new Server12());
    const flight: u8[][] = s.server.flight(s.hello);
    t.eqI32("a CertificateRequest: " + names[k], s.feed(s.server.send([flight[0], flight[1], flight[2], message(CERTIFICATE_REQUEST, fromHex(bodies[k]))])), alerts[k]);
  }
};

/** The server's Finished, under its keys. */
const checkFinished = (t: Suite): void => {
  const lengths: i32[] = [0, 11, 13, 32];
  for (const length of lengths) {
    const s: Session = new Session(optedIn(), new Server12());
    s.untilFinished();
    s.feed(changeCipherSpec());
    t.eqI32(`a Finished of ${length} bytes`, s.feed(s.server.seal(RECORD_HANDSHAKE, message(FINISHED, filled(length, 1)))), TLS_ALERT_DECODE_ERROR);
  }
  const wrong: Session = new Session(optedIn(), new Server12());
  wrong.untilFinished();
  wrong.feed(changeCipherSpec());
  t.eqI32("a Finished of other bytes", wrong.feed(wrong.server.seal(RECORD_HANDSHAKE, message(FINISHED, filled(12, 1)))), TLS_ALERT_DECRYPT_ERROR);
  const own: Session = new Session(optedIn(), new Server12());
  own.untilFinished();
  own.feed(changeCipherSpec());
  t.eqI32("the client's own Finished sent back", own.feed(own.server.seal(RECORD_HANDSHAKE, message(FINISHED, own.server.expected))), TLS_ALERT_DECRYPT_ERROR);
};

/** Every refusal of the TLS 1.2 client. */
export const tls12Refusals = (t: Suite): void => {
  checkVersions(t);
  checkRetries(t);
  checkOffer(t);
  checkServerHello(t);
  checkKeyExchange(t);
  checkOrder(t);
  checkFraming(t);
  checkCertificateRequest(t);
  checkFinished(t);
};
