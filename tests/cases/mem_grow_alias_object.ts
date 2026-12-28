// An object pushed onto the caller's array through a helper's answer is
// reachable by the caller, and so is the grown array that holds it: neither is
// released, and the object is not on the stack.
interface Pair {
  a: i32;
  b: i32;
}

const same = (xs: Pair[]): Pair[] => xs;

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: i32[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(-7);
  }
  return z.length;
};

const pushOne = (xs: Pair[], n: i32): i32 => {
  const fresh: Pair = { a: n, b: n + 1 };
  const y = same(xs);
  y.push(fresh);
  return fresh.a;
};

const pushMany = (xs: Pair[], n: i32): i32 => {
  const t = [n, 2];
  const y = same(xs);
  for (let k = 0; k < 20; k++) {
    y.push({ a: k, b: k + 1 });
  }
  return t[0];
};

const storeOne = (xs: Pair[], n: i32): i32 => {
  const fresh: Pair = { a: n, b: n + 1 };
  const y = same(xs);
  if (y.length > 0) {
    y[0] = fresh;
  }
  return fresh.a;
};

const show = (label: string, xs: Pair[]): void => {
  refill();
  const last = xs[xs.length - 1];
  console.log(`${label} ${xs[0].a} ${last.a} ${last.b} ${xs.length}`);
};

export const main = (): i32 => {
  const one: Pair[] = [{ a: 9, b: 1 }];
  pushOne(one, 7);
  show("one", one);
  const many: Pair[] = [{ a: 9, b: 1 }];
  pushMany(many, 7);
  show("many", many);
  const stored: Pair[] = [{ a: 9, b: 1 }];
  storeOne(stored, 7);
  show("stored", stored);
  return 0;
};
