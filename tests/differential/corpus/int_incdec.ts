// Prefix and postfix ++/-- as statements, with the value read on a line of its
// own before the step or after it, and in a loop's body; the steps across the
// wrap boundary are the `nish:unsafe` calls that ask for the wrap.
import { wrappingAdd, wrappingSub } from "nish:unsafe";

export const main = (): number => {
  let x = 5;
  const a = x;
  x++;
  ++x;
  const b = x;
  const c = x;
  x--;
  --x;
  const d = x;
  console.log(`${a} ${b} ${c} ${d} ${x}`);
  let m = 2147483647;
  m = wrappingAdd(m, 1);
  console.log(m);
  const old = m;
  m = wrappingSub(m, 1);
  console.log(old);
  console.log(m);
  let n = -2147483647 - 1;
  n = wrappingSub(n, 1);
  console.log(n);
  n = wrappingAdd(n, 1);
  console.log(n);
  let i = 0;
  let sum = 0;
  while (i < 10) {
    i++;
    sum += i;
  }
  console.log(sum);
  console.log(i);
  let j = 10;
  let steps = 0;
  while (j > 0) {
    --j;
    steps++;
  }
  console.log(steps);
  console.log(j);
  let k = 3;
  let v = k;
  k++;
  v *= k;
  k++;
  console.log(v);
  console.log(k);
  ++k;
  let w = k;
  ++k;
  w *= k;
  console.log(w);
  console.log(k);
  return 0;
};
