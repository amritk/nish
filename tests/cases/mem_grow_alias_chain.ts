// The helper makes the array it answers and stores it in the same statement,
// with an assignment whose value goes on into a field. The field holds it after
// the call, so neither the helper nor the function that grows its answer opens
// a scope, which the `.arena` golden pins.
class Store {
  xs: i32[] = [9, 1];
  ys: i32[] = [8, 2];

  chained(n: i32): i32[] {
    let out: i32[] = [];
    this.xs = out = [9, n];
    return out;
  }
}

const chained = (store: Store, n: i32): i32[] => {
  let out: i32[] = [];
  store.xs = out = [9, n];
  return out;
};

const constant = (store: Store, n: i32): i32[] => {
  const out: i32[] = [9, n];
  let last: i32[] = [];
  store.xs = last = out;
  return last.length > 9 ? last : out;
};

const chosen = (store: Store, n: i32): i32[] => {
  let out: i32[] = [];
  store.xs = n > 0 ? (out = [9, n]) : store.ys;
  return out;
};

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

const growMethod = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.chained(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growChained = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = chained(store, t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growConstant = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = constant(store, t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growChosen = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = chosen(store, t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const a = new Store();
  growMethod(a);
  show("method", a.xs);
  const b = new Store();
  growChained(b);
  show("chained", b.xs);
  const c = new Store();
  growConstant(c);
  show("constant", c.xs);
  const d = new Store();
  growChosen(d);
  show("chosen", d.xs);
  return 0;
};
