// The loops NL9029 and NL9030 leave alone (WP diagnostics S3): an integer sum
// and an element-wise scale, which LLVM vectorises itself at -O2 (`<4 x i32>`,
// `<2 x double>`); a sum that starts from a counter the loop does not declare,
// the shape of a rewrite's scalar tail, which covers only the elements left
// over; and a `for...of` sum, the form `examples/arrays.ts` shows a reader.
import { wrappingAdd } from "nish:unsafe";

export const isum = (xs: i32[]): i32 => {
  let acc = 0;
  for (let i = 0; i < xs.length; i++) {
    acc = wrappingAdd(acc, xs[i]);
  }
  return acc;
};

export const scale = (xs: f64[], k: f64): void => {
  for (let i = 0; i < xs.length; i++) {
    xs[i] = xs[i] * k;
  }
};

export const tail = (xs: f64[]): f64 => {
  let acc: f64 = 0;
  let i = 0;
  for (; i < xs.length; i++) {
    acc += xs[i];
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
  const is: i32[] = [];
  const xs: f64[] = [];
  for (let i = 0; i < 37; i++) {
    is.push(i);
    xs.push(toF64(i));
  }
  scale(xs, 0.5);
  console.log(isum(is));
  console.log(tail(xs));
  console.log(totalOf(xs));
  return 0;
};
