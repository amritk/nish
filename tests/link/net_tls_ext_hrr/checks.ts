// HelloRetryRequest (RFC 8446 §4.1.4) and the transcript rule that goes with
// it (§4.4.1). First RFC 8448 §5: its exchange is over secp256r1, so only the
// transcript and the schedule over it can be replayed, and they are — the
// first ClientHello replaced by `message_hash`, then the HelloRetryRequest,
// the second ClientHello and the ServerHello, hashed to the value the trace's
// "tls13 c hs traffic" step prints, and the secrets derived from it.
//
// Then a constructed exchange the server can complete: a client that offers
// x25519 in `supported_groups` but sends only a secp256r1 share gets a
// HelloRetryRequest naming x25519, sends a second ClientHello with the share,
// and finishes. The HelloRetryRequest, the ServerHello and the handshake
// traffic secrets are pinned against an independent model in Python
// (hashlib, hmac and cryptography's X25519, run once for this pull request):
// the server's secrets come out of its own `restartWithMessageHash`, the
// model's out of the concatenation §4.4.1 describes.
//
// Then the two ways a retry fails: a second ClientHello still without the
// share, and one whose suites no longer allow the suite the retry chose.
//
// Last, X25519MLKEM768: a client that lists it but sends only an x25519
// share is asked for the hybrid one, which it then gets and is answered with
// a 1120-byte share; a second ClientHello still lacking it, a hybrid share
// of the wrong length, and one whose encapsulation key fails FIPS 203's
// modulus check, are illegal_parameter. Then mlkem768EncapsInto itself
// (encaps.ts).
import { Suite } from "nish/testing";
import {
  TLS_ALERT_ILLEGAL_PARAMETER,
  TLS_GROUP_X25519,
  TLS_GROUP_X25519MLKEM768,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
  TLS_VERSION_13,
  tlsEncodeHelloRetryRequest,
} from "nish/net/tls/codec";
import {
  TLS_AES_128_GCM_SHA256,
  TLS_AES_256_GCM_SHA384,
  TlsTranscript,
  tlsDeriveSecret,
  tlsEarlySecret,
  tlsHandshakeSecret,
} from "nish/net/tls/schedule";
import { Secret, secret, wipe } from "nish:secret";
import { mlkem768EncapsulationKey } from "nish/crypto/mlkem";
import { encapsIntoChecks, modulusBrokenEk } from "./encaps";
import { secretHex } from "../net_tls_common/secrets";
import { readCopy, writeCopy } from "../net_tls_common/held";
import {
  TLS_LEVEL_HANDSHAKE,
  TLS_LEVEL_INITIAL,
  TLS_STATE_CONNECTED,
  TLS_STATE_FAILED,
  TLS_STATE_WAIT_CLIENT_HELLO,
  TlsServer,
} from "nish/net/tls";
import {
  ClientView,
  GROUP_SECP256R1,
  cat,
  clientFinish,
  clientHello,
  clientShare,
  extKeyShare,
  extSignatureAlgorithms,
  extSupportedGroups,
  extSupportedVersions,
  sendHandshake,
  sendHello,
  transcriptHash,
} from "../net_tls_common/client";
import { bytesOf, toHex } from "../crypto_x509/hex";
import { leafPublic, newServer, signWithLeaf, tcpConfig } from "../net_tls_common/server";
import {
  rfc8448RetryClientHandshakeTraffic,
  rfc8448RetryClientHello1,
  rfc8448RetryClientHello2,
  rfc8448RetryEcdhe,
  rfc8448RetryHandshakeSecret,
  rfc8448RetryHelloHash,
  rfc8448RetryHelloRetryRequest,
  rfc8448RetryServerHandshakeTraffic,
  rfc8448RetryServerHello,
} from "./trace";

/** A secp256r1 share the server never reads: 0x04 then 64 bytes of 0x11. */
const secpShare = (): u8[] => {
  const out: u8[] = [toU8(4)];
  for (let k: i32 = 0; k < 64; k++) {
    out.push(toU8(0x11));
  }
  return out;
};

/** A ClientHello offering `suites`, groups secp256r1 and x25519, and shares for `shareGroups` only. */
const retryHello = (suites: i32[], shareGroups: i32[]): u8[] => {
  const keys: u8[][] = [];
  for (const group of shareGroups) {
    keys.push(group === TLS_GROUP_X25519 ? clientShare() : secpShare());
  }
  return clientHello(suites, [
    extSupportedVersions([TLS_VERSION_13]),
    extSupportedGroups([GROUP_SECP256R1, TLS_GROUP_X25519]),
    extSignatureAlgorithms([TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, TLS_SIGNATURE_RSA_PSS_RSAE_SHA256]),
    extKeyShare(shareGroups, keys),
  ]);
};

/** An X25519MLKEM768 share: the encapsulation key of a fixed seed, then the x25519 share; `cut` bytes short. */
const hybridShare = (cut: i32): u8[] => {
  const seed: u8[] = [];
  for (let k: i32 = 0; k < 64; k++) {
    seed.push(toU8(0x80 + k));
  }
  const held: Secret<u8[]> = secret(seed);
  const ek: u8[] | null = mlkem768EncapsulationKey(held);
  wipe(held);
  const whole: u8[] = cat([ek === null ? [] : ek, clientShare()]);
  const out: u8[] = [];
  for (let k: i32 = 0; k + cut < toI32(whole.length); k++) {
    out.push(whole[k]);
  }
  return out;
};

/**
 * A ClientHello that lists X25519MLKEM768 first, then x25519, and sends shares
 * for `shareGroups` only, the hybrid one `cut` bytes short.
 */
const hybridHello = (shareGroups: i32[], cut: i32): u8[] => {
  const keys: u8[][] = [];
  for (const group of shareGroups) {
    keys.push(group === TLS_GROUP_X25519MLKEM768 ? hybridShare(cut) : clientShare());
  }
  return hybridHelloOf(shareGroups, keys);
};

/** A ClientHello that lists X25519MLKEM768 first, then x25519, with `keys` for `shareGroups`. */
const hybridHelloOf = (shareGroups: i32[], keys: u8[][]): u8[] => {
  return clientHello([TLS_AES_128_GCM_SHA256], [
    extSupportedVersions([TLS_VERSION_13]),
    extSupportedGroups([TLS_GROUP_X25519MLKEM768, TLS_GROUP_X25519]),
    extSignatureAlgorithms([TLS_SIGNATURE_ECDSA_SECP256R1_SHA256, TLS_SIGNATURE_RSA_PSS_RSAE_SHA256]),
    extKeyShare(shareGroups, keys),
  ]);
};

/** The synthetic `message_hash` message for a SHA-256 transcript: type 254, length 32, Hash(ClientHello1). */
const messageHash = (clientHello1: u8[]): u8[] => {
  const h: i32 = 32;
  return cat([[toU8(254), toU8(0), toU8(0), toU8(32)], transcriptHash(h, clientHello1)]);
};

/** Runs every check and answers the exit code. */
export const retryChecks = (): i32 => {
  const t = new Suite("tls hello retry");
  const zero: i32 = 0;
  const h: i32 = 32;
  const alpn: string[] = [];

  // --- RFC 8448 §5: the transcript rule and the schedule over it -----------
  const transcript = new TlsTranscript(h);
  const first: u8[] = rfc8448RetryClientHello1();
  transcript.update(first, zero, toI32(first.length));
  transcript.restartWithMessageHash();
  const rest: u8[][] = [rfc8448RetryHelloRetryRequest(), rfc8448RetryClientHello2(), rfc8448RetryServerHello()];
  for (const m of rest) {
    transcript.update(m, zero, toI32(m.length));
  }
  t.eqStr(
    "RFC 8448 §5: message_hash(CH1), HRR, CH2, SH hash to the trace's value",
    toHex(transcript.hash()),
    toHex(rfc8448RetryHelloHash())
  );
  const early: Secret<u8[]> = tlsEarlySecret(h);
  const ecdhe: Secret<u8[]> = secret(rfc8448RetryEcdhe());
  const handshake: Secret<u8[]> | null = tlsHandshakeSecret(h, early, ecdhe);
  wipe(early);
  wipe(ecdhe);
  if (handshake === null) {
    t.ok('RFC 8448 §5: extract secret "handshake"', false);
  } else {
    t.eqStr('RFC 8448 §5: extract secret "handshake"', secretHex(handshake), toHex(rfc8448RetryHandshakeSecret()));
    const clientTraffic: Secret<u8[]> | null = tlsDeriveSecret(h, handshake, "c hs traffic", transcript.hash());
    if (clientTraffic === null) {
      t.ok('RFC 8448 §5: derive secret "tls13 c hs traffic" over that transcript', false);
    } else {
      t.eqStr(
        'RFC 8448 §5: derive secret "tls13 c hs traffic" over that transcript',
        secretHex(clientTraffic),
        toHex(rfc8448RetryClientHandshakeTraffic())
      );
      wipe(clientTraffic);
    }
    const serverTraffic: Secret<u8[]> | null = tlsDeriveSecret(h, handshake, "s hs traffic", transcript.hash());
    if (serverTraffic === null) {
      t.ok('RFC 8448 §5: derive secret "tls13 s hs traffic" over that transcript', false);
    } else {
      t.eqStr(
        'RFC 8448 §5: derive secret "tls13 s hs traffic" over that transcript',
        secretHex(serverTraffic),
        toHex(rfc8448RetryServerHandshakeTraffic())
      );
      wipe(serverTraffic);
    }
    wipe(handshake);
  }
  // A SHA-384 transcript's message_hash says 48: the header carries HashLen.
  const transcript384 = new TlsTranscript(toI32(48));
  transcript384.update(first, zero, toI32(first.length));
  transcript384.restartWithMessageHash();
  t.eqStr(
    "a SHA-384 transcript restarts as message_hash with a length of 48",
    toHex(transcript384.hash()),
    toHex(transcriptHash(toI32(48), cat([[toU8(254), toU8(0), toU8(0), toU8(48)], transcriptHash(toI32(48), first)])))
  );

  // --- A constructed exchange the server completes --------------------------
  const server: TlsServer = newServer(tcpConfig(alpn));
  const hello1: u8[] = retryHello([TLS_AES_128_GCM_SHA256], [GROUP_SECP256R1]);
  t.eqI32("a ClientHello with no x25519 share is answered, not refused", sendHello(server, hello1), zero);
  t.eqI32("the server waits for a second ClientHello", server.state, TLS_STATE_WAIT_CLIENT_HELLO);
  t.ok("and remembers that it retried", server.retried);
  const retry: u8[] = server.takeOutput(TLS_LEVEL_INITIAL);
  t.eqStr(
    "the HelloRetryRequest: the fixed random, the suite, key_share naming x25519, TLS 1.3 (checked against Python)",
    toHex(retry),
    "020000340303cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c00130100000c00330002001d002b00020304"
  );
  const none: u8[] = [];
  t.eqStr(
    "tlsEncodeHelloRetryRequest writes the same bytes",
    toHex(tlsEncodeHelloRetryRequest(none, TLS_AES_128_GCM_SHA256, TLS_GROUP_X25519)),
    toHex(retry)
  );
  t.eqStr("nothing at the Handshake level yet", toHex(server.takeOutput(TLS_LEVEL_HANDSHAKE)), "");
  t.eqStr("and no secrets", toHex(readCopy(server, TLS_LEVEL_HANDSHAKE)), "null");

  const hello2: u8[] = retryHello([TLS_AES_128_GCM_SHA256], [GROUP_SECP256R1, TLS_GROUP_X25519]);
  t.eqI32("the second ClientHello, with the share, is accepted", sendHello(server, hello2), zero);
  t.eqI32("and signed", signWithLeaf(server), zero);
  const initial: u8[] = server.takeOutput(TLS_LEVEL_INITIAL);
  t.eqStr(
    "the ServerHello (checked against Python)",
    toHex(initial),
    "020000560303a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf00130100002e00330024001d0020de9edb7d7b7dc1b4d35b61c2ece435373f8343c85b78674dadfc7e146f882b4f002b00020304"
  );
  t.eqStr(
    "client_handshake_traffic_secret over message_hash, HRR, CH2, SH (checked against Python)",
    toHex(readCopy(server, TLS_LEVEL_HANDSHAKE)),
    "5f8007866dc228ced9b5c708f8df0fbc4e34c9e3ca0389afb73a2e0fdb33491d"
  );
  t.eqStr(
    "server_handshake_traffic_secret likewise (checked against Python)",
    toHex(writeCopy(server, TLS_LEVEL_HANDSHAKE)),
    "096d79660af841d713ac9ba26c7433fddae7deea2392cd0c3ef0fc851e2fb98c"
  );
  const before: u8[] = cat([messageHash(hello1), retry, hello2]);
  const view: ClientView = clientFinish(h, before, initial, server.takeOutput(TLS_LEVEL_HANDSHAKE), leafPublic());
  t.ok("the client verifies the signature over the retried transcript", view.signatureVerifies);
  t.ok("and the server's Finished", view.serverFinishedVerifies);
  t.eqI32("the server takes the client's Finished", sendHandshake(server, view.clientFinished), zero);
  t.eqI32("connected after one retry", server.state, TLS_STATE_CONNECTED);

  // --- A second miss is fatal -----------------------------------------------
  const twice: TlsServer = newServer(tcpConfig(alpn));
  sendHello(twice, retryHello([TLS_AES_128_GCM_SHA256], [GROUP_SECP256R1]));
  twice.takeOutput(TLS_LEVEL_INITIAL);
  t.eqI32(
    "a second ClientHello still without the x25519 share is illegal_parameter",
    sendHello(twice, retryHello([TLS_AES_128_GCM_SHA256], [GROUP_SECP256R1])),
    TLS_ALERT_ILLEGAL_PARAMETER
  );
  t.eqI32("and the server has failed", twice.state, TLS_STATE_FAILED);
  t.eqStr("without writing a second HelloRetryRequest", toHex(twice.takeOutput(TLS_LEVEL_INITIAL)), "");

  // --- The suite the retry chose must still be allowed ----------------------
  const moved: TlsServer = newServer(tcpConfig(alpn));
  sendHello(moved, retryHello([TLS_AES_128_GCM_SHA256], [GROUP_SECP256R1]));
  t.eqI32(
    "a second ClientHello whose suites no longer allow the chosen one is illegal_parameter",
    sendHello(moved, retryHello([TLS_AES_256_GCM_SHA384], [TLS_GROUP_X25519])),
    TLS_ALERT_ILLEGAL_PARAMETER
  );

  // --- X25519MLKEM768 listed: an x25519 share is not enough ----------------
  const hybrid: TlsServer = newServer(tcpConfig(alpn));
  t.eqI32(
    "a ClientHello listing X25519MLKEM768 with only an x25519 share is answered, not refused",
    sendHello(hybrid, hybridHello([TLS_GROUP_X25519], zero)),
    zero
  );
  t.eqI32("the server waits for a second ClientHello", hybrid.state, TLS_STATE_WAIT_CLIENT_HELLO);
  const none2: u8[] = [];
  t.eqStr(
    "with a HelloRetryRequest whose key_share names X25519MLKEM768",
    toHex(hybrid.takeOutput(TLS_LEVEL_INITIAL)),
    toHex(tlsEncodeHelloRetryRequest(none2, TLS_AES_128_GCM_SHA256, TLS_GROUP_X25519MLKEM768))
  );
  t.eqI32(
    "the second ClientHello, with the hybrid share, is accepted",
    sendHello(hybrid, hybridHello([TLS_GROUP_X25519, TLS_GROUP_X25519MLKEM768], zero)),
    zero
  );
  t.eqI32("and signed", signWithLeaf(hybrid), zero);
  const hybridHelloOut: u8[] = hybrid.takeOutput(TLS_LEVEL_INITIAL);
  // Header 4, version 2, random 32, session ID 1, suite 2, compression 1,
  // extensions 2, supported_versions 6, key_share 4 + 4 + 1120.
  const hybridHelloLength: i32 = 1178;
  t.eqI32("its ServerHello carries the 1120-byte hybrid share", toI32(hybridHelloOut.length), hybridHelloLength);

  const stubborn: TlsServer = newServer(tcpConfig(alpn));
  sendHello(stubborn, hybridHello([TLS_GROUP_X25519], zero));
  stubborn.takeOutput(TLS_LEVEL_INITIAL);
  t.eqI32(
    "a second ClientHello still without the X25519MLKEM768 share is illegal_parameter, though it has an x25519 one",
    sendHello(stubborn, hybridHello([TLS_GROUP_X25519], zero)),
    TLS_ALERT_ILLEGAL_PARAMETER
  );
  t.eqI32("and the server has failed", stubborn.state, TLS_STATE_FAILED);

  const one: i32 = 1;
  const short: TlsServer = newServer(tcpConfig(alpn));
  t.eqI32(
    "an X25519MLKEM768 share one byte short is illegal_parameter",
    sendHello(short, hybridHello([TLS_GROUP_X25519MLKEM768], one)),
    TLS_ALERT_ILLEGAL_PARAMETER
  );
  t.eqStr("without a HelloRetryRequest", toHex(short.takeOutput(TLS_LEVEL_INITIAL)), "");

  // A full-length share whose encapsulation key holds a t-hat coefficient of
  // 4095: parsing passes, and the encapsulation refuses it.
  const unreduced: TlsServer = newServer(tcpConfig(alpn));
  t.eqI32(
    "an X25519MLKEM768 share whose key fails the modulus check is illegal_parameter",
    sendHello(unreduced, hybridHelloOf([TLS_GROUP_X25519MLKEM768], [cat([modulusBrokenEk(), clientShare()])])),
    TLS_ALERT_ILLEGAL_PARAMETER
  );
  t.eqI32("and the server has failed", unreduced.state, TLS_STATE_FAILED);
  t.eqStr("without a ServerHello", toHex(unreduced.takeOutput(TLS_LEVEL_INITIAL)), "");

  encapsIntoChecks(t);

  // §4.1.3: the HelloRetryRequest random is SHA-256 of "HelloRetryRequest".
  const random: u8[] = [];
  for (let k: i32 = 6; k < 38 && k < toI32(retry.length); k++) {
    random.push(retry[k]);
  }
  t.eqStr(
    "the HelloRetryRequest's random is SHA-256 of \"HelloRetryRequest\"",
    toHex(random),
    toHex(transcriptHash(h, bytesOf("HelloRetryRequest")))
  );
  return t.done();
};
