// The other side of `mem_grow_alias_control`: a method, or a function that
// builds its answer in a `let`, whose array is reachable after the call. It
// answers a field on one path, keeps what it made in a field, before or after
// filling it, or passes on the answer of another method. None of the functions
// that grow such an array opens a scope, which the `.arena` golden pins.
class Store {
  xs: i32[] = [9, 1];

  either(n: i32): i32[] {
    if (n > 0) {
      return this.xs;
    }
    return [];
  }

  assigned(n: i32): i32[] {
    let out: i32[] = [];
    if (n > 0) {
      out = this.xs;
    }
    return out;
  }

  keptFirst(n: i32): i32[] {
    const out: i32[] = [9, 1];
    this.xs = out;
    for (let k = 0; k < n; k++) {
      out.push(k);
    }
    return out;
  }

  keptLast(n: i32): i32[] {
    const out: i32[] = [9, 1];
    out.push(n);
    this.xs = out;
    return out;
  }

  passed(n: i32): i32[] {
    return this.either(n);
  }
}

const picked = (store: Store, n: i32): i32[] => {
  let out: i32[] = [];
  out = n > 0 ? store.xs : [];
  return out;
};

const stored = (store: Store, n: i32): i32[] => {
  let out: i32[] = [9, 1];
  out.push(n);
  store.xs = out;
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

const growEither = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.either(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growAssigned = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.assigned(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growKeptFirst = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.keptFirst(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growKeptLast = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.keptLast(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growPassed = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = store.passed(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growPicked = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = picked(store, t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

const growStored = (store: Store): i32 => {
  const t = [1, 2, 3];
  const y = stored(store, t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const a = new Store();
  growEither(a);
  show("either", a.xs);
  const b = new Store();
  growAssigned(b);
  show("assigned", b.xs);
  const c = new Store();
  growKeptFirst(c);
  show("first", c.xs);
  const d = new Store();
  growKeptLast(d);
  show("last", d.xs);
  const e = new Store();
  growPassed(e);
  show("passed", e.xs);
  const f = new Store();
  growPicked(f);
  show("picked", f.xs);
  const g = new Store();
  growStored(g);
  show("stored", g.xs);
  return 0;
};
