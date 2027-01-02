// The differential corpus for ChaCha20's two keystream paths: runtime-chacha20.c's
// kernel (eight blocks at once on AVX2, four on NEON) and
// std/crypto/chacha20poly1305.ts's `chacha20XorInto`, which a program runs
// instead under `NISH_CHACHA20=soft`, on a CPU without AVX2, and where there
// is no kernel. One process takes one path, so the comparison is
// between runs: tests/run.js's "chacha20 kernel" section runs this binary with
// `NISH_CHACHA20` unset and set to `soft` and holds both to `expected.out`,
// which Node's `crypto.createCipheriv("chacha20-poly1305")` and
// `"chacha20"` wrote over the same corpus.
//
// The lengths sit at each boundary the kernel has: under four blocks (its
// one-block loop), four, eight and twelve blocks and one byte either side (the
// four- and eight-block loops and what they leave to the one-block loop), and
// 16 KiB and 64 KiB with a ragged end. Each message is sealed with a seeded key, nonce
// and associated data, opened again, and run through `chacha20` raw from a
// seeded counter. What is printed is one SHA-256 of each sealed message and
// each raw output, so a single wrong byte changes its line.
//
// After those, `everyLength` takes each length from 0 to 1,024 in turn.
import { chacha20, chacha20Poly1305Open, chacha20Poly1305Seal, poly1305KeyGen } from "nish/crypto/chacha20poly1305";
import { Sha256, sha256 } from "nish/crypto/sha256";

const HEX_DIGITS: string = "0123456789abcdef";

const hexOf = (bytes: u8[]): string => {
  const parts: string[] = [];
  for (const b of bytes) {
    const v: i32 = toI32(b);
    parts.push(HEX_DIGITS.substring(v >> 4, (v >> 4) + 1));
    parts.push(HEX_DIGITS.substring(v & 15, (v & 15) + 1));
  }
  return parts.join("");
};

/** Marsaglia's xorshift32, the same steps as the generator that wrote expected.out. */
class Rng {
  x: u32 = 20261103;
  next(): u32 {
    let x: u32 = this.x;
    x = x ^ (x << 13);
    x = x ^ (x >>> 17);
    x = x ^ (x << 5);
    this.x = x;
    return x;
  }
  bytes(n: i32): u8[] {
    const out: u8[] = [];
    for (let i: i32 = 0; i < n; i += 1) {
      out.push(toU8(this.next() >>> 24));
    }
    return out;
  }
}

/**
 * Each length from 0 to 1,024: the sealed message, `chacha20` over the last
 * counters that fit before 2^32, and the Poly1305 key, hashed together, with
 * one digest printed per 128 lengths. Each message is opened again, refused
 * with one bit of it changed, and refused by `chacha20` one counter later.
 * Gives the length that failed, or -1.
 */
const everyLength = (rng: Rng): i32 => {
  let digest: Sha256 = new Sha256();
  for (let n: i32 = 0; n <= 1024; n += 1) {
    const key: u8[] = rng.bytes(32);
    const nonce: u8[] = rng.bytes(12);
    const aad: u8[] = rng.bytes(n % 21);
    const plaintext: u8[] = rng.bytes(n);
    const at: u32 = rng.next() % toU32(n + 16);
    const blocks: u32 = toU32((n + 63) >> 6);
    const sealed: u8[] | null = chacha20Poly1305Seal(key, nonce, aad, plaintext);
    const polyKey: u8[] | null = poly1305KeyGen(key, nonce);
    // From `first` on, the last block takes the last counter there is.
    const lastCounter: u32 = 4294967295;
    let first: u32 = lastCounter;
    if (blocks > 1) {
      first = lastCounter - (blocks - 1);
    }
    const raw: u8[] | null = chacha20(key, first, nonce, plaintext);
    if (sealed === null || polyKey === null || raw === null) {
      return n;
    }
    digest.update(sealed, 0, toI32(sealed.length));
    digest.update(polyKey, 0, toI32(polyKey.length));
    digest.update(raw, 0, toI32(raw.length));
    const opened: u8[] | null = chacha20Poly1305Open(key, nonce, aad, sealed);
    if (opened === null || hexOf(opened) !== hexOf(plaintext)) {
      return n;
    }
    if (blocks > 1 && chacha20(key, first + 1, nonce, plaintext) !== null) {
      return n;
    }
    sealed[toI32(at)] = sealed[toI32(at)] ^ 1;
    if (chacha20Poly1305Open(key, nonce, aad, sealed) !== null) {
      return n;
    }
    if (n % 128 === 0) {
      console.log(`to ${n}: ${hexOf(digest.digest())}`);
      digest = new Sha256();
    }
  }
  return -1;
};

export const main = (): i32 => {
  const rng: Rng = new Rng();
  const lengths: i32[] = [0, 1, 63, 64, 65, 255, 256, 257, 511, 512, 513, 767, 768, 769, 1000, 4096, 16397, 65541];
  for (const n of lengths) {
    const key: u8[] = rng.bytes(32);
    const nonce: u8[] = rng.bytes(12);
    const aad: u8[] = rng.bytes(toI32(rng.next() % 40));
    const plaintext: u8[] = rng.bytes(n);
    const counter: u32 = rng.next() % 1000000;
    const sealed: u8[] | null = chacha20Poly1305Seal(key, nonce, aad, plaintext);
    if (sealed === null) {
      console.log(`FAIL length ${n}: seal refused`);
      return 1;
    }
    const opened: u8[] | null = chacha20Poly1305Open(key, nonce, aad, sealed);
    if (opened === null || hexOf(opened) !== hexOf(plaintext)) {
      console.log(`FAIL length ${n}: open did not give the plaintext back`);
      return 1;
    }
    const raw: u8[] | null = chacha20(key, counter, nonce, plaintext);
    if (raw === null) {
      console.log(`FAIL length ${n}: chacha20 refused`);
      return 1;
    }
    console.log(`${n}: sealed ${hexOf(sha256(sealed))} raw ${hexOf(sha256(raw))}`);
  }
  const failed: i32 = everyLength(rng);
  if (failed !== -1) {
    console.log(`FAIL length ${failed}: seal, open, refusal or counter edge`);
    return 1;
  }
  return 0;
};
