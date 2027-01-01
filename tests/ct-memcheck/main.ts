// The marked program tests/ct-memcheck.js runs under Valgrind memcheck: every key,
// nonce, private scalar and plaintext is undefined memory before std/crypto reads it.
//
// `std` runs the shipped code, which must raise no report. `branch` and `address` run
// two functions of tests/cases/ct_asm_refused.ts that leak on purpose, which must.
//
// `published` opens a public value (a public key, a signature, a ciphertext). `held`
// opens nothing: a shared secret, a header mask or a plaintext stays undefined, and the
// line says how many of its bytes are, so a mark that stopped reaching the output fails.
// A nonce and a plaintext are held before the seal: the key alone makes the output secret.

import { Secret, expose, secret, wipe } from "nish:secret";
import { aesGcmOpen, aesGcmSeal, aesHeaderMask, aesKey } from "nish/crypto/aes";
import {
  chacha20HeaderMask,
  chacha20Poly1305Open,
  chacha20Poly1305Seal,
} from "nish/crypto/chacha20poly1305";
import {
  P256SignScratch,
  P256_SIGNATURE_SIZE,
  p256Ecdh,
  p256PublicKey,
  p256Sign,
  p256SignSha256Into,
} from "nish/crypto/p256";
import { x25519, x25519Base } from "nish/crypto/x25519";
import { indexedLookup, naiveEqual } from "../cases/ct_asm_refused";

declare function ct_secret(p: CountedBy<u8[], "n">, n: u32): void;
declare function ct_undefined(p: CountedBy<u8[], "n">, n: u32): u32;
declare function ct_publish(p: CountedBy<u8[], "n">, n: u32): u32;
declare function ct_report(): void;

const bytes = (n: i32, seed: i32): u8[] => {
  const out: u8[] = new Array<u8>(n);
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = toU8((i * 7 + seed) & 255);
  }
  return out;
};

const marked = (n: i32, seed: i32): u8[] => {
  const out: u8[] = bytes(n, seed);
  ct_secret(out, toU32(out.length));
  return out;
};

const published = (label: string, a: u8[] | null): void => {
  if (a === null) {
    console.log(`${label} null`);
    return;
  }
  const secretBytes: u32 = ct_publish(a, toU32(a.length));
  console.log(`${label} published ${secretBytes} of ${a.length} secret`);
};

const held = (label: string, a: u8[] | null): void => {
  if (a === null) {
    console.log(`${label} null`);
    return;
  }
  console.log(`${label} held ${ct_undefined(a, toU32(a.length))} of ${a.length} secret`);
};

// A copy, so that `held` reaches C outside `expose`, which refuses a call to it.
const copyOf = (a: u8[]): u8[] => {
  const out: u8[] = new Array<u8>(32);
  for (let i: i32 = 0; i < 32 && i < toI32(a.length); i++) {
    out[i] = a[i];
  }
  return out;
};

const agreed = (label: string, shared: Secret<u8[]> | null): void => {
  if (shared === null) {
    console.log(`${label} null`);
    return;
  }
  held(label, expose(shared, copyOf));
};

const runX25519 = (): void => {
  const key: Secret<u8[]> = secret(marked(32, 3));
  published("x25519Base", x25519Base(key));
  const shared: Secret<u8[]> | null = x25519(key, bytes(32, 9));
  agreed("x25519", shared);
  if (shared !== null) {
    wipe(shared);
  }
  wipe(key);
};

const runP256 = (): void => {
  const key: Secret<u8[]> = secret(marked(32, 3));
  const point: u8[] | null = p256PublicKey(key);
  published("p256PublicKey", point);
  if (point !== null) {
    const other: Secret<u8[]> = secret(marked(32, 5));
    const shared: Secret<u8[]> | null = p256Ecdh(other, point);
    agreed("p256Ecdh", shared);
    if (shared !== null) {
      wipe(shared);
    }
    wipe(other);
  }
  published("p256Sign", p256Sign(key, bytes(32, 1)));
  const msg: u8[] = bytes(200, 6);
  const sig: u8[] = new Array<u8>(P256_SIGNATURE_SIZE);
  const signed: boolean = p256SignSha256Into(new P256SignScratch(), key, msg, 0, toI32(msg.length), sig, 0);
  published("p256SignSha256Into", signed ? sig : null);
  wipe(key);
};

const runAes = (size: i32): void => {
  const key = aesKey(marked(size, 3));
  if (key === null) {
    console.log("aesKey null");
    return;
  }
  const iv: u8[] = marked(12, 8);
  const aad: u8[] = bytes(13, 2);
  const plain: u8[] = marked(300, 4);
  held(`aes${size * 8} nonce`, iv);
  held(`aes${size * 8} plaintext`, plain);
  const sealed: u8[] | null = aesGcmSeal(key, iv, aad, plain);
  published(`aes${size * 8} seal`, sealed);
  if (sealed !== null) {
    held(`aes${size * 8} open`, aesGcmOpen(key, iv, aad, sealed));
    sealed[0] = sealed[0] ^ 1;
    held(`aes${size * 8} open forged`, aesGcmOpen(key, iv, aad, sealed));
  }
  held(`aes${size * 8} header mask`, aesHeaderMask(key, bytes(16, 7)));
};

const runChacha = (): void => {
  const key: u8[] = marked(32, 3);
  const nonce: u8[] = marked(12, 8);
  const aad: u8[] = bytes(13, 2);
  const plain: u8[] = marked(1000, 4);
  held("chacha20poly1305 nonce", nonce);
  held("chacha20poly1305 plaintext", plain);
  const sealed: u8[] | null = chacha20Poly1305Seal(key, nonce, aad, plain);
  published("chacha20poly1305 seal", sealed);
  if (sealed !== null) {
    held("chacha20poly1305 open", chacha20Poly1305Open(key, nonce, aad, sealed));
    sealed[0] = sealed[0] ^ 1;
    held("chacha20poly1305 open forged", chacha20Poly1305Open(key, nonce, aad, sealed));
  }
  held("chacha20 header mask", chacha20HeaderMask(key, bytes(16, 7)));
};

export const main = (): i32 => {
  const mode: string = process.argv.length > 1 ? process.argv[1] : "";
  if (mode === "std") {
    runX25519();
    runP256();
    runAes(16);
    runAes(32);
    runChacha();
    ct_report();
    return 0;
  }
  if (mode === "branch") {
    const verdict: u8[] = bytes(1, 0);
    // Stored, not compared: a branch here would be this program's leak, not the compare's.
    verdict[0] = toU8(naiveEqual(marked(32, 3), bytes(32, 3)));
    return 0;
  }
  if (mode === "address") {
    const table: u32[] = new Array<u32>(16);
    const index: u8[] = marked(1, 3);
    const found: u32 = indexedLookup(table, toU32(index[0]));
    index[0] = toU8(found & 255);
    return 0;
  }
  console.log(`unknown mode ${mode}`);
  return 2;
};
