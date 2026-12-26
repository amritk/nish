import { Suite } from "nish/testing";
import { TLS_LEVEL_APPLICATION, TLS_LEVEL_HANDSHAKE, TLS_LEVEL_INITIAL, TLS_STATE_CONNECTED, TlsServer } from "nish/net/tls";
import {
  TLS_CLIENT_STATE_CONNECTED,
  TLS_CLIENT_STATE_FAILED,
  TLS_CLIENT_STATE_WAIT_AUTH,
  TlsClient,
  TlsClientCertificate,
  TlsClientConfig,
} from "nish/net/tls/client";
import { TLS_ALERT_INTERNAL_ERROR, TLS_GROUP_X25519MLKEM768 } from "nish/net/tls/codec";
import { tlsFinishedVerifyData } from "nish/net/tls/schedule";
import { secret, wipe } from "nish:secret";
import { p256VerifySha256 } from "nish/crypto/p256";
import { x509DerSignatureRS } from "nish/crypto/x509";
import { bytesOf, toHex } from "../crypto_x509/hex";
import { bytesFrom, cat, extension, extSignatureAlgorithms, splitMessages, transcriptHash, u16, vec16, vec24, vec8 } from "../net_tls_common/client";
import { plainOrEmpty, secretHex } from "../net_tls_common/secrets";
import { leafCertificate, leafPrivate, leafPublic, newServer, signWithLeaf, tcpConfig } from "../net_tls_common/server";

const ZERO: i32 = 0;
const AES_128: i32 = 0x1301;
const AES_256: i32 = 0x1302;
const ECDSA_P256: i32 = 0x0403;
const ECDSA_P384: i32 = 0x0503;
const RSA_PSS_SHA256: i32 = 0x0804;

const bytes = (start: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < 32; k++) {
    out.push(toU8(start + k));
  }
  return out;
};

/** The 64-byte ML-KEM seed `TlsClient` takes after its two keys: `start`, `start + 1`, ... */
const mlkemSeed = (start: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < 64; k++) {
    out.push(toU8(start + k));
  }
  return out;
};

const message = (type: i32, body: u8[]): u8[] => cat([[toU8(type)], vec24(body)]);

/** What `asked` leaves for a case to check. */
class Asked {
  client: TlsClient;
  /** The handshake messages the client wrote after the server's Finished. */
  sent: u8[][];
  /** Every message up to and including the server's Finished. */
  before: u8[];
  hashLength: i32;

  constructor(client: TlsClient, sent: u8[][], before: u8[], hashLength: i32) {
    this.client = client;
    this.sent = sent;
    this.before = before;
    this.hashLength = hashLength;
  }
}

/**
 * Runs `config` against a real server's flight with a CertificateRequest put
 * after its EncryptedExtensions and its Finished computed again over that.
 * `TlsServer` never asks for a certificate, so its CertificateVerify no longer
 * covers the transcript; the caller of `authenticate` answers for that.
 */
const asked = (t: Suite, name: string, config: TlsClientConfig, schemes: i32[]): Asked => {
  const server: TlsServer = newServer(tcpConfig(["h2"]));
  const client = new TlsClient(config, bytes(1), bytes(0x40), bytes(0x60), mlkemSeed(0x80));
  client.start();
  const ch: u8[] = client.takeOutput(TLS_LEVEL_INITIAL);
  server.receive(TLS_LEVEL_INITIAL, ch, ZERO, toI32(ch.length));
  const sh: u8[] = server.takeOutput(TLS_LEVEL_INITIAL);
  signWithLeaf(server);
  const flight: u8[][] = splitMessages(server.takeOutput(TLS_LEVEL_HANDSHAKE));
  client.receive(TLS_LEVEL_INITIAL, sh, ZERO, toI32(sh.length));
  if (toI32(flight.length) !== 4) {
    t.fail(`${name}: the server's flight`, "not four messages");
    return new Asked(client, [], [], ZERO);
  }
  const request: u8[] = message(13, cat([vec8([]), vec16(extSignatureAlgorithms(schemes))]));
  const upTo: u8[] = cat([ch, sh, flight[0], request, flight[1], flight[2]]);
  const hashLength: i32 = client.suite === AES_256 ? 48 : 32;
  const verify: u8[] = plainOrEmpty(tlsFinishedVerifyData(hashLength, client.secrets().serverHandshake, transcriptHash(hashLength, upTo)));
  const finished: u8[] = message(20, verify);
  const rest: u8[] = cat([flight[0], request, flight[1], flight[2], finished]);
  t.eqI32(`${name}: the flight is taken`, client.receive(TLS_LEVEL_HANDSHAKE, rest, ZERO, toI32(rest.length)), ZERO);
  client.authenticate(true);
  return new Asked(client, splitMessages(client.takeOutput(TLS_LEVEL_HANDSHAKE)), cat([upTo, finished]), hashLength);
};

/** The client connected, and its last message is a Finished over all of `earlier`. */
const finishes = (t: Suite, name: string, run: Asked, earlier: u8[][]): void => {
  t.eqI32(`${name}: connected`, run.client.state, TLS_CLIENT_STATE_CONNECTED);
  const seen: u8[] = cat([run.before, cat(earlier)]);
  const verify: u8[] = plainOrEmpty(
    tlsFinishedVerifyData(run.hashLength, run.client.secrets().clientHandshake, transcriptHash(run.hashLength, seen)),
  );
  const count: i32 = toI32(run.sent.length);
  t.eqStr(`${name}: Finished`, count > 0 ? toHex(run.sent[count - 1]) : "", toHex(message(20, verify)));
};

/** `chain` and the first `size` bytes of the leaf's key, as a client certificate. */
const certificateOf = (chain: u8[][], size: i32): TlsClientCertificate => {
  const key = secret(leafPrivate().slice(0, size));
  const own = new TlsClientCertificate(chain, key);
  wipe(key);
  return own;
};

/** A configured certificate answers a server that takes P-256: Certificate, CertificateVerify, Finished. */
const proves = (t: Suite, name: string, suite: i32, chain: u8[][]): void => {
  const config = new TlsClientConfig("localhost", ["h2"]);
  config.suites = [suite];
  const own: TlsClientCertificate = certificateOf(chain, 32);
  config.clientCertificate = own;
  const run: Asked = asked(t, name, config, [RSA_PSS_SHA256, ECDSA_P256]);
  own.wipe();
  t.eqI32(`${name}: three messages`, toI32(run.sent.length), 3);
  if (toI32(run.sent.length) !== 3) {
    return;
  }
  const entries: u8[][] = [];
  for (const der of chain) {
    entries.push(cat([vec24(der), u16(ZERO)]));
  }
  const certificate: u8[] = message(11, cat([vec8([]), vec24(cat(entries))]));
  t.eqStr(`${name}: Certificate`, toHex(run.sent[0]), toHex(certificate));
  const proof: u8[] = run.sent[1];
  const signature: u8[] = bytesFrom(proof, 8);
  t.eqStr(
    `${name}: CertificateVerify's scheme`,
    toHex(proof.slice(0, 8)),
    toHex(cat([[15], cat([[0], u16(toI32(signature.length) + 4)]), u16(ECDSA_P256), u16(toI32(signature.length))])),
  );
  const pad: u8[] = [];
  for (let k: i32 = 0; k < 64; k++) {
    pad.push(0x20);
  }
  const hash: u8[] = transcriptHash(run.hashLength, cat([run.before, certificate]));
  const signed: u8[] = cat([pad, bytesOf("TLS 1.3, client CertificateVerify"), [0], hash]);
  t.ok(`${name}: the signature`, p256VerifySha256(leafPublic(), signed, plainOrEmpty(x509DerSignatureRS(signature))));
  finishes(t, name, run, [certificate, proof]);
};

/** No certificate the server takes: an empty Certificate, then Finished. */
const declines = (t: Suite, name: string, config: TlsClientConfig, schemes: i32[]): void => {
  const run: Asked = asked(t, name, config, schemes);
  t.eqI32(`${name}: two messages`, toI32(run.sent.length), 2);
  const certificate: u8[] = message(11, cat([vec8([]), vec24([])]));
  t.eqStr(`${name}: an empty Certificate`, toI32(run.sent.length) > 0 ? toHex(run.sent[0]) : "", toHex(certificate));
  finishes(t, name, run, [certificate]);
};

/** `chain` and `size` bytes of key as a config: `start` refuses it before a byte is written. */
const misconfigured = (t: Suite, name: string, chain: u8[][], size: i32): void => {
  const config = new TlsClientConfig("localhost", []);
  const own: TlsClientCertificate = certificateOf(chain, size);
  config.clientCertificate = own;
  const client = new TlsClient(config, bytes(1), bytes(0x40), bytes(0x60), mlkemSeed(0x80));
  t.eqI32(`${name}: refused`, client.start(), TLS_ALERT_INTERNAL_ERROR);
  t.eqI32(`${name}: nothing written`, toI32(client.takeOutput(TLS_LEVEL_INITIAL).length), ZERO);
  own.wipe();
};

const clientCertificates = (t: Suite): void => {
  const leaf: u8[] = leafCertificate();
  proves(t, "a certificate, SHA-256", AES_128, [leaf]);
  proves(t, "a certificate, SHA-384", AES_256, [leaf]);
  proves(t, "a chain of two", AES_128, [leaf, [1, 2, 3]]);

  declines(t, "none configured", new TlsClientConfig("localhost", ["h2"]), [ECDSA_P256]);
  const other = new TlsClientConfig("localhost", ["h2"]);
  const own: TlsClientCertificate = certificateOf([leaf], 32);
  other.clientCertificate = own;
  declines(t, "no scheme the client signs with", other, [ECDSA_P384, RSA_PSS_SHA256]);

  // The certificate is the caller's: a client that is wiped leaves it whole for the next one.
  const first: Asked = asked(t, "one certificate, two clients: the first", other, [ECDSA_P256]);
  first.client.wipe();
  const second: Asked = asked(t, "one certificate, two clients: the second", other, [ECDSA_P256]);
  t.eqI32("one certificate, two clients: the second is connected", second.client.state, TLS_CLIENT_STATE_CONNECTED);
  t.eqI32("one certificate, two clients: the second sends three messages", toI32(second.sent.length), 3);

  own.wipe();
  const run: Asked = asked(t, "a wiped key", other, [ECDSA_P256]);
  t.eqI32("a wiped key: failed", run.client.state, TLS_CLIENT_STATE_FAILED);
  t.eqI32("a wiped key: the alert", run.client.alert, TLS_ALERT_INTERNAL_ERROR);

  misconfigured(t, "an empty chain", [], 32);
  misconfigured(t, "an empty certificate", [leaf, []], 32);
  misconfigured(t, "a key of 31 bytes", [leaf], 31);
  const long: u8[] = [];
  for (let k: i32 = 0; k < 70000; k++) {
    long.push(0);
  }
  misconfigured(t, "a chain past the longest message", [leaf, long], 32);
};

export const main = (): i32 => {
  const t = new Suite("tls client handshake");
  const zero: i32 = 0;
  const server: TlsServer = newServer(tcpConfig(["h2"]));
  const client = new TlsClient(new TlsClientConfig("localhost", ["h2", "http/1.1"]), bytes(1), bytes(0x40), bytes(0x60), mlkemSeed(0x80));
  t.eqI32("start", client.start(), zero);
  // The default ClientHello shares X25519MLKEM768, which `TlsServer` takes
  // first: it answers with a ServerHello in one round trip, no HelloRetryRequest.
  t.eqI32("client shares X25519MLKEM768", client.shareGroup, TLS_GROUP_X25519MLKEM768);
  const ch: u8[] = client.takeOutput(TLS_LEVEL_INITIAL);
  t.eqI32("server reads CH", server.receive(TLS_LEVEL_INITIAL, ch, zero, toI32(ch.length)), zero);
  const sh: u8[] = server.takeOutput(TLS_LEVEL_INITIAL);
  t.eqI32("sign", signWithLeaf(server), zero);
  const flight: u8[] = server.takeOutput(TLS_LEVEL_HANDSHAKE);
  t.eqI32("client reads SH", client.receive(TLS_LEVEL_INITIAL, sh, zero, toI32(sh.length)), zero);
  t.eqI32("client reads flight", client.receive(TLS_LEVEL_HANDSHAKE, flight, zero, toI32(flight.length)), zero);
  t.eqI32("wait auth", client.state, TLS_CLIENT_STATE_WAIT_AUTH);
  t.eqI32("certs", toI32(client.peerCertificates().length), 1);
  t.eqI32("authenticate", client.authenticate(true), zero);
  t.eqI32("connected", client.state, TLS_CLIENT_STATE_CONNECTED);
  t.eqStr("alpn", client.alpn(), "h2");
  const fin: u8[] = client.takeOutput(TLS_LEVEL_HANDSHAKE);
  t.eqI32("server reads Finished", server.receive(TLS_LEVEL_HANDSHAKE, fin, zero, toI32(fin.length)), zero);
  t.eqI32("server connected", server.state, TLS_STATE_CONNECTED);
  t.eqStr("c ap", secretHex(client.secrets().clientApplication), secretHex(server.secrets().clientApplication));
  t.eqStr("s ap", secretHex(client.secrets().serverApplication), secretHex(server.secrets().serverApplication));
  clientCertificates(t);
  return t.done();
};
