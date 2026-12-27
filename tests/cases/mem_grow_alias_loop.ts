// The same growth inside a loop, where the scope at stake is one pass's: each
// pass allocates an array of its own and grows the caller's through a helper's
// answer, and the grown memory outlives the pass.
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

const pass = (xs: i32[]): i32 => {
  let sum = 0;
  for (let k = 0; k < 20; k++) {
    const t = [k, 2];
    const y = same(xs);
    y.push(k);
    sum += t[0];
  }
  return sum;
};

const forOf = (xs: i32[], steps: i32[]): i32 => {
  let sum = 0;
  for (const k of steps) {
    const t = [k, 2];
    const y = same(xs);
    y.push(k);
    sum += t[0];
  }
  return sum;
};

const kept = (xs: i32[]): i32 => {
  let sum = 0;
  let y: i32[] = [0];
  for (let k = 0; k < 20; k++) {
    const t = [k, 2];
    y = same(xs);
    y.push(k);
    sum += t[0];
  }
  return sum;
};

const add = (xs: i32[], k: i32): void => {
  const y = same(xs);
  y.push(k);
};

// The pass grows nothing itself: the function it calls does.
const called = (xs: i32[]): i32 => {
  let sum = 0;
  for (let k = 0; k < 20; k++) {
    const t = [k, 2];
    add(xs, k);
    sum += t[0];
  }
  return sum;
};

// The array is this function's own, and older than the pass that grows it.
const older = (): void => {
  const mine = [9, 1];
  for (let k = 0; k < 20; k++) {
    const t = [k, 2];
    const y = same(mine);
    y.push(t[0]);
    refill();
  }
  show("older", mine);
};

export const main = (): i32 => {
  const xs0 = [9, 1];
  pass(xs0);
  show("pass", xs0);
  const xs1 = [9, 1];
  forOf(xs1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  show("forOf", xs1);
  const xs2 = [9, 1];
  kept(xs2);
  show("kept", xs2);
  const xs3 = [9, 1];
  called(xs3);
  show("called", xs3);
  older();
  return 0;
};
