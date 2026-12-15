// A `boolean` or `f64` module constant whose initialiser folds a shift, a
// bitwise operator or a conversion holds the answer the fixed-width
// operation gives, and --emit-ts writes that folded value: TypeScript's
// operators on a double would shift at 32 bits, not at the operand's width.
// Each line prints the folded constant and the same expression computed at
// run time.
const A: u8 = 200;
const ONE: u8 = 1;
const X: u8 = 144;
const M: i32 = -1;
const Z: i32 = 0;
const SHIFT_WRAPS: boolean = (A << ONE) === X;
const LOGICAL: boolean = (M >>> Z) === M;
const WIDENED: f64 = toF64(A << ONE);
const CONVERTED: boolean = toU8(A + A) === X;

const runtime = (a: u8, one: u8, x: u8, m: i32, z: i32): void => {
  console.log((a << one) === x);
  console.log((m >>> z) === m);
  console.log(toF64(a << one));
  console.log(toU8(a + a) === x);
};

export const main = (): number => {
  console.log(SHIFT_WRAPS);
  console.log(LOGICAL);
  console.log(WIDENED);
  console.log(CONVERTED);
  runtime(200, 1, 144, -1, 0);
  return 0;
};
