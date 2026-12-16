// `indexOfByte` in `nish/bytes` compares sixteen bytes at a time with
// `nish:simd` and finishes the last fewer-than-sixteen one at a time. This
// program holds it to `scalarIndexOf`, the same search one byte at a time, on
// buffers of 0, 1, 15, 16, 17, 31, 32, 33 and 1000 bytes, with the byte at each
// position (and again 7 and 17 bytes later, so the first of several matches is
// the answer) and absent. Up to 33 bytes it tries every `from`/`to` pair from
// -1 to one past the end; at 1000 bytes the pairs around the match, the block
// edges and both ends. That reaches the lane loop with and without a match,
// the scalar tail with and without one, and each clamp: a negative `from`, a
// `from` past `to`, a negative `to` and a `to` past the end.
import { indexOfByte } from "nish/bytes";

/** The search `indexOfByte` answers, one byte at a time, its clamps spelled out. */
const scalarIndexOf = (b: u8[], byte: u8, from: i32, to: i32): i32 => {
  const n: i32 = toI32(b.length);
  const end: i32 = to < 0 ? 0 : to < n ? to : n;
  let i: i32 = from < 0 ? 0 : from < end ? from : end;
  while (i >= 0 && i < end && i < n) {
    if (b[i] === byte) {
      return i;
    }
    i += 1;
  }
  return -1;
};

/**
 * `length` bytes, none of them `byte`, with `byte` at `at`, `at + 7` and
 * `at + 17` where those lie in the buffer; `at` of -1 places none.
 */
const buffer = (length: i32, byte: u8, at: i32): u8[] => {
  const b: u8[] = new Array<u8>(length);
  let i: i32 = 0;
  while (i >= 0 && i < length && i < toI32(b.length)) {
    // Every value but `byte`: the other 255, in a pattern with no period of 16.
    const v: i32 = (i * 37 + 11) % 255;
    b[i] = toU8((toI32(byte) + 1 + v) % 256);
    i += 1;
  }
  if (at >= 0) {
    const marks: i32[] = [at, at + 7, at + 17];
    for (const m of marks) {
      if (m >= 0 && m < toI32(b.length)) {
        b[m] = byte;
      }
    }
  }
  return b;
};

/** Pairs checked, pairs with a match, and pairs `indexOfByte` got wrong. */
const tally = new Array<i32>(3);

const check = (b: u8[], byte: u8, at: i32, from: i32, to: i32): void => {
  const want: i32 = scalarIndexOf(b, byte, from, to);
  const got: i32 = indexOfByte(b, byte, from, to);
  tally[0] += 1;
  if (want >= 0) {
    tally[1] += 1;
  }
  if (got !== want) {
    if (tally[2] < 10) {
      console.log(`mismatch: length ${b.length} byte ${byte} at ${at} from ${from} to ${to}: ${got}, want ${want}`);
    }
    tally[2] += 1;
  }
};

/** Every `from`/`to` pair from -1 to `length + 1`. */
const everyPair = (b: u8[], byte: u8, at: i32): void => {
  const length: i32 = toI32(b.length);
  let from: i32 = -1;
  while (from <= length + 1) {
    let to: i32 = -1;
    while (to <= length + 1) {
      check(b, byte, at, from, to);
      to += 1;
    }
    from += 1;
  }
};

/** The pairs around `at`, the block edges near it and both ends. */
const edgePairs = (b: u8[], byte: u8, at: i32): void => {
  const length: i32 = toI32(b.length);
  const block: i32 = at < 0 ? 0 : at - (at % 16);
  const edges: i32[] = [-1, 0, 1, at - 1, at, at + 1, block, block + 16, length - 17, length - 16, length - 1, length, length + 1];
  for (const from of edges) {
    for (const to of edges) {
      check(b, byte, at, from, to);
    }
  }
};

const sweep = (byte: u8): void => {
  const lengths: i32[] = [0, 1, 15, 16, 17, 31, 32, 33, 1000];
  for (const length of lengths) {
    let at: i32 = -1;
    while (at < length) {
      const b: u8[] = buffer(length, byte, at);
      if (length <= 33) {
        everyPair(b, byte, at);
      } else {
        edgePairs(b, byte, at);
      }
      at += 1;
    }
  }
};

export const main = (): i32 => {
  // A newline, and the two bytes a signed compare would get wrong.
  sweep(toU8(10));
  sweep(toU8(0));
  sweep(toU8(255));
  console.log(`checked ${tally[0]}, found ${tally[1]}, mismatches ${tally[2]}`);
  // A few answers spelled out: "a,bc\n,d\n" searched for `\n` and `,`.
  const text: u8[] = [97, 44, 98, 99, 10, 44, 100, 10];
  console.log(indexOfByte(text, toU8(10), 0, 8));
  console.log(indexOfByte(text, toU8(10), 5, 8));
  console.log(indexOfByte(text, toU8(44), 2, 5));
  console.log(indexOfByte(text, toU8(44), -3, 100));
  console.log(indexOfByte(text, toU8(10), 6, 3));
  return tally[2] === 0 ? 0 : 1;
};
