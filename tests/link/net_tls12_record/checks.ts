// `nish/net/tls/record12` against records another implementation sealed, and
// every record and argument it refuses.
//
// The vectors are Python `cryptography` 50.0.1's `AESGCM` and
// `ChaCha20Poly1305`, run through this framing (RFC 5246 §6.2.3.3, with the
// nonces of RFC 5288 §3 and RFC 7905 §2):
//
//     from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305
//     def record(alg, key, iv, seq, type, data, explicit=None):
//         s = seq.to_bytes(8, "big")
//         aad = s + bytes([type, 3, 3]) + len(data).to_bytes(2, "big")
//         if len(iv) == 4:
//             e = explicit or s; nonce = iv + e
//         else:
//             e = b""; nonce = bytes(a ^ b for a, b in zip(iv, bytes(4) + s))
//         body = e + alg(key).encrypt(nonce, data, aad)
//         return bytes([type, 3, 3]) + len(body).to_bytes(2, "big") + body
//
// Every key is bytes 0, 1, 2 and so on, and every IV is 0xf0, 0xf1 and so on.
import { Suite } from "nish/testing";
import { TLS_ALERT_INTERNAL_ERROR, TLS_ALERT_PROTOCOL_VERSION, TLS_ALERT_UNEXPECTED_MESSAGE } from "nish/net/tls/codec";
import {
  TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
  tls12SuiteIvLength,
  tls12SuiteKeyLength,
} from "nish/net/tls/prf12";
import {
  TLS_ALERT_BAD_RECORD_MAC,
  TLS_ALERT_RECORD_OVERFLOW,
  TLS_CONTENT_ALERT,
  TLS_CONTENT_APPLICATION_DATA,
  TLS_CONTENT_CHANGE_CIPHER_SPEC,
  TLS_CONTENT_HANDSHAKE,
  TLS_LAST_SEQUENCE,
  TLS_MAX_PLAINTEXT,
  TLS_MAX_RECORD,
} from "nish/net/tls/record";
import { TLS12_RECORD_OVERHEAD, Tls12RecordProtection } from "nish/net/tls/record12";
import { fromHex, toHex } from "../crypto_x509/hex";
import { ZERO, allZero, ascii, filled, join, range } from "../net_tls_record_common/bytes";
import { counting } from "../net_tls12_prf/checks";

/** What a refusal answers, typed: a bare literal is an `f64` under `--number-mode f64`. */
const INTERNAL: i32 = -TLS_ALERT_INTERNAL_ERROR;
const UNEXPECTED: i32 = -TLS_ALERT_UNEXPECTED_MESSAGE;
const BAD_MAC: i32 = -TLS_ALERT_BAD_RECORD_MAC;
const TAG: i32 = 16;
/** The sequence number of the alert vectors, which reaches past 32 bits. */
const HIGH_SEQUENCE: i64 = 4328719365;

/** One suite's records, in hex, as the header of this file made them. */
class Vectors {
  name: string;
  suite: i32;
  /** Sequence number 0: a handshake record of 0x14 to 0x23, so a Finished header and 12 bytes. */
  handshake: string;
  /** Sequence number 1: "hello, tls 1.2" as application data. */
  data: string;
  /** Sequence number 2: application data of no bytes. */
  empty: string;
  /** `HIGH_SEQUENCE`: a warning-level close_notify. */
  alert: string;
  /** Sequence number 0: a handshake record of no bytes, which no peer may send. */
  emptyHandshake: string;
  /** Sequence number 0: the tag of 2^14 zero bytes of application data. */
  largestTag: string;
  /** Sequence number 0: an alert record of no bytes, which no peer may send. */
  emptyAlert: string;

  constructor(name: string, suite: i32, records: string[]) {
    this.name = name;
    this.suite = suite;
    this.handshake = records[0];
    this.data = records[1];
    this.empty = records[2];
    this.alert = records[3];
    this.emptyHandshake = records[4];
    this.largestTag = records[5];
    this.emptyAlert = records[6];
  }
}

const allVectors = (): Vectors[] => [
  new Vectors("AES-128-GCM", TLS12_ECDHE_RSA_AES_128_GCM_SHA256, [
    "1603030028000000000000000053599f272058fff25c849b82b8be0667ee21d35347a438e664dc7cc3b23f5388",
    "17030300260000000000000001ea774031547088c6d13b7ac9e4527f824053b01c5d11ca1c31a26212c49a",
    "170303001800000000000000025c89656976b0e7cf3c5b35c79d76fbf4",
    "150303001a00000001020304054352f39974f5c5c6046c637cdfc929315ff7",
    "160303001800000000000000002ef64d329ec92764cca862755b1ec07a",
    "2aac176073eed417b27f723e1ee61d33",
    "1503030018000000000000000005473381a8a7e9a9d783bb2e2f9ff5eb",
  ]),
  new Vectors("AES-256-GCM", TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384, [
    "1603030028000000000000000085e94e0f20b09bc3ec05b7ad3467e03623ee23fb2dab9e211b82c05c89ba27b3",
    "17030300260000000000000001a68a3ca3ce9f98d6a24081f3db9e3b7d0db6b7e3af04c526c2f683a5ccd5",
    "17030300180000000000000002394bdb9eaac438b305df3520f10e6ab1",
    "150303001a0000000102030405e9bfc134a5ea10f7a8480394fb655e68b39f",
    "16030300180000000000000000648c79073bbf929e092a06c4079d116b",
    "2e338137f066fff7d64b5e653278fb1a",
    "1503030018000000000000000030867737f5e9be7b6cb6182ad0a86880",
  ]),
  new Vectors("ChaCha20-Poly1305", TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256, [
    "1603030020d45928d19fb1c4cc43e385e2a70c1af24f1baa60b81c4a57768d5798675d47d7",
    "170303001ef639a6d6346207ca5e1594efd99302f45c4ee57292e111e8f2643bac3d9c",
    "17030300102786cba5b81a963e6582de78741696a4",
    "15030300124bc5641baf4916b6e8d2ebdbd3272e8d7e1c",
    "160303001018d0fe74ebcb8f30149c009b25789970",
    "45c154f7813a694e6083d2a49ebc1ee5",
    "1503030010c41e453c455d63c421f579601b73c28e",
  ]),
];

/** A direction with the vectors' key and IV for `suite`. */
const directionFor = (suite: i32): Tls12RecordProtection => {
  const p = new Tls12RecordProtection();
  p.install(suite, counting(ZERO, tls12SuiteKeyLength(suite)), counting(toI32(0xf0), tls12SuiteIvLength(suite)));
  return p;
};

/** The bytes of a record of `suite` that holds `n` bytes of content. */
const sealedSize = (suite: i32, n: i32): i32 => TLS12_RECORD_OVERHEAD - (tls12SuiteIvLength(suite) === 4 ? 0 : 8) + n;

/** The record `p` seals, as hex, or the refusal's number. */
const sealHex = (p: Tls12RecordProtection, type: i32, data: u8[]): string => {
  const out: u8[] = new Array<u8>(TLS_MAX_RECORD);
  const n: i32 = p.seal(type, data, ZERO, toI32(data.length), out, ZERO);
  return n < 0 ? `${n}` : toHex(range(out, ZERO, n));
};

/** What `p` opens `record` to, as `type:hex`, or the refusal's number. */
const openHex = (p: Tls12RecordProtection, record: u8[]): string => {
  const out: u8[] = new Array<u8>(TLS_MAX_RECORD);
  const n: i32 = p.open(record, ZERO, toI32(record.length), out, ZERO);
  return n < 0 ? `${n}` : `${p.contentType}:${toHex(range(out, ZERO, n))}`;
};

/** `record` with the bits of `mask` flipped in its byte `at`. */
const flipped = (record: u8[], at: i32, mask: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < toI32(record.length); k++) {
    out.push(k === at ? toU8(toI32(record[k]) ^ mask) : record[k]);
  }
  return out;
};

/** A record header for `type` and `length`, then `length` zero bytes. */
const zeroRecord = (type: i32, length: i32): u8[] => join([[toU8(type), toU8(3), toU8(3), toU8(length >> 8), toU8(length & 255)], filled(length, ZERO)]);

const vectorChecks = (t: Suite, v: Vectors): void => {
  const hello: u8[] = ascii("hello, tls 1.2");
  const closeNotify: u8[] = fromHex("0100");
  const finished: u8[] = counting(toI32(0x14), TAG);

  const writer: Tls12RecordProtection = directionFor(v.suite);
  t.eqStr(`${v.name}: sealed handshake`, sealHex(writer, TLS_CONTENT_HANDSHAKE, finished), v.handshake);
  t.eqStr(`${v.name}: sealed data`, sealHex(writer, TLS_CONTENT_APPLICATION_DATA, hello), v.data);
  t.eqStr(`${v.name}: sealed empty data`, sealHex(writer, TLS_CONTENT_APPLICATION_DATA, []), v.empty);
  writer.sequence = HIGH_SEQUENCE;
  writer.recordLimit = HIGH_SEQUENCE + toI64(1);
  t.eqStr(`${v.name}: sealed alert, past 32 bits`, sealHex(writer, TLS_CONTENT_ALERT, closeNotify), v.alert);
  t.eqStr(
    `${v.name}: nothing is sealed at the limit`,
    sealHex(writer, TLS_CONTENT_ALERT, closeNotify),
    `${INTERNAL}`
  );

  const reader: Tls12RecordProtection = directionFor(v.suite);
  t.eqStr(`${v.name}: opened handshake`, openHex(reader, fromHex(v.handshake)), `22:${toHex(finished)}`);
  t.eqStr(`${v.name}: opened data`, openHex(reader, fromHex(v.data)), `23:${toHex(hello)}`);
  t.eqStr(`${v.name}: opened empty data`, openHex(reader, fromHex(v.empty)), "23:");
  t.eqStr(`${v.name}: a replayed record`, openHex(reader, fromHex(v.empty)), `${BAD_MAC}`);
  reader.sequence = HIGH_SEQUENCE;
  t.eqStr(`${v.name}: opened alert, past 32 bits`, openHex(reader, fromHex(v.alert)), "21:0100");

  // Every byte of a record is authenticated or refused: its type, version and
  // length in the header, the nonce it carries, the ciphertext and the tag.
  const record: u8[] = fromHex(v.data);
  let opened: i32 = 0;
  let moved: i32 = 0;
  const target: u8[] = new Array<u8>(TAG);
  const p: Tls12RecordProtection = directionFor(v.suite);
  for (let at: i32 = 0; at < toI32(record.length); at++) {
    for (let bit: i32 = 0; bit < 8; bit++) {
      p.sequence = toI64(1);
      if (p.open(flipped(record, at, toI32(1) << bit), ZERO, toI32(record.length), target, ZERO) >= 0) {
        opened++;
      }
      if (p.sequence !== toI64(1)) {
        moved++;
      }
    }
  }
  t.eqI32(`${v.name}: records opened with one bit flipped`, opened, toI32(0));
  t.eqI32(`${v.name}: refused records that spent a number`, moved, toI32(0));
  t.ok(`${v.name}: and none wrote a byte`, allZero(target));

  const typed: Tls12RecordProtection = directionFor(v.suite);
  t.eqStr(
    `${v.name}: a handshake record relabelled as data`,
    openHex(typed, flipped(fromHex(v.handshake), ZERO, toI32(1))),
    `${BAD_MAC}`
  );

  const hollow: Tls12RecordProtection = directionFor(v.suite);
  t.eqStr(`${v.name}: an empty handshake record`, openHex(hollow, fromHex(v.emptyHandshake)), `${UNEXPECTED}`);
  t.eqI64(`${v.name}: which spent its number`, hollow.sequence, toI64(1));
  t.eqStr(`${v.name}: an empty alert record`, openHex(directionFor(v.suite), fromHex(v.emptyAlert)), `${UNEXPECTED}`);

  // The largest content, both ways, and one byte more.
  const zeros: u8[] = filled(TLS_MAX_PLAINTEXT, ZERO);
  const largest: u8[] = new Array<u8>(TLS_MAX_RECORD);
  const n: i32 = directionFor(v.suite).seal(TLS_CONTENT_APPLICATION_DATA, zeros, ZERO, TLS_MAX_PLAINTEXT, largest, ZERO);
  t.eqStr(`${v.name}: the tag of 2^14 bytes`, toHex(range(largest, n - TAG, n)), v.largestTag);
  const back: u8[] = filled(TLS_MAX_PLAINTEXT, toI32(1));
  t.eqI32(
    `${v.name}: 2^14 bytes opened`,
    directionFor(v.suite).open(largest, ZERO, n, back, ZERO),
    TLS_MAX_PLAINTEXT
  );
  t.ok(`${v.name}: to the bytes sealed`, allZero(back));
  t.eqStr(
    `${v.name}: a record of 2^14 + 1 bytes`,
    openHex(directionFor(v.suite), zeroRecord(TLS_CONTENT_APPLICATION_DATA, sealedSize(v.suite, TLS_MAX_PLAINTEXT + 1) - 5)),
    `${-TLS_ALERT_RECORD_OVERFLOW}`
  );
  t.eqStr(
    `${v.name}: a record too short for its tag`,
    openHex(directionFor(v.suite), zeroRecord(TLS_CONTENT_APPLICATION_DATA, sealedSize(v.suite, ZERO) - 6)),
    `${BAD_MAC}`
  );
};

/** Keys: what installs, what does not, and what a cleared direction does. */
const keyChecks = (t: Suite): void => {
  const vectors: Vectors[] = allVectors();
  const aes: i32 = TLS12_ECDHE_RSA_AES_128_GCM_SHA256;
  const chacha: i32 = TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256;
  const key16: u8[] = counting(ZERO, toI32(16));
  const key32: u8[] = counting(ZERO, toI32(32));
  const iv4: u8[] = counting(ZERO, toI32(4));
  const iv12: u8[] = counting(ZERO, toI32(12));
  const p = new Tls12RecordProtection();
  t.eqBool("a new direction has no keys", p.isProtected(), false);
  t.eqStr("and seals nothing", sealHex(p, TLS_CONTENT_APPLICATION_DATA, []), `${INTERNAL}`);
  t.eqStr("and opens nothing", openHex(p, fromHex(vectors[0].handshake)), `${INTERNAL}`);

  t.eqBool("a suite outside the profile", p.install(toI32(0x009c), key16, iv4), false);
  // An unknown suite's lengths are 0, which empty arrays match.
  t.eqBool("a suite outside the profile, with no key and no IV", p.install(toI32(0x009c), [], []), false);
  t.eqBool("an AES-128 key of 32 bytes", p.install(aes, key32, iv4), false);
  t.eqBool("an AES-GCM IV of 12 bytes", p.install(aes, key16, iv12), false);
  t.eqBool("a ChaCha20 key of 16 bytes", p.install(chacha, key16, iv12), false);
  t.eqBool("a ChaCha20 IV of 4 bytes", p.install(chacha, key32, iv4), false);
  t.eqBool("none of which left keys", p.isProtected(), false);

  t.eqBool("a suite that installs", p.install(aes, key16, iv4), true);
  t.eqBool("is protected", p.isProtected(), true);
  p.sequence = toI64(9);
  t.eqBool("a second install", p.install(chacha, key32, counting(toI32(0xf0), toI32(12))), true);
  t.eqStr(
    "starts again at record 0 with the new keys",
    sealHex(p, TLS_CONTENT_HANDSHAKE, counting(toI32(0x14), TAG)),
    vectors[2].handshake
  );
  t.eqBool("an install that fails", p.install(chacha, key16, iv12), false);
  t.eqBool("leaves no earlier keys either", p.isProtected(), false);

  // AES-GCM leaves eight zeros after its salt, which a ChaCha20 IV must not survive into.
  p.install(chacha, key32, filled(toI32(12), toI32(255)));
  p.install(aes, key16, counting(toI32(0xf0), toI32(4)));
  t.eqStr(
    "an AES-GCM install after a ChaCha20 one",
    sealHex(p, TLS_CONTENT_HANDSHAKE, counting(toI32(0x14), TAG)),
    vectors[0].handshake
  );
  t.eqStr("opens its next record", openHex(p, fromHex(vectors[0].data)), "23:68656c6c6f2c20746c7320312e32");
  p.clear();
  t.eqBool("a cleared direction has no keys", p.isProtected(), false);
  t.eqI64("nor a sequence number", p.sequence, toI64(0));
  t.eqI32("nor a content type", p.contentType, toI32(0));
  t.eqStr("and seals nothing", sealHex(p, TLS_CONTENT_APPLICATION_DATA, []), `${INTERNAL}`);

  // A peer may choose its explicit nonce freely (RFC 5288 §3): this one is 0xd0 to 0xd7 on record 0.
  t.eqStr(
    "an explicit nonce that is not the sequence number",
    openHex(directionFor(aes), fromHex("1703030026d0d1d2d3d4d5d6d72b91cb2c325a743d2173e1fe1e52a8d3d361112302cc81133f29013d2b11")),
    "23:68656c6c6f2c20746c7320312e32"
  );
};

/** What `seal` refuses, with nothing written and no number spent. */
const sealRefusals = (t: Suite, v: Vectors): void => {
  const p: Tls12RecordProtection = directionFor(v.suite);
  const data: u8[] = counting(toI32(1), toI32(20));
  const app: i32 = TLS_CONTENT_APPLICATION_DATA;
  const n: i32 = 20;
  const sealed: i32 = sealedSize(v.suite, n);
  const out: u8[] = new Array<u8>(sealed);
  const one: i32 = 1;
  const minus: i32 = -1;
  t.eqI32(`${v.name}: a ChangeCipherSpec`, p.seal(TLS_CONTENT_CHANGE_CIPHER_SPEC, data, ZERO, one, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a type past application data`, p.seal(app + 1, data, ZERO, one, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: an empty handshake`, p.seal(TLS_CONTENT_HANDSHAKE, data, ZERO, ZERO, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: an empty alert`, p.seal(TLS_CONTENT_ALERT, data, ZERO, ZERO, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a window past the data`, p.seal(app, data, one, n, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a negative offset`, p.seal(app, data, minus, one, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a negative length`, p.seal(app, data, ZERO, minus, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a negative place`, p.seal(app, data, ZERO, one, out, minus), INTERNAL);
  t.eqI32(`${v.name}: a record one byte too long for its array`, p.seal(app, data, ZERO, n, out, one), INTERNAL);
  const big: u8[] = new Array<u8>(TLS_MAX_RECORD);
  t.eqI32(
    `${v.name}: 2^14 + 1 bytes`,
    p.seal(app, filled(TLS_MAX_PLAINTEXT + 1, ZERO), ZERO, TLS_MAX_PLAINTEXT + 1, big, ZERO),
    INTERNAL
  );
  p.sequence = toI64(-1);
  t.eqI32(`${v.name}: a negative sequence number`, p.seal(app, data, ZERO, n, out, ZERO), INTERNAL);
  p.sequence = TLS_LAST_SEQUENCE;
  p.recordLimit = TLS_LAST_SEQUENCE + toI64(1);
  t.eqI32(`${v.name}: the last sequence number`, p.seal(app, data, ZERO, n, out, ZERO), INTERNAL);
  t.eqI64(`${v.name}: which is kept`, p.sequence, TLS_LAST_SEQUENCE);
  t.ok(`${v.name}: no refusal wrote a byte`, allZero(out) && allZero(big));

  const fresh: Tls12RecordProtection = directionFor(v.suite);
  t.eqI64(`${v.name}: a direction seals 2^24 records`, fresh.recordLimit, toI64(16777216));
  fresh.sequence = toI64(16777215);
  t.eqI32(`${v.name}: the last of them fills its array`, fresh.seal(app, data, ZERO, n, out, ZERO), sealed);
  t.eqI32(`${v.name}: and there is no next`, fresh.seal(app, data, ZERO, n, out, ZERO), INTERNAL);
};

/** What `open` refuses before it looks for a key, and the windows it takes. */
const openRefusals = (t: Suite, v: Vectors): void => {
  const p: Tls12RecordProtection = directionFor(v.suite);
  const record: u8[] = fromHex(v.handshake);
  const n: i32 = toI32(record.length);
  const out: u8[] = new Array<u8>(16);
  const one: i32 = 1;
  const minus: i32 = -1;
  t.eqI32(`${v.name}: a window past the record`, p.open(record, one, n, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a negative offset`, p.open(record, minus, n, out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: a negative place`, p.open(record, ZERO, n, out, minus), INTERNAL);
  t.eqI32(`${v.name}: less than a header`, p.open(record, ZERO, toI32(4), out, ZERO), INTERNAL);
  t.eqI32(`${v.name}: less than the header says`, p.open(record, ZERO, n - 1, out, ZERO), INTERNAL);
  t.eqStr(`${v.name}: a ChangeCipherSpec`, openHex(p, fromHex("140303000101")), `${UNEXPECTED}`);
  t.eqStr(`${v.name}: a type no record has`, openHex(p, fromHex("180303000101")), `${UNEXPECTED}`);
  t.eqStr(
    `${v.name}: a header that says TLS 1.1`,
    openHex(p, flipped(record, toI32(2), toI32(1))),
    `${-TLS_ALERT_PROTOCOL_VERSION}`
  );
  t.eqStr(
    `${v.name}: a length no record has`,
    openHex(p, fromHex("1703034101")),
    `${-TLS_ALERT_RECORD_OVERFLOW}`
  );
  p.sequence = toI64(-1);
  t.eqI32(`${v.name}: a negative sequence number`, p.open(record, ZERO, n, out, ZERO), INTERNAL);
  p.sequence = TLS_LAST_SEQUENCE;
  t.eqI32(`${v.name}: the last sequence number`, p.open(record, ZERO, n, out, ZERO), INTERNAL);
  p.sequence = toI64(0);
  t.ok(`${v.name}: no refusal wrote a byte`, allZero(out));
  t.eqI32(`${v.name}: a record that is good after all`, p.open(record, ZERO, n, out, ZERO), TAG);

  const cramped: Tls12RecordProtection = directionFor(v.suite);
  t.eqI32(`${v.name}: content that does not fit its array`, cramped.open(record, ZERO, n, out, one), INTERNAL);
  t.eqI64(`${v.name}: spends its number`, cramped.sequence, toI64(1));
};

/** A record sealed from and opened into the middle of larger arrays. */
const windowChecks = (t: Suite, v: Vectors): void => {
  const padded: u8[] = counting(toI32(0x10), toI32(24));
  const wire: u8[] = new Array<u8>(60);
  const at: i32 = 7;
  const from: i32 = 4;
  const n: i32 = directionFor(v.suite).seal(TLS_CONTENT_HANDSHAKE, padded, from, TAG, wire, at);
  t.eqStr(`${v.name}: from bytes their holder still has`, toHex(padded), toHex(counting(toI32(0x10), toI32(24))));
  t.eqStr(`${v.name}: a record sealed inside an array`, toHex(range(wire, at, at + n)), v.handshake);
  t.ok(`${v.name}: with nothing around it`, allZero(range(wire, ZERO, at)) && allZero(range(wire, at + n, toI32(60))));
  const out: u8[] = new Array<u8>(24);
  t.eqI32(`${v.name}: and opened inside another`, directionFor(v.suite).open(wire, at, n, out, from), TAG);
  t.eqStr(`${v.name}: to its content alone`, toHex(out), `00000000${toHex(counting(toI32(0x14), TAG))}00000000`);
};

/** Every check of `nish/net/tls/record12`; the exit code is how many failed. */
export const recordSuite = (): i32 => {
  const t = new Suite("net/tls/record12");
  for (const v of allVectors()) {
    vectorChecks(t, v);
    sealRefusals(t, v);
    openRefusals(t, v);
    windowChecks(t, v);
  }
  keyChecks(t);
  return t.done();
};
