// `equalBytes` and `compareBytes` at both edges of every range: a window that
// ends exactly at an array's end is compared, one byte past it answers
// `false` or an `Err` naming the window, and a difference is found in the
// sixteen-byte block, in the scalar tail and at each lengths' seam (0, 15,
// 16, 17, 33).
import { compareBytes, equalBytes } from "nish/bytes";

const show = (r: Result<i32, string>): string => (r.ok ? `ok ${r.value}` : `err ${r.error}`);

const filled = (n: i32): u8[] => {
  const b: u8[] = [];
  for (let i = 0; i < n; i++) {
    b.push(toU8(i & 0x7f));
  }
  return b;
};

const poke = (b: u8[], i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(b.length)) {
    b[i] = toU8(v & 0xff);
  }
};

export const main = (): i32 => {
  const a = filled(40);
  const b = filled(40);
  // Equal lengths across the block seam.
  console.log(`${equalBytes(a, 0, b, 0, 0)} ${equalBytes(a, 0, b, 0, 15)} ${equalBytes(a, 0, b, 0, 16)} ${equalBytes(a, 0, b, 0, 17)} ${equalBytes(a, 0, b, 0, 33)} ${equalBytes(a, 0, b, 0, 40)}`);
  // A window ending at the end of `a`, then one byte past it.
  console.log(`${equalBytes(a, 7, b, 7, 33)} ${equalBytes(a, 8, b, 8, 33)}`);
  console.log(`${show(compareBytes(a, 7, b, 7, 33))} | ${show(compareBytes(a, 8, b, 0, 33))}`);
  // The same past `b`'s end, and a negative start in each.
  console.log(`${equalBytes(a, 0, b, 8, 33)} ${equalBytes(a, -1, b, 0, 3)} ${equalBytes(a, 0, b, -1, 3)}`);
  console.log(show(compareBytes(a, 0, b, 8, 33)));
  console.log(show(compareBytes(a, -1, b, 0, 3)));
  console.log(show(compareBytes(a, 0, b, -1, 3)));
  // A negative count, and a zero count at each array's end.
  console.log(`${equalBytes(a, 0, b, 0, -1)} ${equalBytes(a, 40, b, 40, 0)} ${equalBytes(a, 41, b, 0, 0)}`);
  console.log(`${show(compareBytes(a, 0, b, 0, -1))} | ${show(compareBytes(a, 40, b, 40, 0))}`);
  // A window that would overflow i32 is outside, not wrapped inside.
  console.log(`${equalBytes(a, 2147483647, b, 0, 1)} ${show(compareBytes(a, 2147483647, b, 0, 1))}`);
  // The same past `b`'s end, and an INT_MAX count, which no window holds.
  console.log(`${equalBytes(a, 0, b, 2147483647, 1)} ${show(compareBytes(a, 0, b, 2147483647, 1))}`);
  console.log(`${equalBytes(a, 0, b, 0, 2147483647)} ${show(compareBytes(a, 0, b, 0, 2147483647))}`);
  // A difference in the first block (index 5), in the tail (index 20) and in
  // the last byte of a 33-byte window (index 32), each way round.
  poke(b, 5, 200);
  console.log(`${equalBytes(a, 0, b, 0, 33)} ${show(compareBytes(a, 0, b, 0, 33))} ${show(compareBytes(b, 0, a, 0, 33))} ${equalBytes(a, 6, b, 6, 27)}`);
  poke(b, 5, 5);
  poke(b, 20, 0);
  console.log(`${equalBytes(a, 0, b, 0, 33)} ${show(compareBytes(a, 0, b, 0, 33))} ${show(compareBytes(b, 0, a, 0, 33))} ${equalBytes(a, 0, b, 0, 20)}`);
  poke(b, 20, 20);
  poke(b, 32, 255);
  console.log(`${equalBytes(a, 0, b, 0, 33)} ${show(compareBytes(a, 0, b, 0, 33))} ${equalBytes(a, 0, b, 0, 32)}`);
  // Unaligned windows of one array: `a[1, 17)` against `a[0, 16)` differ at
  // their first byte, and a window against itself is equal.
  console.log(`${show(compareBytes(a, 1, a, 0, 16))} ${equalBytes(a, 3, a, 3, 37)}`);
  return 0;
};
