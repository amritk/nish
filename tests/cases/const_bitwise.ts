// Shifts, bitwise operators and conversions fold to the answer the
// instruction gives at run time: the count masked to the width, `>>` the
// sign's shift on a signed type and zeros' on an unsigned one, `>>>` zeros'
// at the type's width, and unsigned arithmetic wrapping. Each line prints the
// folded constant and the same expression computed at run time.
const HI: u32 = 0xDEADBEEF;
const LO: u32 = 0x12345678;
const M2: u64 = (toU64(HI) << 32) | toU64(LO);
const MIXED: u64 = (M2 ^ 0xFF) & ~toU64(0xF0);
const SHIFTED: u64 = M2 >> 60;
const LOGICAL: i32 = -1 >>> 0;
const ARITH: i32 = -16 >> 2;
const BIG_COUNT: i32 = 1 << 33;
const U32_WRAP: u32 = 0xFFFFFFFF + 2;
const U8_WRAP: u8 = 200 + 100;
const U8_SHIFT: u8 = 1 << 9;
const U16_NOT: u16 = ~0;
const I64_NEG: i64 = -1 >>> 60;
const NARROW: i32 = toI32(M2);
const SATURATED: u8 = toU8(toF64(300));

const runtime = (hi: u32, lo: u32, one: i32, sixteen: i32, two: u8, ones: u32): void => {
  const m2 = (toU64(hi) << 32) | toU64(lo);
  console.log(m2);
  console.log((m2 ^ toU64(0xff)) & ~toU64(0xf0));
  console.log(m2 >> toU64(60));
  console.log(-one >>> 0);
  console.log(-sixteen >> 2);
  console.log(one << 33);
  console.log(ones + toU32(two));
  console.log(toU8(200) + toU8(100));
  console.log(toU8(one) << toU8(9));
  console.log(~toU16(0));
  console.log(toI64(-one) >>> toI64(60));
  console.log(toI32(m2));
  console.log(toU8(toF64(300)) + two - two);
};

export const main = (): number => {
  console.log(M2);
  console.log(MIXED);
  console.log(SHIFTED);
  console.log(LOGICAL);
  console.log(ARITH);
  console.log(BIG_COUNT);
  console.log(U32_WRAP);
  console.log(U8_WRAP);
  console.log(U8_SHIFT);
  console.log(U16_NOT);
  console.log(I64_NEG);
  console.log(NARROW);
  console.log(SATURATED);
  runtime(HI, LO, 1, 16, 2, 0xFFFFFFFF);
  return 0;
};
