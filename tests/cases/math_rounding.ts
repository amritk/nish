// --number-mode f64: Math.round, floor, ceil and trunc at their edges (#943).
// On x86-64 the four call the runtime's `nish_floor`, `nish_ceil` and
// `nish_trunc`, which run SSE4.1's `roundsd` when the CPU has it and libm's
// routine when it does not. tests/run.js runs this twice, once with
// `NISH_SIMD=scalar` pinning libm, holds both to the .out, and its "rounding
// path" checks count which of the two answered. It exports `main`, so
// tests/differential/unmodified.js runs this file under Node as well.
// The halves, the double just below 0.5 (whose `ceil` of the negative is -0),
// 2^52 and -2.225073858507201e-308 (the negated subnormal of greatest
// magnitude, one ulp below the smallest normal) are #1044's edges.
// `x` is a parameter, so no call folds to a constant. A result is printed
// beside its reciprocal, which is how a -0 shows: `${-0}` is "0", and
// `1 / -0` is -Infinity.
const shown = (r: number): string => {
  return `${r} ${1 / r}`;
};

const round = (x: number): void => {
  console.log(shown(Math.round(x)));
};

const others = (x: number): void => {
  console.log(`${shown(Math.floor(x))} | ${shown(Math.ceil(x))} | ${shown(Math.trunc(x))}`);
};

export const main = (): i32 => {
  const inf = 1 / 0;
  round(0);
  round(-0);
  round(0.5);
  round(-0.5);
  round(1.5);
  round(-1.5);
  round(2.5);
  round(-2.5);
  round(0.49999999999999994);
  round(-0.49999999999999994);
  round(4503599627370495.5);
  round(4503599627370496);
  round(9007199254740993);
  round(inf);
  round(-inf);
  round(0 / 0);
  round(-1e-300);
  round(5e-324);
  round(-5e-324);
  round(2.225073858507201e-308);
  round(-2.225073858507201e-308);
  others(0);
  others(-0);
  others(-0.5);
  others(0.5);
  others(-1e-300);
  others(5e-324);
  others(-5e-324);
  others(2.225073858507201e-308);
  others(-2.225073858507201e-308);
  others(1.5);
  others(-1.5);
  others(2.5);
  others(-2.5);
  others(0.49999999999999994);
  others(-0.49999999999999994);
  others(4503599627370496);
  others(-4503599627370496);
  others(-2.7);
  others(2.7);
  others(4503599627370495.5);
  others(-4503599627370495.5);
  others(9007199254740993);
  others(inf);
  others(-inf);
  others(0 / 0);
  return 0;
};
