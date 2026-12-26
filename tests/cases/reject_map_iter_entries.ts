// WP32 (docs/wp32-map.md §6.2): `for...of` over a `Map` itself is refused
// with every rewrite: a walk of `keys()` or of `values()`, or `forEach`,
// which visits each key with its value.
export const main = (): i32 => {
  const m = new Map<string, i32>();
  let n: i32 = 0;
  for (const e of m) {
    n = n + 1;
  }
  return n;
};
