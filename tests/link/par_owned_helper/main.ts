// A constructor may store what a helper answers and still own it, when the
// helper takes only plain values and answers only memory it allocated:
// `depthStack` answers `new Array` or a `const` array of bytes it pushed,
// `cells` the answer of `depthStack` (`returnsForeign`, src/analysis/attributes.ts).
// This is `JsonTokenizer`'s depth stack, without the bytes it reads. The
// checksum is the serial loop's.
import { parallelMapInto } from "nish/threads";

const depthStack = (depth: i32): u8[] => {
  if (depth >= 0 && depth <= 255) {
    return new Array<u8>(toU8(depth));
  }
  const stack: u8[] = [];
  let k: i32 = 0;
  while (k < depth) {
    stack.push(toU8(0));
    k += 1;
  }
  return stack;
};

const cells = (depth: i32): u8[] => depthStack(depth);

class Walker {
  stack: u8[];
  top: i32;
  constructor(depth: i32) {
    this.stack = cells(depth);
    this.top = 0;
  }
  open(kind: i32): void {
    if (this.top >= 0 && this.top < toI32(this.stack.length)) {
      this.stack[this.top] = toU8(kind);
      this.top = this.top + 1;
    }
  }
}

const walk = (x: i32): i32 => {
  const w = new Walker(x % 2 === 0 ? 4 : 300);
  w.open(x % 5);
  w.open(1);
  return toI32(w.stack[0]) + w.top + toI32(w.stack.length);
};

export const main = (): i32 => {
  const n: i32 = 200000;
  const src = new Array<i32>(n);
  for (let i: i32 = 0; i < toI32(src.length); i++) {
    src[i] = i;
  }
  const dst = new Array<i32>(n);
  parallelMapInto(src, dst, walk);
  let sum: i64 = 0;
  let serial: i64 = 0;
  for (let i: i32 = 0; i < toI32(dst.length); i++) {
    sum = sum + toI64(dst[i]);
    serial = serial + toI64(walk(i));
  }
  console.log(`${dst[0]} ${dst[1]} ${sum} ${sum === serial}`);
  return 0;
};
