// The array comes out of an object or another array the caller can reach: a
// field handed to a helper, a method or a helper answering a field, a row of a
// table, and a helper that stores the array it made where the caller finds it.
class Holder {
  xs: i32[];

  constructor(xs: i32[]) {
    this.xs = xs;
  }

  all(): i32[] {
    return this.xs;
  }

  echo(xs: i32[]): i32[] {
    return xs;
  }

  growAll(): i32 {
    const t = [1, 2, 3];
    const y = this.all();
    for (let k = 0; k < 20; k++) {
      y.push(k);
    }
    return t[0];
  }
}

const same = (xs: i32[]): i32[] => xs;

const held = (h: Holder): i32[] => h.xs;

const firstRow = (rows: i32[][]): i32[] => rows[0];

const attach = (h: Holder): i32[] => {
  const made = [9, 1];
  h.xs = made;
  return made;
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

const growField = (h: Holder): i32 => {
  const t = [1, 2, 3];
  const y = same(h.xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growHeld = (h: Holder): i32 => {
  const t = [1, 2, 3];
  const y = held(h);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growMethod = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const h = new Holder(xs);
  const y = h.all();
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growEcho = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const h = new Holder([4]);
  const y = h.echo(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growRow = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const rows = [xs];
  const y = firstRow(rows);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growAttached = (h: Holder): i32 => {
  const t = [1, 2, 3];
  const y = attach(h);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const a = new Holder([9, 1]);
  growField(a);
  show("field", a.xs);
  const b = new Holder([9, 1]);
  growHeld(b);
  show("held", b.xs);
  const c = new Holder([9, 1]);
  c.growAll();
  show("this", c.xs);
  const d = new Holder([9, 1]);
  growAttached(d);
  show("attached", d.xs);
  const e = [9, 1];
  growMethod(e);
  show("method", e);
  const f = [9, 1];
  growEcho(f);
  show("echo", f);
  const g = [9, 1];
  growRow(g);
  show("row", g);
  return 0;
};
