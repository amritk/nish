// `nish/net/tls-tcp`'s client and `nish/net/tls/verify` over loopback. With
// no arguments it runs the checks: a `TlsTcpClient` against a `TlsTcpServer`
// in one loop, `tlsConnect`'s failures below TLS, and the CertificateVerify
// check on its own. With `connect <port> <name> <alpn> <groups>` it is a
// client alone for a third-party server: it runs `tlsConnectWith` to
// 127.0.0.1:<port> and prints one line of what the handshake reached. The
// `net_tls_client_tcp` block of tests/run.js drives that mode against
// openssl s_server. With `exchange <port> <how> <reply> <last>` it opens
// a client to that port and uses the blocking calls alone, as `exchange`
// below says. With `talk <port> <groups> <reply> <last>` it opens a client
// offering those groups and carries data both ways to a close, as `talk`
// below says. With `present <port> <cert> <key>` it opens a client that holds
// that PEM certificate and key, as `present` below says. With
// `upload <port> <bytes> <how>` it sends a body to a server that answers
// nothing, as `upload` below says.
//
// The loopback server sends `chain.ts`'s leaves, and the client trusts only
// its root: a good chain opens and carries data both ways to close_notify;
// a wrong name, an expired leaf, an untrusted root and a CertificateVerify
// over other bytes each fail with their own alert, which the server reads.
// `mldsa.ts` holds a chain signed with ML-DSA-65: its P-256 leaf opens, and a
// leaf with an ML-DSA-65 key of its own is refused.
import { Suite } from "nish/testing";
import { readFileSync } from "nish:fs";
import {
  NET_SO_SNDBUF,
  netAddress,
  netClose,
  netLocalPort,
  netSetOption,
  pollAdd,
  pollCreate,
  pollWait,
  tcpListen,
} from "nish:net";
import { monotonicNanos } from "nish:process";
import { Secret, secret, wipe } from "nish:secret";
import { tlsSignEcdsaP256 } from "nish/net/tls";
import {
  TLS_ALERT_BAD_CERTIFICATE,
  TLS_ALERT_DECRYPT_ERROR,
  TLS_ALERT_NO_APPLICATION_PROTOCOL,
  TLS_GROUP_SECP256R1,
  TLS_GROUP_X25519,
  TLS_GROUP_X25519MLKEM768,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_ECDSA_SECP384R1_SHA384,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA384,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA512,
} from "nish/net/tls/codec";
import { TlsClientCertificate, TlsClientConfig } from "nish/net/tls/client";
import { tlsClientCertificateFromPem } from "nish/net/tls/client-auth";
import { TLS_RECORD_DONE, TLS_RECORD_WANT_WRITE } from "nish/net/tls/record-server";
import {
  TLS_ALERT_CERTIFICATE_EXPIRED,
  TLS_ALERT_UNKNOWN_CA,
  TlsClientTrust,
  tlsClientChain,
  tlsClientSystemTrust,
  tlsVerifyCertificateVerify,
} from "nish/net/tls/verify";
import { TLS_TCP_TIMED_OUT, TlsTcpClient, tlsConnect, tlsConnectWith } from "nish/net/tls-tcp";
import { mldsa65Verify } from "nish/crypto/mldsa";
import { X509Certificate, x509ParseCertificate } from "nish/crypto/x509";
import { leafCertificate, leafPrivate } from "../net_tls_common/server";
import { chainConfig, expiredLeaf, goodLeaf, loopbackRoot } from "./chain";
import { Loop, SIGN_OTHER } from "./loop";
import { mldsaIssuedLeaf, mldsaLeaf, mldsaLeafSignature, mldsaRoot } from "./mldsa";

const CONNECTION_REFUSED: i32 = -111;
const AGAIN: i32 = -11;
const INVALID: i32 = -22;
const PIPE: i32 = -32;
const INTERNAL_ERROR: i32 = 80;
/** `mldsa65`, the TLS SignatureScheme code point for ML-DSA-65. */
const MLDSA65: i32 = 0x0905;

/** The decimal number `text` spells, or -1. */
const decimal = (text: string): i32 => {
  let n: i32 = 0;
  const length: i32 = toI32(text.length);
  if (length === 0 || length > 6) {
    return -1;
  }
  for (let k: i32 = 0; k < length; k++) {
    const digit: i32 = toI32(text.charCodeAt(k)) - 48;
    if (digit < 0 || digit > 9) {
      return -1;
    }
    n = n * 10 + digit;
  }
  return n;
};

/** An address on loopback that refuses connections: a port that was listening and is no longer. */
const refusingAddress = (): u8[] => {
  const listener: i32 = tcpListen("127.0.0.1", 0, 1);
  const port: i32 = netLocalPort(listener);
  netClose(listener);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  return addr;
};

/** The trust holding the loopback root alone. */
const rootTrust = (t: Suite): TlsClientTrust => trustOf(t, loopbackRoot());

/** The trust holding the root `der` alone. */
const trustOf = (t: Suite, der: u8[]): TlsClientTrust => {
  const roots: X509Certificate[] = [];
  const root: X509Certificate | null = x509ParseCertificate(der);
  if (root === null) {
    t.fail("chain: the root parses", "");
  } else {
    roots.push(root);
  }
  return new TlsClientTrust(roots);
};

/** The loopback handshakes, each opening or ending at the client's verdict. */
const loopbackChecks = (t: Suite): void => {
  const trust: TlsClientTrust = rootTrust(t);
  const none: X509Certificate[] = [];
  const untrusted = new TlsClientTrust(none);

  // A good chain and signature: open, and data both ways until the server's close_notify.
  const lb = new Loop(chainConfig([goodLeaf()], ["http/1.1"]));
  const good: TlsTcpClient = lb.run(new TlsClientConfig("localhost", ["h2", "http/1.1"]), trust);
  t.eqBool("open: opened", lb.opened, true);
  t.eqBool("open: suite negotiated", good.conn.tls.suite !== 0, true);
  t.eqBool("open: alpn chosen", good.conn.tls.alpnChosen === "http/1.1", true);
  t.eqBool("open: the server chose it", lb.chose === "http/1.1", true);
  t.eqBool("open: the server saw the name", lb.sawName === "localhost", true);
  t.eqBool("open: the server read all the client sent, across its key updates", lb.serverGot === "ping!?", true);
  t.eqBool("open: the client read the pong", lb.clientGot === "pong", true);
  t.eqBool("open: close_notify ends the client's stream", lb.clientEnded, true);
  t.eqI32("open: socket closed", good.fd(), -1);
  t.eqI32("open: done", good.interest(), TLS_RECORD_DONE);
  t.eqI32("open: a read after close is -32", good.read(lb.buf, 0, 4), PIPE);
  t.eqI32("keyupdate: the client read the server's answer and its request", lb.clientUpdates, 2);
  t.eqI32("keyupdate: the server read the client's request and its answer", lb.serverUpdates, 2);
  t.eqBool("open: no wake lost", lb.failure === "", true);

  // An IP literal is never sent as server_name, and is matched against the SAN's address.
  lb.run(new TlsClientConfig("127.0.0.1", ["http/1.1"]), trust);
  t.eqBool("literal: opened on the SAN's address", lb.opened, true);
  t.eqBool("literal: no server_name", lb.sawName === "", true);

  // A name the leaf does not carry.
  const host: TlsTcpClient = lb.run(new TlsClientConfig("other.test", ["http/1.1"]), trust);
  t.eqBool("host: not opened", lb.opened, false);
  t.eqI32("host: bad_certificate", host.failure(), TLS_ALERT_BAD_CERTIFICATE);
  t.eqI32("host: the server reads it", lb.peerAlert, TLS_ALERT_BAD_CERTIFICATE);

  // A root the client does not trust.
  const unknown: TlsTcpClient = lb.run(new TlsClientConfig("localhost", ["http/1.1"]), untrusted);
  t.eqBool("untrusted: not opened", lb.opened, false);
  t.eqI32("untrusted: unknown_ca", unknown.failure(), TLS_ALERT_UNKNOWN_CA);
  t.eqI32("untrusted: the server reads it", lb.peerAlert, TLS_ALERT_UNKNOWN_CA);
  t.eqBool("untrusted: no wake lost", lb.failure === "", true);

  // A protocol the server does not speak: its alert, read by the client.
  const alpn: TlsTcpClient = lb.run(new TlsClientConfig("localhost", ["h2"]), trust);
  t.eqI32("alpn: the server's no_application_protocol", alpn.failure(), TLS_ALERT_NO_APPLICATION_PROTOCOL);
  t.eqBool("alpn: no wake lost", lb.failure === "", true);

  // A CertificateVerify over other bytes, on a chain that would pass: decrypt_error.
  lb.signing = SIGN_OTHER;
  const forged: TlsTcpClient = lb.run(new TlsClientConfig("localhost", ["http/1.1"]), trust);
  t.eqBool("forged: not opened", lb.opened, false);
  t.eqI32("forged: decrypt_error", forged.failure(), TLS_ALERT_DECRYPT_ERROR);
  t.eqI32("forged: the server reads it", lb.peerAlert, TLS_ALERT_DECRYPT_ERROR);
  t.eqBool("forged: no wake lost", lb.failure === "", true);
  lb.shutdown();

  // The root sent after the leaf: still one path, and it opens.
  const sent = new Loop(chainConfig([goodLeaf(), loopbackRoot()], ["http/1.1"]));
  sent.run(new TlsClientConfig("localhost", ["http/1.1"]), trust);
  t.eqBool("root sent: opened", sent.opened, true);
  t.eqBool("root sent: no wake lost", sent.failure === "", true);
  sent.shutdown();

  // A leaf past its notAfter.
  const old = new Loop(chainConfig([expiredLeaf()], ["http/1.1"]));
  const expired: TlsTcpClient = old.run(new TlsClientConfig("localhost", ["http/1.1"]), trust);
  t.eqBool("expired: not opened", old.opened, false);
  t.eqI32("expired: certificate_expired", expired.failure(), TLS_ALERT_CERTIFICATE_EXPIRED);
  t.eqI32("expired: the server reads it", old.peerAlert, TLS_ALERT_CERTIFICATE_EXPIRED);
  old.shutdown();

  // A P-256 leaf an ML-DSA-65 root signed: the client accepts what it cannot be asked to sign with.
  const mlTrust: TlsClientTrust = trustOf(t, mldsaRoot());
  const issued = new Loop(chainConfig([mldsaIssuedLeaf()], ["http/1.1"]));
  issued.run(new TlsClientConfig("localhost", ["http/1.1"]), mlTrust);
  t.eqBool("ml-dsa issuer: opened", issued.opened, true);
  t.eqBool("ml-dsa issuer: no wake lost", issued.failure === "", true);
  issued.shutdown();

  // A leaf whose own key is ML-DSA-65: no scheme the client offers fits it.
  const mlLeaf = new Loop(chainConfig([mldsaLeaf()], ["http/1.1"]));
  const unusable: TlsTcpClient = mlLeaf.run(new TlsClientConfig("localhost", ["http/1.1"]), mlTrust);
  t.eqBool("ml-dsa leaf: not opened", mlLeaf.opened, false);
  t.eqI32("ml-dsa leaf: bad_certificate", unusable.failure(), TLS_ALERT_BAD_CERTIFICATE);
  t.eqI32("ml-dsa leaf: the server reads it", mlLeaf.peerAlert, TLS_ALERT_BAD_CERTIFICATE);
  mlLeaf.shutdown();
};

/** `tlsConnect`'s failures below TLS. */
const connectChecks = (t: Suite): void => {
  const none: X509Certificate[] = [];
  const trust = new TlsClientTrust(none);
  // Windows retries a SYN its loopback refuses for about two seconds before it
  // reports the refusal, so a 2 s deadline can end first; the wait only bounds a hang.
  const refused: TlsTcpClient = tlsConnect(refusingAddress(), "localhost", ["h2"], 10000);
  t.eqI32("connect: refused", refused.failure(), CONNECTION_REFUSED);
  t.eqBool("connect: refused, not open", refused.open(), false);
  t.eqI32("connect: refused, closed", refused.fd(), -1);

  const short: u8[] = [1, 2, 3];
  const invalid: TlsTcpClient = tlsConnect(short, "localhost", ["h2"], 2000);
  t.eqI32("connect: a short address", invalid.failure(), INVALID);
  t.eqI32("connect: a short address is done", invalid.interest(), TLS_RECORD_DONE);

  // A config the client refuses (an empty protocol) is never dialled: its alert, not the refusal.
  const badName: TlsTcpClient = tlsConnect(refusingAddress(), "localhost", [""], 2000);
  t.eqI32("connect: a refused config is not dialled", badName.failure(), INTERNAL_ERROR);
  t.eqI32("connect: a refused config has no socket", badName.fd(), -1);

  // A listener that never answers: the kernel completes the connection, the ClientHello waits.
  const silent: i32 = tcpListen("127.0.0.1", 0, 4);
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", netLocalPort(silent));
  const before: i64 = monotonicNanos();
  const waited: TlsTcpClient = tlsConnectWith(addr, new TlsClientConfig("localhost", ["h2"]), trust, 300);
  const elapsedMs: i64 = (monotonicNanos() - before) / toI64(1000000);
  t.eqI32("connect: timed out", waited.failure(), TLS_TCP_TIMED_OUT);
  t.eqBool("connect: waited the timeout", elapsedMs >= toI64(300), true);
  t.eqBool("connect: and not much more", elapsedMs < toI64(3000), true);
  t.eqI32("connect: timed out, closed", waited.fd(), -1);
  // The blocking calls on a client straight from `new`: each drives the handshake, which never ends.
  const buf: u8[] = new Array<u8>(16);
  const reading: TlsTcpClient = new TlsTcpClient(addr, new TlsClientConfig("localhost", ["h2"]), trust);
  t.eqI32("connect: readWait straight after new times out", reading.readWait(buf, 0, 16, 200), TLS_TCP_TIMED_OUT);
  t.eqBool("connect: and is still not open", reading.open(), false);
  reading.close();
  const writing: TlsTcpClient = new TlsTcpClient(addr, new TlsClientConfig("localhost", ["h2"]), trust);
  t.eqI32("connect: writeAll before the handshake times out", writing.writeAll(buf, 0, 16, 200), TLS_TCP_TIMED_OUT);
  writing.close();
  netClose(silent);
};

/** The CertificateVerify check and the chain step on their own. */
const verifyChecks = (t: Suite): void => {
  const parsed: X509Certificate | null = x509ParseCertificate(leafCertificate());
  if (parsed === null) {
    t.fail("verify: the leaf parses", "");
    return;
  }
  const leaf: X509Certificate = parsed;
  const content: u8[] = [9, 8, 7, 6, 5];
  const key: Secret<u8[]> = secret(leafPrivate());
  const signed: u8[] | null = tlsSignEcdsaP256(key, content);
  wipe(key);
  const none: u8[] = [];
  const signature: u8[] = signed === null ? none : signed;
  t.eqBool("verify: P-256 verifies", tlsVerifyCertificateVerify(leaf, TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, content, signature), true);
  const other: u8[] = [9, 8, 7, 6, 4];
  t.eqBool("verify: other content", tlsVerifyCertificateVerify(leaf, TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, other, signature), false);
  t.eqBool("verify: P-384 scheme on a P-256 key", tlsVerifyCertificateVerify(leaf, TLS_SIGNATURE_ECDSA_SECP384R1_SHA384, content, signature), false);
  t.eqBool("verify: RSA-PSS scheme on a P-256 key", tlsVerifyCertificateVerify(leaf, TLS_SIGNATURE_RSA_PSS_RSAE_SHA256, content, signature), false);
  t.eqBool("verify: ed25519, never offered", tlsVerifyCertificateVerify(leaf, 0x0807, content, signature), false);
  t.eqBool("verify: an empty signature", tlsVerifyCertificateVerify(leaf, TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, content, none), false);

  const empty: u8[][] = [];
  t.eqI32("chain: none is bad_certificate", tlsClientChain(empty, "localhost", toI64(0), tlsClientSystemTrust()), TLS_ALERT_BAD_CERTIFICATE);
  const trust: TlsClientTrust = rootTrust(t);
  const roots: X509Certificate[] = [];
  const untrusted = new TlsClientTrust(roots);
  const june2027: i64 = toI64(1811808000) * toI64(1000);
  const june2025: i64 = toI64(1748736000) * toI64(1000);
  const good: u8[][] = [goodLeaf()];
  const expired: u8[][] = [expiredLeaf()];
  t.eqI32("chain: good", tlsClientChain(good, "localhost", june2027, trust), 0);
  t.eqI32("chain: by its address", tlsClientChain(good, "127.0.0.1", june2027, trust), 0);
  t.eqI32("chain: another name", tlsClientChain(good, "other.test", june2027, trust), TLS_ALERT_BAD_CERTIFICATE);
  t.eqI32("chain: not yet valid", tlsClientChain(good, "localhost", june2025, trust), TLS_ALERT_CERTIFICATE_EXPIRED);
  t.eqI32("chain: expired", tlsClientChain(expired, "localhost", june2027, trust), TLS_ALERT_CERTIFICATE_EXPIRED);
  t.eqI32("chain: an unknown root", tlsClientChain(good, "localhost", june2027, untrusted), TLS_ALERT_UNKNOWN_CA);
  const selfSigned: u8[][] = [leafCertificate()];
  t.eqI32("chain: a self-signed leaf with no extensions is bad_certificate", tlsClientChain(selfSigned, "localhost", toI64(1767225700) * toI64(1000), trust), TLS_ALERT_BAD_CERTIFICATE);
  mldsaVerifyChecks(t, content, june2027);
};

/** ML-DSA-65 in a chain and in a CertificateVerify: an issuer may have such a key, the leaf may not. */
const mldsaVerifyChecks = (t: Suite, content: u8[], nowMs: i64): void => {
  const trust: TlsClientTrust = trustOf(t, mldsaRoot());
  t.eqI32("chain: a P-256 leaf under an ML-DSA-65 issuer", tlsClientChain([mldsaIssuedLeaf()], "localhost", nowMs, trust), 0);
  const forged: u8[] = mldsaIssuedLeaf();
  const last: i32 = toI32(forged.length) - 1;
  if (last >= 0) {
    forged[last] ^= 1;
  }
  t.eqI32("chain: its ML-DSA-65 signature altered", tlsClientChain([forged], "localhost", nowMs, trust), TLS_ALERT_BAD_CERTIFICATE);
  const leaf: X509Certificate | null = x509ParseCertificate(mldsaLeaf());
  if (leaf === null) {
    t.fail("verify: the ML-DSA-65 leaf parses", "");
    return;
  }
  const signature: u8[] = mldsaLeafSignature();
  const none: u8[] = [];
  t.eqBool("verify: the ML-DSA-65 leaf's signature is its key's", mldsa65Verify(leaf.publicKey, content, none, signature), true);
  // The five schemes the client offers, then mldsa65's own code point, which it does not.
  const schemes: i32[] = [
    TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
    TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
    TLS_SIGNATURE_ECDSA_SECP384R1_SHA384,
    TLS_SIGNATURE_RSA_PSS_RSAE_SHA384,
    TLS_SIGNATURE_RSA_PSS_RSAE_SHA512,
    MLDSA65,
  ];
  let verified: i32 = 0;
  for (const scheme of schemes) {
    if (tlsVerifyCertificateVerify(leaf, scheme, content, signature)) {
      verified++;
    }
  }
  t.eqI32("verify: an ML-DSA-65 leaf under no scheme", verified, 0);
};

/**
 * A client for `name` offering `protocols`, opened by `tlsConnectWith` to
 * 127.0.0.1:`port` with the default groups, or with `groups` "both" X25519
 * and P-256 offered and an X25519 share, "x25519" X25519 alone, "p256"
 * P-256 alone or "retry" X25519MLKEM768 and X25519 offered and an X25519
 * share, for a server that asks for the hybrid one.
 * @param port The server's port on 127.0.0.1.
 * @param name The server name to send and check.
 * @param protocols The ALPN protocols to offer.
 * @param groups "both", "x25519", "p256", "retry" or anything else for the defaults.
 * @returns The client, open or failed.
 */
const dial = (port: i32, name: string, protocols: string[], groups: string): TlsTcpClient => {
  const config = new TlsClientConfig(name, protocols);
  if (groups === "both") {
    config.groups = [TLS_GROUP_X25519, TLS_GROUP_SECP256R1];
    config.shareGroup = TLS_GROUP_X25519;
  } else if (groups === "x25519") {
    config.groups = [TLS_GROUP_X25519];
    config.shareGroup = TLS_GROUP_X25519;
  } else if (groups === "p256") {
    config.groups = [TLS_GROUP_SECP256R1];
    config.shareGroup = TLS_GROUP_SECP256R1;
  } else if (groups === "retry") {
    config.groups = [TLS_GROUP_X25519MLKEM768, TLS_GROUP_X25519];
    config.shareGroup = TLS_GROUP_X25519;
  }
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  return tlsConnectWith(addr, config, tlsClientSystemTrust(), 10000);
};

/** Connect mode: one handshake against a third-party server, and one line of what it reached. */
const connect = (port: i32, name: string, alpn: string, groups: string): i32 => {
  const protocols: string[] = [];
  if (alpn !== "-") {
    let start: i32 = 0;
    let comma: i32 = toI32(alpn.indexOf(","));
    while (comma >= 0) {
      protocols.push(alpn.substring(start, comma));
      start = comma + 1;
      comma = toI32(alpn.indexOf(",", start));
    }
    protocols.push(alpn.substring(start, toI32(alpn.length)));
  }
  const client: TlsTcpClient = dial(port, name, protocols, groups);
  const tls = client.conn.tls;
  const chose: string = tls.alpnChosen === "" ? "-" : tls.alpnChosen;
  const state: string = client.open() ? "open" : `failed ${client.failure()}`;
  console.log(`${state} suite ${tls.suite} group ${tls.shareGroup} retried ${tls.retried} scheme ${tls.scheme} alpn ${chose}`);
  client.close();
  return 0;
};

/** The bytes of ASCII `text`. */
const ascii = (text: string): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    out.push(toU8(toI32(text.charCodeAt(k))));
  }
  return out;
};

/**
 * Exchange mode: a client to a third-party server for `localhost` with the
 * blocking calls alone, opened by `tlsConnect` (`how` is "connect") or by
 * `new TlsTcpClient` and a first `readWait` that drives its handshake
 * ("fresh"). Waits 300 ms for data the server never sends, then refuses a
 * window outside its data. Writes "ping", sends a KeyUpdate asking for the
 * server's and writes "after" under its new key; reads until `reply` comes
 * (the server's KeyUpdates handled on the way), writes `last` under the key
 * it answered any request with, and reads to the end of the server's
 * stream; closes, and reads and writes once more. Prints one line of how far
 * it got: whether the last flight was still queued, each call's answer, the
 * KeyUpdates it read, and how the stream ended.
 */
const exchange = (port: i32, how: string, reply: string, last: string): i32 => {
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  const buf: u8[] = new Array<u8>(64);
  const fresh: boolean = how === "fresh";
  const client: TlsTcpClient = fresh
    ? new TlsTcpClient(addr, new TlsClientConfig("localhost", []), tlsClientSystemTrust())
    : tlsConnect(addr, "localhost", [], 10000);
  let idle: i32 = 0;
  if (fresh) {
    idle = client.readWait(buf, 0, 64, 2000);
  }
  if (!client.open()) {
    console.log(`failed ${client.failure()}`);
    client.close();
    return 0;
  }
  // Straight after `tlsConnect`, nothing of the handshake is still queued.
  const queued: boolean = client.sending();
  if (!fresh) {
    idle = client.readWait(buf, 0, 64, 300);
  }
  const ping: u8[] = ascii("ping\n");
  const after: u8[] = ascii("after\n");
  const window: i32 = client.writeAll(ping, 3, 5, 1000);
  const wrote: i32 = client.writeAll(ping, 0, toI32(ping.length), 10000);
  const updated: i32 = client.keyUpdate(true);
  const wroteAfter: i32 = client.writeAll(after, 0, toI32(after.length), 10000);
  let got: string = "";
  let n: i32 = 1;
  while (n > 0 && got.indexOf(reply) < 0) {
    n = client.readWait(buf, 0, 64, 10000);
    for (let k: i32 = 0; k < n; k++) {
      got = got + String.fromCharCode(buf[k]);
    }
  }
  const updates: i32 = client.conn.keyUpdates;
  const bye: u8[] = ascii(`${last}\n`);
  const wroteBye: i32 = client.writeAll(bye, 0, toI32(bye.length), 10000);
  let end: i32 = 1;
  while (end > 0) {
    end = client.readWait(buf, 0, 64, 10000);
  }
  client.close();
  const readClosed: i32 = client.readWait(buf, 0, 64, 1000);
  const wroteClosed: i32 = client.writeAll(ping, 0, toI32(ping.length), 1000);
  console.log(
    `open queued ${queued} idle ${idle} window ${window} wrote ${wrote} update ${updated} wrote ${wroteAfter} read ${got.indexOf(reply) >= 0 ? reply : "-"} server updates ${updates} wrote ${wroteBye} end ${end} closed ${readClosed} ${wroteClosed}`
  );
  return 0;
};

/**
 * Talk mode: a client for `localhost` offering `groups` as `dial` does, that
 * writes "ping" and reads until `reply` comes. With `last` "-" it then closes,
 * sending its own close_notify, which the server reports; otherwise it writes
 * `last` and reads to the end of the server's stream before closing. Prints
 * one line of the suite and group, what it read and how the stream ended
 * ("-" when the client ended it).
 * @param port The server's port on 127.0.0.1.
 * @param groups The groups to offer, as `dial` reads them.
 * @param reply The text that ends the read.
 * @param last The line to write after it, or "-" to close at once.
 * @returns 0; the line says how far it got.
 */
const talk = (port: i32, groups: string, reply: string, last: string): i32 => {
  const client: TlsTcpClient = dial(port, "localhost", [], groups);
  const tls = client.conn.tls;
  if (!client.open()) {
    console.log(`failed ${client.failure()}`);
    client.close();
    return 0;
  }
  const buf: u8[] = new Array<u8>(64);
  const ping: u8[] = ascii("ping\n");
  const wrote: i32 = client.writeAll(ping, 0, toI32(ping.length), 10000);
  let got: string = "";
  let n: i32 = 1;
  while (n > 0 && got.indexOf(reply) < 0) {
    n = client.readWait(buf, 0, 64, 10000);
    for (let k: i32 = 0; k < n; k++) {
      got = got + String.fromCharCode(buf[k]);
    }
  }
  let end: string = "-";
  if (last !== "-") {
    const bye: u8[] = ascii(`${last}\n`);
    client.writeAll(bye, 0, toI32(bye.length), 10000);
    let ended: i32 = 1;
    while (ended > 0) {
      ended = client.readWait(buf, 0, 64, 10000);
    }
    end = `${ended}`;
  }
  console.log(`open suite ${tls.suite} group ${tls.shareGroup} wrote ${wrote} read ${got.indexOf(reply) >= 0 ? reply : "-"} end ${end}`);
  client.close();
  return 0;
};

/**
 * Present mode: a client for `localhost` that answers a request for a
 * certificate with the one in `chainPath`, or with none for "-". Writes
 * "ping", reads until "pong" comes or the stream ends, and prints one line:
 * whether the handshake finished here, then the reply or why it never came. A
 * TLS 1.3 server checks the client after the client's handshake is over, so a
 * refusal shows there and not in the handshake.
 * @param port The server's port on 127.0.0.1.
 * @param chainPath The PEM file of the client's chain, or "-".
 * @param keyPath The PEM file of its key; not read for "-".
 * @returns 0, or 2 when the files give no usable certificate.
 */
const present = (port: i32, chainPath: string, keyPath: string): i32 => {
  const config = new TlsClientConfig("localhost", []);
  let own: TlsClientCertificate | null = null;
  if (chainPath !== "-") {
    const chain = readFileSync(chainPath);
    const key = readFileSync(keyPath);
    if (chain.isErr() || key.isErr()) {
      return 2;
    }
    own = tlsClientCertificateFromPem(chain.value, key.value);
    if (own === null) {
      return 2;
    }
  }
  config.clientCertificate = own;
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  const client: TlsTcpClient = tlsConnectWith(addr, config, tlsClientSystemTrust(), 10000);
  const opened: boolean = client.open();
  const buf: u8[] = new Array<u8>(64);
  const ping: u8[] = ascii("ping\n");
  client.writeAll(ping, 0, toI32(ping.length), 10000);
  let got: string = "";
  let n: i32 = 1;
  while (n > 0 && got.indexOf("pong") < 0) {
    n = client.readWait(buf, 0, 64, 10000);
    for (let k: i32 = 0; k < n; k++) {
      got = got + String.fromCharCode(buf[k]);
    }
  }
  console.log(`opened ${opened} ${n > 0 ? "read pong" : `refused ${client.failure()}`}`);
  client.close();
  if (own !== null) {
    own.wipe();
  }
  return 0;
};

/**
 * Upload mode: a client for `localhost` that also offers TLS 1.2. Sends `size`
 * bytes, the one at `k` being the low byte of `7 * k + (k >> 8)`, then closes its
 * side, and prints one line: whether the body went as `how` says, how much was
 * sent, and what the last read answered, which is -32 as the client has closed by
 * then. `how` is one of:
 * - `all`: `writeAll` has the whole body to send.
 * - `parts`: through a small socket buffer, `write` is called until the socket takes
 *   part of the sealed bytes offered and leaves the rest waiting.
 * - `full`: `write` is called until it takes nothing, the socket and the client's own
 *   buffer both being full. That prints `full`, for the server to start reading, and
 *   makes the socket's buffer larger, so that it has room for all that is waiting when
 *   `writeAll` is given the rest to send.
 * @param port The server's port on 127.0.0.1.
 * @param size How many bytes to send.
 * @param how `all`, `parts` or `full`.
 * @returns 0, or 1 when the handshake fails.
 */
const upload = (port: i32, size: i32, how: string): i32 => {
  const config = new TlsClientConfig("localhost", []);
  config.allowTls12 = true;
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  const client: TlsTcpClient = tlsConnectWith(addr, config, tlsClientSystemTrust(), 10000);
  if (!client.open()) {
    console.log(`failed ${client.failure()}`);
    client.close();
    return 1;
  }
  if (how !== "all") {
    netSetOption(client.fd(), NET_SO_SNDBUF, how === "parts" ? 1 : 65536);
  }
  const body: u8[] = new Array<u8>(size);
  for (let k: i32 = 0; k < toI32(body.length); k++) {
    body[k] = toU8((toI64(k) * toI64(7) + toI64(k >> 8)) & toI64(255));
  }
  let from: i32 = 0;
  let took: i32 = 1;
  while (how !== "all" && from < size && took > 0 && (how === "full" || !client.sending())) {
    took = client.write(body, from, size - from);
    from = took > 0 ? from + took : from;
  }
  let so: boolean = how === "all" || (client.sending() && client.conn.outputStart > 0);
  if (how === "full") {
    so = took === AGAIN && client.sending();
    console.log("full");
    netSetOption(client.fd(), NET_SO_SNDBUF, 262144);
    const loop: i32 = pollCreate();
    pollAdd(loop, client.fd(), TLS_RECORD_WANT_WRITE, 1);
    const ready: i32[] = new Array<i32>(2);
    so = pollWait(loop, ready, 20000) === 1 && so;
    netClose(loop);
  }
  const rest: i32 = client.writeAll(body, from, size - from, 20000);
  client.shutdown();
  const buf: u8[] = new Array<u8>(64);
  let ended: i32 = 1;
  while (ended > 0) {
    ended = client.readWait(buf, 0, 64, 20000);
  }
  console.log(`${how} ${so} sent ${rest < 0 ? rest : from + rest} end ${ended}`);
  client.close();
  return 0;
};

export const main = (): i32 => {
  if (process.argv.length === 5 && process.argv[1] === "upload") {
    const port: i32 = decimal(process.argv[2]);
    const size: i32 = decimal(process.argv[3]);
    return port > 0 && size > 0 ? upload(port, size, process.argv[4]) : 2;
  }
  if (process.argv.length === 5 && process.argv[1] === "present") {
    const port: i32 = decimal(process.argv[2]);
    return port > 0 ? present(port, process.argv[3], process.argv[4]) : 2;
  }
  if (process.argv.length === 6 && process.argv[1] === "talk") {
    const port: i32 = decimal(process.argv[2]);
    return port > 0 ? talk(port, process.argv[3], process.argv[4], process.argv[5]) : 2;
  }
  if (process.argv.length === 6 && process.argv[1] === "exchange") {
    const port: i32 = decimal(process.argv[2]);
    return port > 0 ? exchange(port, process.argv[3], process.argv[4], process.argv[5]) : 2;
  }
  if (process.argv.length === 6 && process.argv[1] === "connect") {
    const port: i32 = decimal(process.argv[2]);
    return port > 0 ? connect(port, process.argv[3], process.argv[4], process.argv[5]) : 2;
  }
  const t = new Suite("tls client tcp");
  loopbackChecks(t);
  connectChecks(t);
  verifyChecks(t);
  return t.done();
};
