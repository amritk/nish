// A float context reaches a literal only through arithmetic on literals
// alone: a sibling that checks to an integer gives the literal its type, so
// each sum below is `i32` arithmetic converted once, as it was before float
// bindings reached literals. Threading the float in regardless would make
// `100` an f64 meeting the `i32` `i * 10`.
export const main = (): i32 => {
  const i: i32 = 3;
  const n: i32 = 5;
  const a: i32 = 2;
  const b: i32 = 4;
  const c: boolean = n > 2;
  const left = toF64(100 + i * 10);
  const right = toF64(i * 10 + 100);
  const nested = toF64(1 + 2 + i);
  const product = toF64(2 * 3 + n);
  const chosen = toF64(c ? 1 + n * 2 : n);
  const rem = toF32(7 - (n % 3));
  const negated = toF64(-1 - (a + b * 2));
  console.log(`${left} ${right} ${nested} ${product} ${chosen} ${rem} ${negated}`);
  return 0;
};
