// NL9032: a floating-point sum over an array names the `nish:simd` rewrite with the array, the accumulator and the lane count.
export const total = (xs: f64[]): f64 => {
  let acc: f64 = 0;
  for (let i = 0; i < xs.length; i++) {
    acc += xs[i];
  }
  return acc;
};

export const main = (): number => {
  console.log(total([1, 2, 3]));
  return 0;
};
