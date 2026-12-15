// A fraction beside an integer operand takes that integer type: only a float
// sibling or a float binding makes a literal a float in i32 mode.
export const main = (): i32 => {
  const n: i32 = 2;
  const x = 1.5 + n;
  return toI32(x);
};
