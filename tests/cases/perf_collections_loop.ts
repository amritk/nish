// #2857: the collection and array patterns whose cost grows with the data, each
// with its own performance warning naming the faster form. Every function
// still computes its answer; the warnings are advice, not refusals.
const lookup = (m: Map<string, i32>, k: string): i32 => {
  if (m.has(k)) {
    return m.get(k) ?? 0;
  }
  return -1;
};

const countBig = (xs: i32[]): i32 => xs.filter((x) => x > 2).length;

const doubledBig = (xs: i32[]): i32[] => xs.map((x) => x * 2).filter((x) => x > 4);

const distinctPerPass = (xs: i32[]): i32 => {
  let n = 0;
  for (const x of xs) {
    const seen = new Set<i32>();
    seen.add(x);
    seen.add(x + 1);
    n += seen.size;
  }
  return n;
};

const firstSums = (xs: i32[]): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const c = xs.slice();
    n += c[0] + xs.length;
  }
  return n;
};

const sortedGrowth = (xs: i32[]): i32 => {
  for (let i = 0; i < 3; i++) {
    xs.push(10 - i);
    xs.sort((a, b) => a - b);
  }
  return xs[0];
};

const pairs = (m: Map<string, i32>, a: string[], b: string[]): i32 => {
  let n = 0;
  for (const x of a) {
    for (const y of b) {
      n += m.get(x + ":" + y) ?? 0;
    }
  }
  return n;
};

export const test = (): number => {
  const xs: i32[] = [1, 2, 3, 4, 5];
  const m = new Map<string, i32>();
  m.set("a:b", 7);
  m.set("k", 3);
  const doubled = doubledBig(xs);
  const total =
    lookup(m, "k") +
    countBig(xs) +
    doubled.length +
    distinctPerPass(xs) +
    firstSums(xs) +
    pairs(m, ["a"], ["b", "c"]);
  return total + sortedGrowth(xs);
};
