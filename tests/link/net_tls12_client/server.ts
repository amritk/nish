// A sans-IO TLS 1.2 server for the tests of the opt-in client: what
// `nish/net/tls/client12` accepts, with a field for each thing the profile
// refuses. Its keys come from `nish/net/tls/prf12` and its records from
// `nish/net/tls/record12`, each checked against published vectors in its own
// test; `openssl s_server` is the independent peer (`tests/suite/net.js`).
import { rsaSignPssSha256, rsaSignRaw } from "nish/crypto/rsa-sign";
import { p256Ecdh, p256PublicKey } from "nish/crypto/p256";
import { sha256 } from "nish/crypto/sha256";
import { sha384, sha512 } from "nish/crypto/sha512";
import { x25519, x25519Base } from "nish/crypto/x25519";
import { x509ParseRsaPrivateKey } from "nish/crypto/x509";
import { tlsSignEcdsaP256 } from "nish/net/tls";
import {
  TLS_GROUP_X25519,
  TLS_SIGNATURE_ECDSA_SECP256R1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA256,
  TLS_SIGNATURE_RSA_PKCS1_SHA384,
  TLS_SIGNATURE_RSA_PKCS1_SHA512,
  TLS_SIGNATURE_RSA_PSS_RSAE_SHA256,
} from "nish/net/tls/codec";
import {
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  tls12ExtendedMasterSecret,
  tls12KeysInto,
  tls12SuiteHashLength,
  tls12SuiteIvLength,
  tls12SuiteKeyLength,
  tls12VerifyData,
} from "nish/net/tls/prf12";
import { Tls12RecordProtection } from "nish/net/tls/record12";
import { Secret, secret, wipe } from "nish:secret";
import { fromHex, toHex } from "../crypto_x509/hex";
import { bytesFrom, cat, extension, splitMessages, transcriptHash, u16, vec16, vec24, vec8 } from "../net_tls_common/client";
import { leafCertificate, leafPrivate, serverPrivate, serverRandom } from "../net_tls_common/server";
import { ZERO, range } from "../net_tls_record_common/bytes";
import { rsaCertificate, rsaKeyPkcs1 } from "../net_tls_rsa_server/fixtures";

export const HELLO_REQUEST: i32 = 0;
export const SERVER_HELLO: i32 = 2;
export const CERTIFICATE: i32 = 11;
export const KEY_EXCHANGE: i32 = 12;
export const CERTIFICATE_REQUEST: i32 = 13;
export const HELLO_DONE: i32 = 14;
export const CLIENT_KEY_EXCHANGE: i32 = 16;
export const FINISHED: i32 = 20;

export const RECORD_CCS: i32 = 20;
export const RECORD_ALERT: i32 = 21;
export const RECORD_HANDSHAKE: i32 = 22;
export const RECORD_DATA: i32 = 23;

/** A handshake message: its type, its length and `body`. */
export const message = (type: i32, body: u8[]): u8[] => cat([[toU8(type)], vec24(body)]);

/** A cleartext record of `type`. */
export const record = (type: i32, body: u8[]): u8[] => cat([[toU8(type), toU8(3), toU8(3)], vec16(body)]);

/** `hash` in the DigestInfo of a hash of its length, padded as PKCS#1 v1.5 asks for a 2048-bit key. */
const pkcs1Encoded = (scheme: i32, content: u8[]): u8[] => {
  let info: u8[] = cat([fromHex("3031300d060960864801650304020105000420"), sha256(content)]);
  if (scheme === TLS_SIGNATURE_RSA_PKCS1_SHA384) {
    info = cat([fromHex("3041300d060960864801650304020205000430"), sha384(content)]);
  }
  if (scheme === TLS_SIGNATURE_RSA_PKCS1_SHA512) {
    info = cat([fromHex("3051300d060960864801650304020305000440"), sha512(content)]);
  }
  const out: u8[] = [toU8(0), toU8(1)];
  while (toI32(out.length) + toI32(info.length) + 1 < 256) {
    out.push(toU8(255));
  }
  out.push(toU8(0));
  return cat([out, info]);
};

/** `scheme` over `content` with the leaf's key: the P-256 leaf, or the RSA one. */
export const signWith = (scheme: i32, content: u8[]): u8[] => {
  const none: u8[] = [];
  if (scheme === TLS_SIGNATURE_ECDSA_SECP256R1_SHA256) {
    const key: Secret<u8[]> = secret(leafPrivate());
    const signed: u8[] | null = tlsSignEcdsaP256(key, content);
    wipe(key);
    return signed === null ? none : signed;
  }
  const rsa: Secret<u8[]> | null = x509ParseRsaPrivateKey(rsaKeyPkcs1());
  if (rsa === null) {
    return none;
  }
  const signed: u8[] | null =
    scheme === TLS_SIGNATURE_RSA_PSS_RSAE_SHA256 ? rsaSignPssSha256(rsa, content) : rsaSignRaw(rsa, pkcs1Encoded(scheme, content));
  wipe(rsa);
  return signed === null ? none : signed;
};

export class Server12 {
  suite: i32 = TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256;
  group: i32 = TLS_GROUP_X25519;
  scheme: i32 = TLS_SIGNATURE_ECDSA_SECP256R1_SHA256;
  /** Whether the Certificate message carries the RSA leaf instead of the P-256 one. */
  rsaLeaf: boolean = false;
  /** The certificate the Certificate message carries instead of either leaf, when it is not empty. */
  otherLeaf: u8[] = [];
  random: u8[] = serverRandom();
  legacyVersion: i32 = 0x0303;
  sessionId: u8[] = [];
  compression: i32 = 0;
  /** The ServerHello's extensions, each whole. */
  extensions: u8[][];
  /** The ServerKeyExchange's curve type: 3 is a named curve. */
  curveType: i32 = 3;
  /** What the ServerKeyExchange carries instead of the server's public key, when it is not empty. */
  share: u8[] = [];
  /** Flips a bit of the ServerKeyExchange's signature. */
  spoilsSignature: boolean = false;
  asksCertificate: boolean = false;

  /** Every handshake message so far, for the two hashes. */
  transcript: u8[] = [];
  clientRandom: u8[] = [];
  /** What `finish` found wrong first, or "". */
  problem: string = "";
  /** The body of the Certificate the client answered with, or `ff` when it sent none. */
  clientCertificateHex: string = "ff";
  readonly read: Tls12RecordProtection = new Tls12RecordProtection();
  readonly write: Tls12RecordProtection = new Tls12RecordProtection();
  /** The server's Finished, sealed by nobody yet. */
  verifyData: u8[] = [];

  constructor() {
    const empty: u8[] = [];
    this.extensions = [extension(23, empty), extension(0xff01, [toU8(0)])];
  }

  /** The server's flight after `hello`, one message each; nothing is in the transcript until `send`. */
  flight(hello: u8[]): u8[][] {
    this.transcript = hello;
    this.clientRandom = range(hello, 6, 38);
    const hasExtensions: boolean = toI32(this.extensions.length) > 0;
    const none: u8[] = [];
    const serverHello: u8[] = message(
      SERVER_HELLO,
      cat([
        u16(this.legacyVersion),
        this.random,
        vec8(this.sessionId),
        u16(this.suite),
        [toU8(this.compression)],
        hasExtensions ? vec16(cat(this.extensions)) : none,
      ])
    );
    const ownLeaf: u8[] = this.rsaLeaf ? rsaCertificate() : leafCertificate();
    const certificate: u8[] = message(CERTIFICATE, vec24(vec24(toI32(this.otherLeaf.length) > 0 ? this.otherLeaf : ownLeaf)));
    const params: u8[] = cat([[toU8(this.curveType)], u16(this.group), vec8(this.publicShare())]);
    const signature: u8[] = signWith(this.scheme, cat([this.clientRandom, this.random, params]));
    if (this.spoilsSignature && toI32(signature.length) > 40) {
      signature[40] = toU8(toI32(signature[40]) ^ 1);
    }
    const out: u8[][] = [serverHello, certificate, message(KEY_EXCHANGE, cat([params, u16(this.scheme), vec16(signature)]))];
    if (this.asksCertificate) {
      out.push(message(CERTIFICATE_REQUEST, cat([vec8([toU8(64), toU8(1)]), vec16(cat([u16(0x0403), u16(0x0804)])), vec16(none)])));
    }
    out.push(message(HELLO_DONE, none));
    return out;
  }

  publicShare(): u8[] {
    if (toI32(this.share.length) > 0) {
      return this.share;
    }
    const none: u8[] = [];
    const key: Secret<u8[]> = secret(serverPrivate());
    const share: u8[] | null = this.group === TLS_GROUP_X25519 ? x25519Base(key) : p256PublicKey(key);
    wipe(key);
    return share === null ? none : share;
  }

  /** `messages` as one cleartext record each, entered in the transcript (a HelloRequest is in no transcript). */
  send(messages: u8[][]): u8[] {
    const out: u8[][] = [];
    for (const one of messages) {
      if (toI32(one.length) > 0 && toI32(one[0]) !== HELLO_REQUEST) {
        this.transcript = cat([this.transcript, one]);
      }
      out.push(record(RECORD_HANDSHAKE, one));
    }
    return cat(out);
  }

  fail(what: string): void {
    if (this.problem === "") {
      this.problem = what;
    }
  }

  /** The keys, once the client's share is known. */
  derive(clientShare: u8[]): void {
    const key: Secret<u8[]> = secret(serverPrivate());
    const shared: Secret<u8[]> | null = this.group === TLS_GROUP_X25519 ? x25519(key, clientShare) : p256Ecdh(key, clientShare);
    wipe(key);
    if (shared === null) {
      this.fail("the client's share is no key");
      return;
    }
    const hashLength: i32 = tls12SuiteHashLength(this.suite);
    const master: Secret<u8[]> | null = tls12ExtendedMasterSecret(hashLength, shared, transcriptHash(hashLength, this.transcript));
    wipe(shared);
    if (master === null) {
      this.fail("no master secret");
      return;
    }
    const keyLength: i32 = tls12SuiteKeyLength(this.suite);
    const ivLength: i32 = tls12SuiteIvLength(this.suite);
    const clientKey: u8[] = new Array<u8>(toU16(keyLength));
    const serverKey: u8[] = new Array<u8>(toU16(keyLength));
    const clientIv: u8[] = new Array<u8>(toU16(ivLength));
    const serverIv: u8[] = new Array<u8>(toU16(ivLength));
    if (
      !tls12KeysInto(this.suite, master, this.clientRandom, this.random, clientKey, serverKey, clientIv, serverIv) ||
      !this.read.install(this.suite, clientKey, clientIv) ||
      !this.write.install(this.suite, serverKey, serverIv)
    ) {
      this.fail("no traffic keys");
    }
    this.expected = plain(tls12VerifyData(hashLength, master, true, transcriptHash(hashLength, this.transcript)));
    const finished: u8[] = message(FINISHED, this.expected);
    const whole: u8[] = cat([this.transcript, finished]);
    this.verifyData = plain(tls12VerifyData(hashLength, master, false, transcriptHash(hashLength, whole)));
    wipe(master);
  }

  /** The verify_data the client's Finished has to carry. */
  expected: u8[] = [];

  /** Reads the client's second flight: its records in their order, its share, its ChangeCipherSpec and its Finished. */
  finish(data: u8[]): void {
    let at: i32 = 0;
    let order: string = "";
    while (at + 5 <= toI32(data.length) && at >= 0) {
      const type: i32 = toI32(data[at]);
      const length: i32 = (toI32(data[at + 3]) << 8) | toI32(data[at + 4]);
      const whole: u8[] = range(data, at, at + 5 + length);
      at = at + 5 + length;
      if (type === RECORD_CCS) {
        order = `${order} ccs:${toHex(bytesFrom(whole, 5))}`;
        continue;
      }
      if (order.indexOf("ccs") >= 0) {
        const content: u8[] = this.openRecord(whole);
        order = `${order} finished`;
        if (toHex(content) !== toHex(message(FINISHED, this.expected))) {
          this.fail("the client's Finished does not verify");
        }
        continue;
      }
      for (const one of splitMessages(bytesFrom(whole, 5))) {
        this.transcript = cat([this.transcript, one]);
        const kind: i32 = toI32(one.length) > 0 ? toI32(one[0]) : -1;
        order = `${order} ${kind}`;
        if (kind === CERTIFICATE) {
          this.clientCertificateHex = toHex(bytesFrom(one, 4));
        }
        if (kind === CLIENT_KEY_EXCHANGE) {
          this.derive(bytesFrom(one, 5));
        }
      }
    }
    const wanted: string = this.asksCertificate ? " 11 16 ccs:01 finished" : " 16 ccs:01 finished";
    if (order !== wanted) {
      this.fail(`the client sent${order}`);
    }
  }

  /** The content of one protected record, or nothing (and `problem`) when it does not open. */
  openRecord(whole: u8[]): u8[] {
    const out: u8[] = new Array<u8>(16384);
    const n: i32 = this.read.open(whole, ZERO, toI32(whole.length), out, ZERO);
    if (n < 0) {
      this.fail("a client record does not open");
    }
    return range(out, ZERO, n < 0 ? ZERO : n);
  }

  /** `data` as one protected record of `type`. */
  seal(type: i32, data: u8[]): u8[] {
    const out: u8[] = new Array<u8>(16700);
    const n: i32 = this.write.seal(type, data, ZERO, toI32(data.length), out, ZERO);
    if (n < 0) {
      this.fail("the server seals nothing");
    }
    return range(out, ZERO, n < 0 ? ZERO : n);
  }

  /** The server's Finished, sealed. */
  finished(): u8[] {
    return this.seal(RECORD_HANDSHAKE, message(FINISHED, this.verifyData));
  }
}

const plain = (bytes: u8[] | null): u8[] => {
  const none: u8[] = [];
  return bytes === null ? none : bytes;
};

/** The server's ChangeCipherSpec record. */
export const changeCipherSpec = (): u8[] => record(RECORD_CCS, [toU8(1)]);
