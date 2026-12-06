// The rewrites NL9032 names for `simd_hint_sum`: two `f64` or four `f32`
// lanes added at once, then `sum` and a scalar tail for the elements left
// over. Their -O2 IR holds `<2 x double>` and `<4 x float>`, and they print
// the same totals as the scalar loops.
import { add, loadF32x4, loadF64x2, splatF32x4, splatF64x2, sum } from "nish:simd";

export const total = (xs: f64[]): f64 => {
  let v = splatF64x2(0);
  let i = 0;
  for (; i <= xs.length - 2; i += 2) {
    v = add(v, loadF64x2(xs, i));
  }
  let acc = sum(v);
  for (; i < xs.length; i++) {
    acc += xs[i];
  }
  return acc;
};

export const totalF32 = (xs: f32[]): f32 => {
  let v = splatF32x4(toF32(0));
  let i = 0;
  for (; i <= xs.length - 4; i += 4) {
    v = add(v, loadF32x4(xs, i));
  }
  let acc = sum(v);
  for (; i < xs.length; i++) {
    acc += xs[i];
  }
  return acc;
};

export const main = (): number => {
  const xs: f64[] = [];
  const ys: f32[] = [];
  for (let i = 0; i < 37; i++) {
    xs.push(toF64(i) * 0.5);
    ys.push(toF32(i) * toF32(0.5));
  }
  console.log(total(xs));
  console.log(totalF32(ys));
  console.log(total(xs));
  return 0;
};
