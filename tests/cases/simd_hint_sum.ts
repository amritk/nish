// The float sums NL9032 warns on (WP diagnostics S3). Each loop adds an
// `f64[]` or `f32[]` in source order, which LLVM may not reorder without
// fast-math, so its -O2 IR stays scalar; `simd_hint_sum_simd` is the rewrite
// the warning names, and prints the same totals. The halves sum exactly in
// either order, so the two programs' output is equal to the bit.
export const total = (xs: f64[]): f64 => {
  let acc: f64 = 0;
  for (let i = 0; i < xs.length; i++) {
    acc += xs[i];
  }
  return acc;
};

export const totalF32 = (xs: f32[]): f32 => {
  let acc: f32 = toF32(0);
  for (let i = 0; i < xs.length; i++) {
    acc = acc + xs[i];
  }
  return acc;
};

export const totalOf = (xs: f64[]): f64 => {
  let acc: f64 = 0;
  for (const x of xs) {
    acc += x;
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
  console.log(totalOf(xs));
  return 0;
};
