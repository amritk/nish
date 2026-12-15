// A constant table's elements may shift, mask and convert: a bare integer
// folds at the table's literal width, and a conversion to the element type is
// a value of that type, which operators over the same type keep. Each element
// prints the value the same expression computes at run time.
const FLAGS: readonly u32[] = [1 << 3, 0xF0 | 0x0F, toU32(-1), ~toU32(0) >>> toU32(28)];
const BYTES: readonly u8[] = [toU8(511), toU8(0x80) >> toU8(7)];

const runtime = (one: i32, ones: u32): void => {
  console.log(one << 3);
  console.log(toU32(0xf0) | toU32(0x0f));
  console.log(toU32(-one));
  console.log(ones >>> 28);
  console.log(toU8(511 * one));
  console.log(toU8(0x80) >> toU8(7));
};

export const main = (): number => {
  for (const f of FLAGS) {
    console.log(f);
  }
  for (const b of BYTES) {
    console.log(b);
  }
  runtime(1, 0xFFFFFFFF);
  return 0;
};
