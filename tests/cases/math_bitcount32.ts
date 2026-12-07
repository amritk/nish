// Math.ctz32 is llvm.cttz.i32 with `i1 false`, so a zero answers 32; Math.popcount32
// is llvm.ctpop.i32. An i32 and a u32 are the same bits, so -1 has 32 set bits.
// `lowestBit` needs no overflow check on `31 - Math.ctz32(w)`: the answer is ranged.
export const ctz = (x: i32): i32 => Math.ctz32(x);
export const pop = (x: i32): i32 => Math.popcount32(x);
export const ctzU = (x: u32): i32 => Math.ctz32(x);
export const popU = (x: u32): i32 => Math.popcount32(x);

const fromTop = (w: u32): i32 => 31 - Math.ctz32(w);

export const main = (): i32 => {
  console.log(`${ctz(0)} ${ctz(1)} ${ctz(-1)} ${ctz(40)} ${ctz(-2147483648)}`);
  console.log(`${pop(0)} ${pop(1)} ${pop(-1)} ${pop(-2)} ${pop(255)}`);
  const top: u32 = 2147483648;
  const all: u32 = 4294967295;
  console.log(`${ctzU(top)} ${popU(top)} ${ctzU(all)} ${popU(all)}`);
  console.log(`${fromTop(top)} ${fromTop(toU32(1))} ${fromTop(toU32(0))}`);
  return 0;
};
