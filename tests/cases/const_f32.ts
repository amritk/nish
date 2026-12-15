// An `f32` constant folds at f32: its literal is rounded to the nearest
// float once, and the loop compares against the float itself, so the IR
// holds the constant as an f32 hex literal and converts nothing at run time.
const NEAR2: f32 = 2500;
const TENTH: f32 = 0.1;
const STEP: f32 = TENTH * 3;
const ODD: f32 = toF32(16777217);

const countBelow = (limit: i32): i32 => {
  let n = 0;
  let d: f32 = 0;
  for (let i = 0; i < limit; i++) {
    if (d * d < NEAR2) {
      n = n + 1;
    }
    d = d + 1;
  }
  return n;
};

export const main = (): number => {
  console.log(countBelow(100));
  console.log(TENTH);
  console.log(STEP);
  console.log(ODD);
  return 0;
};
