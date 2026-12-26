// `nish/net/tls/prf12` against published and generated vectors, and every
// input it refuses.
//
// The two "test label" vectors are the ones published for the TLS 1.2 PRF on
// the IETF TLS list (2009), which OpenSSL 3.0.13 reproduces. The others are
// OpenSSL's, one command an output, with `hexseed` the label's bytes and then
// the seed's:
//
//     openssl kdf -keylen 48 -kdfopt digest:SHA256 -kdfopt hexsecret:<secret> \
//       -kdfopt hexseed:<label and seed> TLS1-PRF
//
// Their inputs are runs of counting bytes: `counting(a, n)` is a, a+1, and so
// on. The pre-master secret is counting(0, 32), the session hash
// counting(0x40, n), the transcript hash counting(0x80, n), the client's
// random counting(0xa0, 32) and the server's counting(0xc0, 32), with n the
// hash's length. The key blocks and the verify_data are under the extended
// master secret above them.
import { Suite } from "nish/testing";
import { Secret, secret, wipe } from "nish:secret";
import {
  TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
  TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
  TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
  TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
  TLS12_PRF_MAX_OUTPUT,
  TLS12_PRF_MAX_SEED,
  tls12ExtendedMasterSecret,
  tls12KeysInto,
  tls12Prf,
  tls12SuiteHashLength,
  tls12SuiteIvLength,
  tls12SuiteKeyLength,
  tls12VerifyData,
} from "nish/net/tls/prf12";
import { copyOf } from "../crypto_x25519/plain";
import { fromHex, toHex } from "../crypto_x509/hex";
import { secretHex } from "../net_tls_common/secrets";
import { allZero } from "../net_tls_record_common/bytes";

/** Typed, since a bare literal is an `f64` under `--number-mode f64`. */
const SHA256: i32 = 32;
const SHA384: i32 = 48;
const RANDOM: i32 = 32;
const MASTER: i32 = 48;

/** `n` bytes counting up from `from`, modulo 256. */
export const counting = (from: i32, n: i32): u8[] => {
  const out: u8[] = [];
  for (let k: i32 = 0; k < n; k++) {
    out.push(toU8((from + k) & 255));
  }
  return out;
};

/** `text`, `n` times over. */
const repeated = (text: string, n: i32): string => {
  let out: string = "";
  for (let k: i32 = 0; k < n; k++) {
    out = `${out}${text}`;
  }
  return out;
};

/** `tls12Prf` over a plain key, answered as hex. */
const prfHex = (hashLength: i32, key: u8[], label: string, seed: u8[], length: i32): string => {
  const held: Secret<u8[]> = secret(copyOf(key));
  const derived: Secret<u8[]> | null = tls12Prf(hashLength, held, label, seed, length);
  wipe(held);
  if (derived === null) {
    return "null";
  }
  const hex: string = secretHex(derived);
  wipe(derived);
  return hex;
};

/** `tls12ExtendedMasterSecret` over a plain pre-master secret, answered as hex. */
const emsHex = (hashLength: i32, preMaster: u8[], sessionHash: u8[]): string => {
  const held: Secret<u8[]> = secret(copyOf(preMaster));
  const derived: Secret<u8[]> | null = tls12ExtendedMasterSecret(hashLength, held, sessionHash);
  wipe(held);
  if (derived === null) {
    return "null";
  }
  const hex: string = secretHex(derived);
  wipe(derived);
  return hex;
};

/** `tls12VerifyData` over a plain master secret, answered as hex. */
const verifyHex = (hashLength: i32, master: u8[], fromClient: boolean, transcript: u8[]): string => {
  const held: Secret<u8[]> = secret(copyOf(master));
  const hex: string = toHex(tls12VerifyData(hashLength, held, fromClient, transcript));
  wipe(held);
  return hex;
};

class KeyBlock {
  suite: i32;
  master: u8[];
  clientRandom: u8[];
  serverRandom: u8[];
  clientKey: u8[];
  serverKey: u8[];
  clientIv: u8[];
  serverIv: u8[];

  constructor(suite: i32, master: u8[]) {
    this.suite = suite;
    this.master = master;
    this.clientRandom = counting(toI32(0xa0), RANDOM);
    this.serverRandom = counting(toI32(0xc0), RANDOM);
    this.clientKey = new Array<u8>(tls12SuiteKeyLength(suite));
    this.serverKey = new Array<u8>(tls12SuiteKeyLength(suite));
    this.clientIv = new Array<u8>(tls12SuiteIvLength(suite));
    this.serverIv = new Array<u8>(tls12SuiteIvLength(suite));
  }

  /**
   * What `tls12KeysInto` writes for `suite`, in the key block's own order, or
   * "refused", or "wrote" when it refused after writing a byte.
   */
  derive(): string {
    const held: Secret<u8[]> = secret(copyOf(this.master));
    const written: boolean = tls12KeysInto(
      this.suite,
      held,
      this.clientRandom,
      this.serverRandom,
      this.clientKey,
      this.serverKey,
      this.clientIv,
      this.serverIv
    );
    wipe(held);
    if (written) {
      return `${toHex(this.clientKey)}${toHex(this.serverKey)}${toHex(this.clientIv)}${toHex(this.serverIv)}`;
    }
    const untouched: boolean =
      allZero(this.clientKey) && allZero(this.serverKey) && allZero(this.clientIv) && allZero(this.serverIv);
    return untouched ? "refused" : "wrote";
  }
}

const EMS_SHA256: string =
  "6127213a6451c17736a681d3c94eec6a434a24e55c9ed03327641aabb02808c8d2d6d9d57bb4da8a14dd05c5693de296";
const EMS_SHA384: string =
  "6181e0cd93faa154fc2230a7d7e4bc4792c93d6981fde15ff846529b641e7300a61d3742682d48d9886fff82fbcca668";
const BLOCK_AES128: string = "833e16b9e2ec0e8495dfc56416e5a197772805d27d2a483e62ba5a453cc59843d1c62f83fc83a5da";
const BLOCK_AES256: string =
  "110c4241be1b85eece8480eaf10362f1c206bf2ee20f194335a4e9e0420c82e49d90e320025142c98a9a99d02a94834f99005da8588617f1e052ecabfb07d3a6e94be042498b3c6d";
const BLOCK_CHACHA: string =
  "833e16b9e2ec0e8495dfc56416e5a197772805d27d2a483e62ba5a453cc59843d1c62f83fc83a5da7d181d59705b5c92e3c72d5e795e90e99d554967b421091a6af55806566005c66713a04cc7b2e2fabdae4f1823dfcae0";

const suiteChecks = (t: Suite): void => {
  const suites: i32[] = [
    TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256,
    TLS12_ECDHE_RSA_AES_128_GCM_SHA256,
    TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384,
    TLS12_ECDHE_RSA_AES_256_GCM_SHA384,
    TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256,
    TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256,
    // ECDHE_RSA with AES-128-CBC, RSA key exchange with AES-128-GCM, and a TLS 1.3 suite: none is in the profile.
    0xc027,
    0x009c,
    0x1301,
  ];
  const seen: string[] = [];
  for (const suite of suites) {
    seen.push(`${tls12SuiteHashLength(suite)}/${tls12SuiteKeyLength(suite)}/${tls12SuiteIvLength(suite)}`);
  }
  t.eqStr(
    "each suite's hash, key and IV lengths, and 0 outside the profile",
    seen.join(" "),
    "32/16/4 32/16/4 48/32/4 48/32/4 32/32/12 32/32/12 0/0/0 0/0/0 0/0/0"
  );
};

const prfChecks = (t: Suite): void => {
  const key256: u8[] = fromHex("9bbe436ba940f017b17652849a71db35");
  const seed256: u8[] = fromHex("a0ba9f936cda311827a6f796ffd5198c");
  t.eqStr(
    "the published SHA-256 PRF vector",
    prfHex(SHA256, key256, "test label", seed256, toI32(100)),
    "e3f229ba727be17b8d122620557cd453c2aab21d07c3d495329b52d4e61edb5a6b301791e90d35c9c9a46b4e14baf9af0fa022f7077def17abfd3797c0564bab4fbc91666e9def9b97fce34f796789baa48082d122ee42c5a72e5a5110fff70187347b66"
  );
  t.eqStr(
    "the published SHA-384 PRF vector",
    prfHex(
      SHA384,
      fromHex("b80b733d6ceefcdc71566ea48e5567df"),
      "test label",
      fromHex("cd665cf6a8447dd6ff8b27555edb7465"),
      toI32(148)
    ),
    "7b0c18e9ced410ed1804f2cfa34a336a1c14dffb4900bb5fd7942107e81c83cde9ca0faa60be9fe34f82b1233c9146a0e534cb400fed2700884f9dc236f80edd8bfa961144c9e8d792eca722a7b32fc3d416d473ebc2c5fd4abfdad05d9184259b5bf8cd4d90fa0d31e2dec479e4f1a26066f2eea9a69236a3e52655c9e9aee691c8f3a26854308d5eaa3be85e0990703d73e56f"
  );
  const one: i32 = 1;
  t.eqStr("one byte is the first of a longer output", prfHex(SHA256, key256, "test label", seed256, one), "e3");
  const key: u8[] = counting(one, SHA256);
  const longest: string = prfHex(SHA256, key, "x", [], TLS12_PRF_MAX_OUTPUT);
  t.eqI32("the longest output is derived whole", toI32(longest.length), TLS12_PRF_MAX_OUTPUT * 2);
  t.eqStr(
    "to its last block",
    longest.slice(toI32(TLS12_PRF_MAX_OUTPUT * 2 - 64)),
    "31a2629cb817d760b402df5c54db1715803fb787418fe38cd383cc169e0a8028"
  );
  t.eqStr("no bytes asked for", prfHex(SHA256, key, "x", [], toI32(0)), "null");
  t.eqStr("a negative length", prfHex(SHA256, key, "x", [], toI32(-1)), "null");
  t.eqStr(
    "an output past the limit",
    prfHex(SHA256, key, "x", [], TLS12_PRF_MAX_OUTPUT + 1),
    "null"
  );
  t.eqStr("SHA-1's hash length", prfHex(toI32(20), key, "x", [], one), "null");
  t.eqStr("a hash length between the two", prfHex(toI32(40), key, "x", [], one), "null");
  const widest: string = repeated("x", TLS12_PRF_MAX_SEED);
  t.eqI32(
    "a label and a seed at their limits",
    toI32(prfHex(SHA384, counting(one, SHA384), widest, counting(one, TLS12_PRF_MAX_SEED), one).length),
    toI32(2)
  );
  t.eqStr("a label past the limit", prfHex(SHA256, key, `${widest}x`, [], one), "null");
  t.eqStr(
    "a seed past the limit",
    prfHex(SHA256, key, "x", counting(one, TLS12_PRF_MAX_SEED + 1), one),
    "null"
  );
  t.eqStr("a label that is not ASCII", prfHex(SHA256, key, "cl\u00e9", [], one), "null");
  // One byte each, which a vector spec cannot write: its strings are UTF-8 text with no control character.
  const del: string = String.fromCharCode(0x7f);
  const high: string = String.fromCharCode(0x80);
  t.eqStr(
    "a label ending in the last ASCII character",
    prfHex(SHA256, key, `a${del}`, [], SHA256),
    "5644ac233a1fa02e2cb2749f02f4d4e3d15866f9945fe56648cd5faf6b9644d7"
  );
  t.eqStr("a label with a high byte first", prfHex(SHA256, key, `${high}a`, [], one), "null");
  t.eqStr("a label with a high byte second", prfHex(SHA256, key, `a${high}`, [], one), "null");
};

const masterChecks = (t: Suite): void => {
  const zero: i32 = 0;
  const session: i32 = 0x40;
  t.eqStr("the extended master secret, SHA-256", emsHex(SHA256, counting(zero, SHA256), counting(session, SHA256)), EMS_SHA256);
  t.eqStr("the extended master secret, SHA-384", emsHex(SHA384, counting(zero, SHA256), counting(session, SHA384)), EMS_SHA384);
  t.eqStr("a session hash one byte short", emsHex(SHA256, counting(zero, SHA256), counting(session, SHA256 - 1)), "null");
  t.eqStr("a session hash of the other hash", emsHex(SHA256, counting(zero, SHA256), counting(session, SHA384)), "null");
  t.eqStr("an empty pre-master secret", emsHex(SHA256, [], counting(session, SHA256)), "null");
  t.eqStr(
    "an extended master secret under SHA-1",
    emsHex(toI32(20), counting(zero, SHA256), counting(session, toI32(20))),
    "null"
  );
  const preMaster: Secret<u8[]> = secret(counting(zero, SHA256));
  const derived: Secret<u8[]> | null = tls12ExtendedMasterSecret(SHA256, preMaster, counting(session, SHA256));
  if (derived !== null) {
    wipe(derived);
  }
  // `wipe` keeps the length, so only the bytes show one.
  t.eqStr("the pre-master secret is still the caller's", secretHex(preMaster), toHex(counting(zero, SHA256)));
  wipe(preMaster);
};

const keyChecks = (t: Suite): void => {
  const aes: i32 = TLS12_ECDHE_RSA_AES_128_GCM_SHA256;
  t.eqStr("the AES-128-GCM key block", new KeyBlock(aes, fromHex(EMS_SHA256)).derive(), BLOCK_AES128);
  t.eqStr(
    "the AES-256-GCM key block, under SHA-384",
    new KeyBlock(TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384, fromHex(EMS_SHA384)).derive(),
    BLOCK_AES256
  );
  t.eqStr(
    "the ChaCha20-Poly1305 key block",
    new KeyBlock(TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256, fromHex(EMS_SHA256)).derive(),
    BLOCK_CHACHA
  );

  t.eqStr("keys for a suite outside the profile", new KeyBlock(toI32(0x009c), fromHex(EMS_SHA256)).derive(), "refused");
  t.eqStr("keys from a master secret of 47 bytes", new KeyBlock(aes, counting(toI32(0), MASTER - 1)).derive(), "refused");
  const clientRandom = new KeyBlock(aes, fromHex(EMS_SHA256));
  clientRandom.clientRandom = counting(toI32(0), RANDOM - 1);
  t.eqStr("a client random of 31 bytes", clientRandom.derive(), "refused");
  const serverRandom = new KeyBlock(aes, fromHex(EMS_SHA256));
  serverRandom.serverRandom = counting(toI32(0), RANDOM + 1);
  t.eqStr("a server random of 33 bytes", serverRandom.derive(), "refused");
  const clientKey = new KeyBlock(aes, fromHex(EMS_SHA256));
  clientKey.clientKey = new Array<u8>(15);
  t.eqStr("a client key array of 15 bytes", clientKey.derive(), "refused");
  const serverKey = new KeyBlock(aes, fromHex(EMS_SHA256));
  serverKey.serverKey = new Array<u8>(32);
  t.eqStr("a server key array of 32 bytes", serverKey.derive(), "refused");
  const clientIv = new KeyBlock(aes, fromHex(EMS_SHA256));
  clientIv.clientIv = new Array<u8>(12);
  t.eqStr("a client IV array of 12 bytes", clientIv.derive(), "refused");
  const serverIv = new KeyBlock(aes, fromHex(EMS_SHA256));
  serverIv.serverIv = new Array<u8>(3);
  t.eqStr("a server IV array of 3 bytes", serverIv.derive(), "refused");
};

const finishedChecks = (t: Suite): void => {
  const from: i32 = 0x80;
  const client256: string = verifyHex(SHA256, fromHex(EMS_SHA256), true, counting(from, SHA256));
  const server256: string = verifyHex(SHA256, fromHex(EMS_SHA256), false, counting(from, SHA256));
  const client384: string = verifyHex(SHA384, fromHex(EMS_SHA384), true, counting(from, SHA384));
  const server384: string = verifyHex(SHA384, fromHex(EMS_SHA384), false, counting(from, SHA384));
  t.eqStr("the client's verify_data, SHA-256", client256, "4d5c12f56f389ab91faef21d");
  t.eqStr("the server's verify_data, SHA-256", server256, "878ce0187351e1cc622d7944");
  t.eqStr("the client's verify_data, SHA-384", client384, "3c949dc8e12f87284ff65050");
  t.eqStr("the server's verify_data, SHA-384", server384, "a35d963c2041ac1833f63000");
  t.eqStr(
    "verify_data over a transcript hash one byte too long",
    verifyHex(SHA256, fromHex(EMS_SHA256), true, counting(from, SHA256 + 1)),
    "null"
  );
  t.eqStr(
    "verify_data under a master secret of 47 bytes",
    verifyHex(SHA256, counting(toI32(0), MASTER - 1), true, counting(from, SHA256)),
    "null"
  );
  t.eqStr("verify_data under SHA-1", verifyHex(toI32(20), fromHex(EMS_SHA256), true, counting(from, toI32(20))), "null");
};

/** Every check of `nish/net/tls/prf12`; the exit code is how many failed. */
export const prfSuite = (): i32 => {
  const t = new Suite("net/tls/prf12");
  suiteChecks(t);
  prfChecks(t);
  masterChecks(t);
  keyChecks(t);
  finishedChecks(t);
  return t.done();
};
