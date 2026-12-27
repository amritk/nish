// The control: what still releases. `reads` only reads the caller's array
// through the helper, `own` grows an array of its own through the helper, and
// `pass` does that once a pass. Each keeps its scope, which the `.arena` golden
// pins. `ownLet` reassigns the array it grows, which leaves its memory to the
// scope of `main`, the function that calls it.
const same = (xs: i32[]): i32[] => xs;

const reads = (xs: i32[]): i32 => {
  const t: i32[] = [];
  const y = same(xs);
  for (let k = 0; k < 40; k++) {
    t.push(y[0]);
  }
  return t.length;
};

const own = (n: i32): i32 => {
  const t: i32[] = [];
  const y = same(t);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t.length;
};

const ownLet = (n: i32): i32 => {
  let t: i32[] = [];
  for (let k = 0; k < n; k++) {
    t.push(k);
  }
  t = [1];
  t.push(n);
  return t.length;
};

const pass = (n: i32): i32 => {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const t: i32[] = [];
    const y = same(t);
    for (let k = 0; k < 10; k++) {
      y.push(k);
    }
    sum += t.length;
  }
  return sum;
};

export const main = (): i32 => {
  const xs = [9, 1];
  console.log(`${reads(xs)} ${own(30)} ${ownLet(20)} ${pass(3)} ${xs.length}`);
  return 0;
};
