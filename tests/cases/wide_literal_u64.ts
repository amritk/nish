// A `u64` literal in a function body is read from its digits, never through a
// double, so one past 2^53 is the integer written, and one past 2^63 is the
// unsigned number it spells, wherever it stands: a local, an argument, a
// field, an array element, a return and a case label.
class Box {
  v: u64;
  constructor(v: u64) {
    this.v = v;
  }
}

const top = (): u64 => {
  return 0xDEAD_BEEF_CAFE_BABE;
};

const pick = (x: u64): string => {
  switch (x) {
    case 0xFFFF_FFFF_FFFF_FFFF:
      return "max";
    case 9007199254740993:
      return "odd";
    default:
      return "other";
  }
};

const show = (x: u64): void => {
  console.log(`${x} ${pick(x)}`);
};

export const main = (): number => {
  const mask: u64 = 0x1111111111111111;
  const all: u64 = 0xFFFF_FFFF_FFFF_FFFF;
  console.log(mask);
  console.log(all);
  show(18446744073709551615);
  show(0x8000000000000000);
  const b = new Box(0b1000000000000000000000000000000000000000000000000000000000000001);
  console.log(b.v);
  const xs: u64[] = [9007199254740993, 0o1777777777777777777777];
  for (const x of xs) {
    show(x);
  }
  console.log(top());
  return 0;
};
