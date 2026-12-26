// A reference into one array stays good across a `push` to another of the same
// element type, when nothing in the function makes them one array.
interface P {
  a: i32;
}
interface Box {
  ps: P[];
}
class Key {
  ps: P[];
  constructor(ps: P[]) {
    this.ps = ps;
  }
}

/** Two locals, each its own array. */
const locals = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs: P[] = [];
  const r = ps[0];
  for (let i: i32 = 0; i < 100; i++) {
    qs.push({ a: i });
  }
  return r.a + qs.length;
};

/** The `qs` of one block names `ps`; the `qs` of the other does not. */
const shadowed = (): i32 => {
  const ps: P[] = [{ a: 2 }];
  if (ps.length > 0) {
    const qs = ps;
    qs.push({ a: 3 });
  }
  const r = ps[0];
  if (ps.length > 0) {
    const qs: P[] = [];
    qs.push({ a: 4 });
  }
  return r.a;
};

/** A parameter and an array made here. */
const collect = (ps: P[]): i32 => {
  const out: P[] = [];
  const r = ps[0];
  out.push({ a: r.a });
  out.push({ a: 5 });
  return r.a + out.length;
};

/** One field of two objects. */
const boxes = (): i32 => {
  const ps: P[] = [{ a: 7 }];
  const qs: P[] = [];
  const next: P = { a: 8 };
  const left: Box = { ps: ps };
  const right: Box = { ps: qs };
  const r = left.ps[0];
  right.ps.push(next);
  return r.a + right.ps.length;
};

const firstOf = (p: P, ps: P[]): i32 => p.a + ps.length;

/** A call handed one of two arrays does not make the two one array. */
const chosen = (): i32 => {
  const ps: P[] = [{ a: 9 }];
  const qs: P[] = [];
  const os: P[] = [{ a: 1 }];
  const sum = firstOf(os[0], ps.length > 1 ? ps : qs);
  const r = ps[0];
  qs.push({ a: 10 });
  return r.a + qs.length + sum;
};

/** The keys and the values of one map, and a set none of them is in. */
const collected = (): i32 => {
  const ps: P[] = [{ a: 11 }];
  const next: P = { a: 12 };
  const key = new Key(ps);
  const value = new Key([next]);
  const m = new Map<Key, Key>();
  m.set(key, value);
  const other = new Set<Key>();
  other.add(new Key([next]));
  const r = key.ps[0];
  for (const box of m.values()) {
    box.ps.push(next);
  }
  for (const box of other) {
    box.ps.push(next);
  }
  return r.a + value.ps.length;
};

export const main = (): i32 => {
  console.log(`${locals()}`);
  console.log(`${shadowed()}`);
  console.log(`${collect([{ a: 6 }])}`);
  console.log(`${boxes()}`);
  console.log(`${chosen()}`);
  console.log(`${collected()}`);
  return 0;
};
