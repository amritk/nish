// `jsonPutString` at every length its native walks split on: 0 to 64 (the
// byte-at-a-time strings under 4, the loopless copy of 4 to 32, and the
// 16- and 32-byte blocks past it) and 128, 1K, 4K and 8K. Each length is
// written plain; with one quote, backslash, control byte, DEL or high byte
// at every position (every 61st past 64, with eight of those bytes); and
// with those bytes spread every 1, 7 and 37 bytes. Each string is written so
// that it ends on the destination's last byte, from a cursor and a source
// offset that move with the length, and again one byte later, where it must
// answer -1 and leave the byte before the cursor alone.
//
// Each line is one length: how many strings, and an FNV-1a hash of every
// byte written. generate.mjs writes expected.out from `JSON.stringify` of
// the same strings, read a byte a character, so the bytes are JavaScript's
// spelling rather than this repository's:
//
//   node tests/link/std_json_writer_lengths/generate.mjs
//
// tests/simd/byte-runs.c holds each native walk to the same rows under
// every NISH_SIMD path, with the destination's end at a guard page.
import { jsonPutString } from "nish/json";

/** The bytes that need care: each control byte, the quote, the backslash, DEL and two high bytes. */
const shortKinds = (): u8[] => {
  const k = new Array<u8>(37);
  for (let i = 0; i < 32; i++) k[i] = toU8(i);
  k[32] = 34;
  k[33] = 92;
  k[34] = 127;
  k[35] = 128;
  k[36] = 255;
  return k;
};

/** Eight of those bytes, for the long lengths. */
const longKinds: readonly u8[] = [34, 92, 0, 10, 31, 127, 128, 255];

/** The running hash, the string count, and the short destinations that did not answer -1. */
class Tally {
  hash: u32 = 2166136261;
  cases: i32 = 0;
  wrong: i32 = 0;
}

/**
 * Writes `src[from .. from + n)` so that it ends at `dst`'s last byte, hashes
 * what it wrote into `t`, then writes it one byte later, where it must
 * answer -1 and leave the byte before its cursor as it was.
 */
const write = (
  t: Tally,
  dst: u8[],
  src: u8[],
  from: i32,
  n: i32,
  want: i32,
): void => {
  const at = dst.length - want;
  const end = jsonPutString(dst, at, src, from, n);
  t.cases += 1;
  if (end !== dst.length) {
    t.wrong += 1;
    return;
  }
  for (let i = at; i < end; i++) t.hash = (t.hash ^ toU32(dst[i])) * 16777619;
  dst[at] = 0xee;
  if (jsonPutString(dst, at + 1, src, from, n) !== -1 || dst[at] !== 0xee)
    t.wrong += 1;
};

/** The length `JSON.stringify` gives `src[from .. from + n)` read a byte a character. */
const quoted = (src: u8[], from: i32, n: i32): i32 => {
  let w = 2;
  for (let i = from; i < from + n; i++) {
    const c = src[i];
    if (
      c === 34 ||
      c === 92 ||
      c === 8 ||
      c === 9 ||
      c === 10 ||
      c === 12 ||
      c === 13
    )
      w += 2;
    else if (c < 32) w += 6;
    else w += 1;
  }
  return w;
};

/** `src[from .. from + n)` plain: the letters a to z over and over. */
const plain = (src: u8[], from: i32, n: i32): void => {
  for (let i = 0; i < n; i++) src[from + i] = toU8(97 + (i % 26));
};

export const main = (): i32 => {
  const lengths = new Array<i32>(69);
  for (let i = 0; i < 65; i++) lengths[i] = i;
  lengths[65] = 128;
  lengths[66] = 1024;
  lengths[67] = 4096;
  lengths[68] = 8192;
  const small: readonly u8[] = shortKinds();
  const src = new Array<u8>(8192 + 3);
  const gaps: readonly i32[] = [1, 7, 37];
  let wrong = 0;
  for (const n of lengths) {
    const t = new Tally();
    const from = n % 3;
    const kinds = n <= 64 ? small : longKinds;
    const step = n <= 64 ? 1 : 61;
    // The destination ends at the answer's last byte, a cursor `n % 5` in.
    plain(src, from, n);
    write(
      t,
      new Array<u8>((n % 5) + quoted(src, from, n)),
      src,
      from,
      n,
      quoted(src, from, n),
    );
    for (const k of kinds) {
      for (let p = 0; p < n; p += step) {
        plain(src, from, n);
        src[from + p] = k;
        const want = quoted(src, from, n);
        write(t, new Array<u8>((n % 5) + want), src, from, n, want);
      }
    }
    for (const g of gaps) {
      plain(src, from, n);
      for (let i = 0; i < n; i += g)
        src[from + i] = kinds[(i / g) % kinds.length];
      const want = quoted(src, from, n);
      write(t, new Array<u8>((n % 5) + want), src, from, n, want);
    }
    console.log(`${n}: ${t.cases} strings, hash ${t.hash}`);
    wrong += t.wrong;
  }
  console.log(`${wrong} wrong`);
  return 0;
};
