// The rewrites NL9033 names for `simd_hint_find`: sixteen `u8` or four `i32`
// lanes compared at once, and a scalar scan only of the block that matched and
// of the elements left over. Their -O2 IR holds `<16 x i8>` and `<4 x i32>`,
// and they print the same answers as the scalar loops.
import { any, eq, loadI32x4, loadU8x16, splatI32x4, splatU8x16 } from "nish:simd";

export const find = (xs: u8[], c: u8): i32 => {
  const needle = splatU8x16(c);
  let i = 0;
  for (; i <= xs.length - 16; i += 16) {
    if (any(eq(loadU8x16(xs, i), needle))) {
      break;
    }
  }
  for (; i < xs.length; i++) {
    if (xs[i] === c) {
      return i;
    }
  }
  return -1;
};

export const findI32 = (xs: i32[], c: i32): i32 => {
  const needle = splatI32x4(c);
  let i = 0;
  for (; i <= xs.length - 4; i += 4) {
    if (any(eq(loadI32x4(xs, i), needle))) {
      break;
    }
  }
  for (; i < xs.length; i++) {
    if (xs[i] === c) {
      return i;
    }
  }
  return -1;
};

export const hasByte = (xs: u8[], c: u8): boolean => find(xs, c) >= 0;

export const main = (): number => {
  const bs: u8[] = [];
  const is: i32[] = [];
  for (let i = 0; i < 37; i++) {
    bs.push(toU8(i));
    is.push(i * 3);
  }
  console.log(find(bs, 30));
  console.log(find(bs, 200));
  console.log(findI32(is, 99));
  console.log(findI32(is, 100));
  console.log(hasByte(bs, 36));
  console.log(hasByte(bs, 37));
  return 0;
};
