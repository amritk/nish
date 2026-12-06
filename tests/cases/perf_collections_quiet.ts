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

// A search of an array the pass itself built is not a search of the data.
const localSearch = (ys: i32[]): i32 => {
  let n = 0;
  for (const y of ys) {
    const row: i32[] = [y, y + 1];
    n += row.indexOf(y + 1);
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

const pairs = (m: Map<i32, i32>, a: i32[], b: i32[]): i32 => {
  let n = 0;
  for (const x of a) {
    for (const y of b) {
      n += m.get(x * 1000 + y) ?? 0;
    }
  }
  return n;
};

export const test = (): number => {
  const xs: i32[] = [1, 2, 3, 4, 5];
  const m = new Map<string, i32>();
  m.set("k", 3);
  const packed = new Map<i32, i32>();
  packed.set(1002, 7);
  return (
    common(xs, [2, 4, 9]) +
    localSearch([1, 2]) +
    lookup(m, "k") +
    countBig(xs) +
    mapped(xs) +
    distinct(xs) +
    kept(xs) +
    bumped(xs) +
    pairs(packed, [1], [2, 3]) +
    sortedOnce(xs)
  );
};
