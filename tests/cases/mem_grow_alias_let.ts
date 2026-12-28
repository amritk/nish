// A `let` that named one of the function's own arrays first may name the
// caller's by the time it grows, so everything assigned to it counts, wherever
// in the body the assignment is written.
const same = (xs: i32[]): i32[] => xs;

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

const reassigned = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let y: i32[] = [5];
  y = xs;
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const answered = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let y: i32[] = [5];
  y = same(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const renamed = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let y: i32[] = [5];
  y = same(xs);
  const z = y;
  for (let k = 0; k < 20; k++) {
    z.push(k);
  }
  return t[0];
};

const branched = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let y = t;
  if (xs.length > 1) {
    y = xs;
  }
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const later = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let y: i32[] = [5];
  for (let k = -1; k < 20; k++) {
    if (k >= 0) {
      y.push(k);
    }
    y = xs;
  }
  return t[0];
};

const swapped = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  let a: i32[] = [5];
  let b = xs;
  for (let k = 0; k < 3; k++) {
    const c = a;
    a = b;
    b = c;
  }
  for (let k = 0; k < 20; k++) {
    a.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const xs0 = [9, 1];
  reassigned(xs0);
  show("reassigned", xs0);
  const xs1 = [9, 1];
  answered(xs1);
  show("answered", xs1);
  const xs2 = [9, 1];
  renamed(xs2);
  show("renamed", xs2);
  const xs3 = [9, 1];
  branched(xs3);
  show("branched", xs3);
  const xs4 = [9, 1];
  later(xs4);
  show("later", xs4);
  const xs5 = [9, 1];
  swapped(xs5);
  show("swapped", xs5);
  return 0;
};
