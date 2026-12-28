// #2857's false-positive guards: each function is the rewrite one of the
// collection warnings names, or a pattern that looks like it but is not the
// slow one, so the compile reports nothing.
const common = (xs: i32[], ys: i32[]): i32 => {
  const set = new Set<i32>();
  for (const x of xs) {
    set.add(x);
  }
  let n = 0;
  for (const y of ys) {
    if (set.has(y)) {
      n += 1;
    }
  }
  return n;
};

const lookup = (m: Map<string, i32>, k: string): i32 => {
  const v = m.get(k);
  if (v !== undefined) {
    return v;
  }
  return -1;
};

const countBig = (xs: i32[]): i32 => {
  let n = 0;
  for (const x of xs) {
    if (x > 2) {
      n += 1;
    }
  }
  return n;
};

// `map` alone keeps its array; only the length is read, and nothing chains.
const mapped = (xs: i32[]): i32 => xs.map((x) => x * 2).length;

const distinct = (xs: i32[]): i32 => {
  const seen = new Set<i32>();
  let n = 0;
  for (const x of xs) {
    seen.clear();
    seen.add(x);
    n += seen.size;
  }
  return n;
};

// A set the pass keeps is not one it could have reused.
const kept = (xs: i32[]): i32 => {
  const all: Set<i32>[] = [];
  for (const x of xs) {
    const s = new Set<i32>();
    s.add(x);
    all.push(s);
  }
  return all.length;
};

// The copy is changed, so the pass needs its own.
const bumped = (xs: i32[]): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const c = xs.slice();
    c[0] = i;
    n += c[0];
  }
  return n;
};

const sortedOnce = (xs: i32[]): i32 => {
  for (let i = 0; i < 3; i++) {
    xs.push(10 - i);
  }
  xs.sort((a, b) => a - b);
  return xs[0];
};

// Each pass sorts a new array the loop assigned, not the same one again.
const resorted = (xs: i32[]): i32 => {
  let n = 0;
  let row: i32[] = [];
  for (const x of xs) {
    row = [x + 3, x, x + 1];
    row.sort((a, b) => a - b);
    n += row[0];
  }
  return n;
};

class Named {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}

// `touch` is handed neither the table nor the key, but it reaches the table
// through `this` and empties it between the `has` and the `get`.
class Tally {
  m: Map<string, i32>;
  constructor(m: Map<string, i32>) {
    this.m = m;
  }
  touch(): void {
    this.m.clear();
  }
  read(k: string): i32 {
    if (this.m.has(k)) {
      this.touch();
      return this.m.get(k) ?? 0;
    }
    return 0;
  }
}

// The key is read through `cur`, and `cur` changes between the two calls.
const prefixWrite = (m: Map<string, i32>, p: Named, q: Named): i32 => {
  let cur = p;
  if (m.has(cur.name)) {
    cur = q;
    return m.get(cur.name) ?? 0;
  }
  return 0;
};

// A call to another function may change the table between the `has` and
// the `get`.
const bump = (m: Map<string, i32>, k: string): void => {
  m.set(k, 9);
};
const touched = (m: Map<string, i32>, k: string): i32 => {
  if (m.has(k)) {
    bump(m, k);
    return m.get(k) ?? 0;
  }
  return 0;
};

// The `get` runs before the `has`, so it repeats no lookup.
const getFirst = (m: Map<string, i32>, k: string): i32 => {
  if ((m.get(k) ?? 0) > 1 && m.has(k)) {
    return 1;
  }
  return 0;
};

// A `set` between them writes the table the `get` reads.
const setBetween = (m: Map<string, i32>, k: string): i32 => {
  if (m.has(k)) {
    m.set(k, 4);
    return m.get(k) ?? 0;
  }
  return 0;
};

// The filtered array is kept in a local, so `map` walks an array the
// program asked for.
const keptFilter = (xs: i32[]): i32 => {
  const big = xs.filter((x) => x > 2);
  return big.map((x) => x + 1).length + big.length;
};

// A copy of part of the array, and a copy of an array the pass built.
const partCopies = (xs: i32[]): i32 => {
  let n = 0;
  for (let i = 0; i < 2; i++) {
    const tail = xs.slice(1);
    const row: i32[] = [i, i + 1];
    const c = row.slice();
    n += tail.length + c[1];
  }
  return n;
};

// The key is the same string on every pass, so it is built once.
const sameKey = (m: Map<string, i32>, prefix: string, name: string): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    n += m.get(prefix + name) ?? 0;
  }
  return n;
};

const pairs = (m: Map<i32, i32>, a: i32[], b: i32[]): i32 => {
  let n = 0;
  for (const x of a) {
    for (const y of b) {
      n += m.get(x * 1000 + y) ?? 0;
    }
  }
  return n;
};

// A pass that takes from the array it copied changes it, also when an arrow
// captured the array.
const keptCopy = (xs: i32[], ys: i32[]): i32 => {
  const sizes = ys.map((y): i32 => {
    let n = 0;
    for (let i = 0; i < 2; i++) {
      const c = xs.slice();
      if (xs.length > 0) {
        xs.pop();
      }
      n += c.length;
    }
    return n + y;
  });
  let total = 0;
  for (const size of sizes) {
    total += size;
  }
  return total;
};

export const test = (): number => {
  const xs: i32[] = [1, 2, 3, 4, 5];
  const m = new Map<string, i32>();
  m.set("k", 3);
  const packed = new Map<i32, i32>();
  packed.set(1002, 7);
  return (
    common(xs, [2, 4, 9]) +
    lookup(m, "k") +
    countBig(xs) +
    mapped(xs) +
    distinct(xs) +
    kept(xs) +
    bumped(xs) +
    pairs(packed, [1], [2, 3]) +
    sortedOnce(xs) +
    resorted([4, 2]) +
    prefixWrite(m, new Named("k"), new Named("z")) +
    touched(m, "k") +
    new Tally(m).read("k") +
    getFirst(m, "k") +
    setBetween(m, "k") +
    keptFilter(xs) +
    partCopies(xs) +
    sameKey(m, "", "k") +
    keptCopy([1, 2, 3], [1, 2])
  );
};
