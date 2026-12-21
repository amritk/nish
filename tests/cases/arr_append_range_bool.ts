// The `emitAppendRange` byte copy on `boolean[]`: boolean slots are `i8`
// (#3457), so `elementBytes` in src/codegen/arrays.ts hands their addresses to
// `llvm.memcpy` with no bitcast, and every copied byte reads back as the same
// 0 or 1 (#3490). The second call copies within `dst`, from below its old length.
const append = (dst: boolean[], src: boolean[], at: i32, n: i32): void => {
  for (let j: i32 = 0; j < n; j++) {
    dst.push(src[at + j]);
  }
};

export const test = (): i32 => {
  const src: boolean[] = [true, false, true, true, false, true];
  const dst: boolean[] = [false];
  append(dst, src, 1, 4); // false false true true false
  append(dst, dst, 2, 3); // false false true true false true true false
  let bits: i32 = 0;
  for (let i: i32 = 0; i < dst.length; i++) {
    bits = bits * 2 + (dst[i] ? 1 : 0);
  }
  return dst.length * 1000 + bits;
};
