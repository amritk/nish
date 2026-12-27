// The array comes back from a function value or an array method: an arrow held
// in a local, one handed to a helper, one that captured the array, here or in the
// caller, and `sort`, which answers the array it sorted.
const same = (xs: i32[]): i32[] => xs;

const run = (make: () => i32[]): i32[] => make();

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: i32[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(-7);
  }
  return z.length;
};

const show = (label: string, xs: i32[]): void => {
  refill();
  console.log(`${label} ${xs[0]} ${xs[1]} ${xs[xs.length - 1]} ${xs.length}`);
};

const growArrow = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const echo = (ys: i32[]): i32[] => ys;
  const y = echo(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growCaptured = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const make = (): i32[] => xs;
  const y = make();
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growHanded = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = run((): i32[] => xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growThrough = (xs: i32[], echo: (xs: i32[]) => i32[]): i32 => {
  const t = [1, 2, 3];
  const y = echo(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growGiven = (get: () => i32[]): i32 => {
  const t = [1, 2, 3];
  const y = get();
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growSorted = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = xs.sort((a: i32, b: i32): i32 => b - a);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const xs0 = [9, 1];
  growArrow(xs0);
  show("arrow", xs0);
  const xs1 = [9, 1];
  growCaptured(xs1);
  show("captured", xs1);
  const xs2 = [9, 1];
  growHanded(xs2);
  show("handed", xs2);
  const xs3 = [9, 1];
  growThrough(xs3, same);
  show("through", xs3);
  const xs4 = [9, 1];
  growSorted(xs4);
  show("sorted", xs4);
  const xs5 = [9, 1];
  growGiven((): i32[] => xs5);
  show("given", xs5);
  return 0;
};
