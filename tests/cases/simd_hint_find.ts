// The searches NL9033 warns on (WP diagnostics S3). Each loop leaves at the
// first element equal to a needle, and LLVM does not vectorise a loop with an
// early exit, so its -O2 IR stays scalar; `simd_hint_find_simd` is the
// rewrite the warning names, and prints the same answers.
export const find = (xs: u8[], c: u8): i32 => {
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] === c) {
      return i;
    }
  }
  return -1;
};

export const findI32 = (xs: i32[], c: i32): i32 => {
  for (let i = 0; i < xs.length; i++) {
    if (c === xs[i]) {
      return i;
    }
  }
  return -1;
};

export const hasByte = (xs: u8[], c: u8): boolean => {
  let found = false;
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] === c) {
      found = true;
      break;
    }
  }
  return found;
};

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
