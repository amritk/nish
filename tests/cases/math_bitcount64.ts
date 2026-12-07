// Math.ctz64 and Math.clz64 are llvm.cttz.i64 and llvm.ctlz.i64 with `i1 false`, so
// a zero answers 64; Math.popcount64 is llvm.ctpop.i64. Each i64 answer truncates
// to the i32 an `integer<0, 64>` reads as. An i64 and a u64 are the same bits, so
// -1 has 64 set bits and no leading zero. `highestBit` and `setBits` are the idiom
// they exist for: `63 - Math.clz64(w)` and `63 - Math.ctz64(w)` need no overflow
// check, because the answer is ranged.
export const ctz = (x: i64): i32 => Math.ctz64(x);
export const clz = (x: i64): i32 => Math.clz64(x);
export const pop = (x: i64): i32 => Math.popcount64(x);
export const ctzU = (x: u64): i32 => Math.ctz64(x);
export const clzU = (x: u64): i32 => Math.clz64(x);
export const popU = (x: u64): i32 => Math.popcount64(x);

const highestBit = (w: u64): i32 => 63 - Math.clz64(w);
const lowestFromTop = (w: u64): i32 => 63 - Math.ctz64(w);

// The set bits of a bitset, lowest first: each step clears the lowest one.
const setBits = (bits: u64): string => {
  let w = bits;
  const out: string[] = [];
  while (w !== 0) {
    out.push(`${Math.ctz64(w)}`);
    w = w & (w - 1);
  }
  return out.join(",");
};

export const main = (): i32 => {
  const min: i64 = toI64(-1) << 63;
  console.log(`${ctz(0)} ${ctz(1)} ${ctz(-1)} ${ctz(min)} ${ctz(40)}`);
  console.log(`${clz(0)} ${clz(1)} ${clz(-1)} ${clz(-5)} ${clz(4294967296)}`);
  console.log(`${pop(0)} ${pop(1)} ${pop(-1)} ${pop(-2)} ${pop(255)}`);
  const top: u64 = toU64(1) << 63;
  const all: u64 = top | (top - 1);
  console.log(`${ctzU(top)} ${clzU(top)} ${popU(top)} ${ctzU(all)} ${clzU(all)} ${popU(all)}`);
  console.log(`${highestBit(top)} ${highestBit(toU64(1))} ${highestBit(toU64(4096))}`);
  console.log(`${lowestFromTop(top)} ${lowestFromTop(toU64(1))} ${lowestFromTop(toU64(0))}`);
  console.log(setBits(top | toU64(4097)));
  return 0;
};
